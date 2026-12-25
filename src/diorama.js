const PALETTE = {
  studio: 0xe7dccb,
  wood: 0x8d6844,
  woodEdge: 0x6f4f32,
  woodTop: 0xa57b52,
  soil: 0xb08968,
  soilDeep: 0x8f6d50,
  valley: 0xc9d6b4,
  meadow: 0xa8bf8c,
  slope: 0x7f9d72,
  ridge: 0x5f7d5c,
  peak: 0xe6d7bc,
  road: 0xf4efe6,
  trunk: 0x6b4a32,
  leaf: 0x4f734c,
  leafDeep: 0x35583a,
  leafLite: 0x6d8f64,
  plaster: 0xf3eadc,
  plasterShade: 0xe4d3be,
  roof: 0xc45b46,
  roofBatu: 0x3f6572,
  timber: 0x5c4030,
  glass: 0xc5d7e2,
  frame: 0x4a382c,
  cup: 0xefe4d4,
  coffee: 0x5c3828,
  pin: 0xd9634c,
  pinBatu: 0x3f6572,
};

const STEP = 0.12;

function rawHeight(x, z) {
  const batuMass = Math.exp(-((x + 1.85) ** 2) / 1.15 - ((z + 1.2) ** 2) / 0.92) * 1.72;
  const batuShoulder = Math.exp(-((x + 2.75) ** 2) / 0.55 - ((z + 0.2) ** 2) / 1.05) * 0.88;
  const ridge = Math.exp(-((x + 0.45) ** 2) / 1.9 - ((z + 1.95) ** 2) / 0.34) * 0.7;
  const malangRise = Math.exp(-((x - 1.6) ** 2) / 1.9 - ((z - 0.9) ** 2) / 1.35) * 0.46;
  const valley = Math.exp(-((x - 0.1) ** 2) / 1.5 - ((z - 0.05) ** 2) / 2.0) * 0.16;
  const ripple =
    Math.sin(x * 2.2 + z * 0.5) * 0.03 +
    Math.cos(z * 1.9 - x * 0.35) * 0.022;
  return Math.max(0.04, batuMass + batuShoulder + ridge + malangRise - valley + ripple);
}

function heightAt(x, z) {
  return Math.max(STEP, Math.floor(rawHeight(x, z) / STEP) * STEP);
}

function cellPolygon(h00, h10, h11, h01, level, x0, z0, x1, z1) {
  const corners = [
    [x0, z0, h00],
    [x1, z0, h10],
    [x1, z1, h11],
    [x0, z1, h01],
  ];
  const poly = [];
  for (let i = 0; i < 4; i += 1) {
    const [ax, az, ah] = corners[i];
    const [bx, bz, bh] = corners[(i + 1) % 4];
    const aIn = ah >= level;
    const bIn = bh >= level;
    if (aIn) poly.push([ax, az]);
    if (aIn !== bIn) {
      const t = (level - ah) / (bh - ah || 1e-6);
      poly.push([ax + (bx - ax) * t, az + (bz - az) * t]);
    }
  }
  return poly;
}

function layeredTerrain(THREE) {
  const group = new THREE.Group();
  const cols = 188;
  const rows = 138;
  const sizeX = 7.6;
  const sizeZ = 5.6;
  const x0 = -sizeX / 2;
  const z0 = -sizeZ / 2;
  const dx = sizeX / cols;
  const dz = sizeZ / rows;
  const grid = [];
  let maxH = 0;
  for (let j = 0; j <= rows; j += 1) {
    const row = [];
    for (let i = 0; i <= cols; i += 1) {
      const h = rawHeight(x0 + i * dx, z0 + j * dz);
      row.push(h);
      if (h > maxH) maxH = h;
    }
    grid.push(row);
  }
  const levels = Math.max(1, Math.ceil(maxH / STEP));
  for (let k = 0; k <= levels; k += 1) {
    const level = k === 0 ? 0.02 : k * STEP;
    const yTop = k === 0 ? STEP * 0.35 : k * STEP;
    const yBot = k === 0 ? 0 : (k - 1) * STEP;
    const tops = [];
    const walls = [];
    const edges = new Map();
    const pushTri = (a, b, c, y) => {
      tops.push(a[0], y, a[1], c[0], y, c[1], b[0], y, b[1]);
    };
    const pushWall = (a, b) => {
      walls.push(
        a[0], yTop, a[1],
        b[0], yBot, b[1],
        b[0], yTop, b[1],
        a[0], yTop, a[1],
        a[0], yBot, a[1],
        b[0], yBot, b[1]
      );
    };
    const edgeKey = (a, b) => {
      const q = (n) => Math.round(n * 5000);
      const left = `${q(a[0])},${q(a[1])}`;
      const right = `${q(b[0])},${q(b[1])}`;
      return left < right ? `${left}|${right}` : `${right}|${left}`;
    };
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) {
        const poly = cellPolygon(
          grid[j][i],
          grid[j][i + 1],
          grid[j + 1][i + 1],
          grid[j + 1][i],
          level,
          x0 + i * dx,
          z0 + j * dz,
          x0 + (i + 1) * dx,
          z0 + (j + 1) * dz
        );
        if (poly.length < 3) continue;
        for (let p = 1; p < poly.length - 1; p += 1) pushTri(poly[0], poly[p], poly[p + 1], yTop);
        for (let p = 0; p < poly.length; p += 1) {
          const a = poly[p];
          const b = poly[(p + 1) % poly.length];
          const key = edgeKey(a, b);
          const found = edges.get(key);
          if (found) found.count += 1;
          else edges.set(key, { a, b, count: 1 });
        }
      }
    }
    edges.forEach((edge) => {
      if (edge.count === 1) pushWall(edge.a, edge.b);
    });
    if (!tops.length) continue;
    const color = layerColor(THREE, Math.max(level, STEP));
    const wallColor = color.clone().offsetHSL(0.01, 0.04, -0.08);
    const topMesh = new THREE.Mesh(
      new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(tops, 3)),
      new THREE.MeshStandardMaterial({ color, roughness: 0.94, metalness: 0, flatShading: true })
    );
    topMesh.geometry.computeVertexNormals();
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    group.add(topMesh);
    if (walls.length) {
      const wallMesh = new THREE.Mesh(
        new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(walls, 3)),
        new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.9, metalness: 0, flatShading: true })
      );
      wallMesh.geometry.computeVertexNormals();
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      group.add(wallMesh);
    }
  }
  return group;
}

function layerColor(THREE, y) {
  const color = new THREE.Color();
  if (y > 1.25) color.set(PALETTE.peak);
  else if (y > 0.95) color.set(PALETTE.ridge);
  else if (y > 0.62) color.set(PALETTE.slope);
  else if (y > 0.32) color.set(PALETTE.meadow);
  else color.set(PALETTE.valley);
  const band = Math.round(y / STEP);
  if (band % 2 === 0) color.offsetHSL(0, -0.02, -0.035);
  return color;
}

function addTree(THREE, group, x, z, scale = 1) {
  const y = heightAt(x, z);
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018 * scale, 0.032 * scale, 0.42 * scale, 8),
    new THREE.MeshStandardMaterial({ color: PALETTE.trunk, roughness: 0.88 })
  );
  trunk.position.y = 0.21 * scale;
  trunk.castShadow = true;
  tree.add(trunk);
  const pads = [
    [0.0, 0.4, 0.0, 0.2, 0.055, PALETTE.leafDeep, 0.2],
    [0.06, 0.48, 0.03, 0.17, 0.05, PALETTE.leaf, -0.4],
    [-0.05, 0.55, -0.02, 0.14, 0.046, PALETTE.leafLite, 0.7],
    [0.02, 0.62, 0.01, 0.1, 0.04, PALETTE.leaf, 0.1],
  ];
  pads.forEach(([cx, cy, cz, rx, ry, color, rot]) => {
    const pad = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color, roughness: 0.84, flatShading: true })
    );
    pad.scale.set(rx * scale, ry * scale, rx * scale * 0.86);
    pad.position.set(cx * scale, cy * scale, cz * scale);
    pad.rotation.y = rot;
    pad.rotation.z = rot * 0.12;
    pad.rotation.x = rot * 0.08;
    pad.castShadow = true;
    tree.add(pad);
  });
  tree.position.set(x, y, z);
  tree.rotation.y = (x * 1.7 + z) % (Math.PI * 2);
  group.add(tree);
}

function gableRoof(THREE, width, depth, rise, color) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, rise);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color, roughness: 0.72, flatShading: true })
  );
  mesh.castShadow = true;
  return mesh;
}

function addCafe(THREE, group, x, z, roofColor, turn = 0) {
  const y = heightAt(x, z);
  const cafe = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.04, 0.46),
    new THREE.MeshStandardMaterial({ color: PALETTE.soil, roughness: 0.92 })
  );
  pad.position.y = 0.02;
  pad.receiveShadow = true;
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.3, 0.34),
    new THREE.MeshStandardMaterial({ color: PALETTE.plaster, roughness: 0.84 })
  );
  body.position.y = 0.19;
  body.castShadow = true;
  body.receiveShadow = true;
  const shade = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.28, 0.32),
    new THREE.MeshStandardMaterial({ color: PALETTE.plasterShade, roughness: 0.88 })
  );
  shade.position.set(0.21, 0.19, 0);
  const roof = gableRoof(THREE, 0.52, 0.42, 0.16, roofColor);
  roof.position.y = 0.34;
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.14, 0.06),
    new THREE.MeshStandardMaterial({ color: PALETTE.timber, roughness: 0.8 })
  );
  chimney.position.set(0.12, 0.46, -0.06);
  chimney.castShadow = true;
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.16, 0.02),
    new THREE.MeshStandardMaterial({ color: PALETTE.timber, roughness: 0.78 })
  );
  door.position.set(0, 0.12, 0.175);
  const frameMat = new THREE.MeshStandardMaterial({ color: PALETTE.frame, roughness: 0.7 });
  const glassMat = new THREE.MeshStandardMaterial({ color: PALETTE.glass, roughness: 0.28, metalness: 0.08 });
  const makeWindow = (wx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.018), frameMat);
    frame.position.set(wx, 0.2, 0.172);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.02), glassMat);
    glass.position.set(wx, 0.2, 0.178);
    return [frame, glass];
  };
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.018, 0.12),
    new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.7 })
  );
  awning.position.set(0, 0.24, 0.22);
  awning.rotation.x = 0.18;
  awning.castShadow = true;
  const porch = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.025, 0.1),
    new THREE.MeshStandardMaterial({ color: PALETTE.woodTop, roughness: 0.86 })
  );
  porch.position.set(0, 0.045, 0.22);
  cafe.add(pad, body, shade, roof, chimney, door, awning, porch, ...makeWindow(-0.13), ...makeWindow(0.13));
  cafe.position.set(x, y, z);
  cafe.rotation.y = turn;
  group.add(cafe);
}

function coffeePin(THREE, accent) {
  const pin = new THREE.Group();
  const saucer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.018, 22),
    new THREE.MeshStandardMaterial({ color: PALETTE.cup, roughness: 0.5 })
  );
  saucer.position.y = 0.02;
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.078, 0.06, 0.1, 20),
    new THREE.MeshStandardMaterial({ color: PALETTE.cup, roughness: 0.42 })
  );
  cup.position.y = 0.075;
  const brew = new THREE.Mesh(
    new THREE.CylinderGeometry(0.064, 0.056, 0.018, 16),
    new THREE.MeshStandardMaterial({ color: PALETTE.coffee, roughness: 0.38 })
  );
  brew.position.y = 0.118;
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.01, 8, 16, Math.PI),
    new THREE.MeshStandardMaterial({ color: PALETTE.cup, roughness: 0.42 })
  );
  handle.position.set(0.078, 0.075, 0);
  handle.rotation.z = Math.PI / 2;
  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 12, 10),
    new THREE.MeshStandardMaterial({ color: accent, roughness: 0.46 })
  );
  marker.position.y = 0.2;
  pin.add(saucer, cup, brew, handle, marker);
  pin.traverse((obj) => {
    if (obj.isMesh) obj.castShadow = true;
  });
  return pin;
}

function roadMesh(THREE, points) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, heightAt(x, z) + 0.02, z))
  );
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 90, 0.048, 7, false),
    new THREE.MeshStandardMaterial({ color: PALETTE.road, roughness: 0.8 })
  );
  mesh.receiveShadow = true;
  return mesh;
}

function addPlinth(THREE, scene) {
  const wood = new THREE.MeshStandardMaterial({ color: PALETTE.wood, roughness: 0.78 });
  const edge = new THREE.MeshStandardMaterial({ color: PALETTE.woodEdge, roughness: 0.82 });
  const top = new THREE.MeshStandardMaterial({ color: PALETTE.woodTop, roughness: 0.74 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(8.35, 0.22, 6.25), wood);
  base.position.y = -0.11;
  base.castShadow = true;
  base.receiveShadow = true;
  const lip = new THREE.Mesh(new THREE.BoxGeometry(8.55, 0.07, 6.45), edge);
  lip.position.y = -0.25;
  lip.receiveShadow = true;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.85, 0.04, 5.85), top);
  deck.position.y = 0.01;
  deck.receiveShadow = true;
  scene.add(base, lip, deck);
}

export function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
  } catch {
    return false;
  }
}

export function prefersStillScene() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowPower = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2;
  return reduce || lowPower || !canUseWebGL();
}

export async function mountDiorama(host, options = {}) {
  if (!host || prefersStillScene()) return null;
  const THREE = await import("three");
  const width = host.clientWidth || 640;
  const height = host.clientHeight || 480;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.studio);
  const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 40);
  const look = {
    batu: new THREE.Vector3(-1.55, 0.55, -0.75),
    malang: new THREE.Vector3(1.4, 0.28, 0.7),
    semua: new THREE.Vector3(-0.05, 0.42, 0.05),
  };
  const cams = {
    semua: new THREE.Vector3(4.15, 2.55, 6.55),
    batu: new THREE.Vector3(1.7, 2.45, 5.35),
    malang: new THREE.Vector3(5.35, 2.35, 5.15),
  };
  let city = options.city === "batu" || options.city === "malang" ? options.city : "semua";
  camera.position.copy(cams[city]);
  camera.lookAt(look[city]);

  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x6d5a45, 0.42));
  const sun = new THREE.DirectionalLight(0xffe1b8, 1.85);
  sun.position.set(-4.6, 6.2, 3.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 20;
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 7;
  sun.shadow.camera.bottom = -7;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xd5e3f0, 0.28);
  fill.position.set(3.8, 2.2, -2.6);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xfff6ea, 0.22);
  rim.position.set(0.4, 1.6, -4.2);
  scene.add(rim);

  addPlinth(THREE, scene);
  scene.add(layeredTerrain(THREE));

  const props = new THREE.Group();
  [
    [-2.85, -1.75, 1.18], [-2.15, -0.55, 1.02], [-1.25, -2.0, 1.12], [-3.15, -0.8, 0.94],
    [-2.95, -1.4, 0.82], [-1.55, -0.85, 0.9], [1.85, 1.45, 0.92], [2.6, 0.5, 0.98],
    [1.05, 1.8, 0.84], [2.95, 1.4, 0.88], [-0.05, 0.55, 0.76], [0.62, -0.75, 0.82],
    [-0.75, 1.25, 0.8], [1.05, -1.45, 0.78], [-3.25, -1.85, 1.0], [0.2, 1.55, 0.74],
    [-2.45, -1.95, 0.86], [2.35, 1.55, 0.8], [-0.45, -1.55, 0.72],
  ].forEach(([x, z, s]) => addTree(THREE, props, x, z, s));
  addCafe(THREE, props, -1.15, 0.05, PALETTE.roofBatu, 0.35);
  addCafe(THREE, props, -1.85, 0.42, PALETTE.roofBatu, -0.28);
  addCafe(THREE, props, 1.55, 0.85, PALETTE.roof, 0.18);
  addCafe(THREE, props, 2.1, 0.28, PALETTE.roof, -0.48);
  addCafe(THREE, props, 1.15, 1.2, PALETTE.roof, 0.72);
  scene.add(props);

  scene.add(roadMesh(THREE, [[-2.5, -1.55], [-1.3, -0.7], [-0.2, -0.05], [0.9, 0.45], [1.7, 0.95]]));

  const pins = new THREE.Group();
  const pinSpecs = [
    { city: "batu", x: -1.22, z: -0.12 },
    { city: "batu", x: -1.95, z: 0.22 },
    { city: "malang", x: 1.7, z: 0.55 },
    { city: "malang", x: 2.25, z: 1.05 },
    { city: "malang", x: 1.2, z: 1.28 },
  ];
  pinSpecs.forEach((spec) => {
    const pin = coffeePin(THREE, spec.city === "batu" ? PALETTE.pinBatu : PALETTE.pin);
    pin.position.set(spec.x, heightAt(spec.x, spec.z) + 0.03, spec.z);
    pin.userData.city = spec.city;
    pin.userData.baseY = pin.position.y;
    pins.add(pin);
  });
  scene.add(pins);

  const targetPos = cams[city].clone();
  const targetLook = look[city].clone();
  let frame = 0;
  let running = true;
  const clock = new THREE.Clock();

  function highlight(next) {
    city = next === "batu" || next === "malang" ? next : "semua";
    targetPos.copy(cams[city]);
    targetLook.copy(look[city]);
    pins.children.forEach((pin) => {
      const on = city === "semua" || pin.userData.city === city;
      pin.scale.setScalar(on ? 1.12 : 0.86);
    });
  }
  highlight(city);

  function resize() {
    const w = host.clientWidth || width;
    const h = host.clientHeight || height;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function tick() {
    if (!running) return;
    frame = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();
    camera.position.lerp(targetPos, 0.045);
    camera.lookAt(targetLook);
    pins.children.forEach((pin, index) => {
      pin.position.y = pin.userData.baseY + Math.sin(t * 1.3 + index) * 0.014;
    });
    renderer.render(scene, camera);
  }

  const onVis = () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(frame);
    } else if (!running) {
      running = true;
      tick();
    }
  };

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", onVis);
  tick();

  return {
    setCity: highlight,
    destroy() {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
