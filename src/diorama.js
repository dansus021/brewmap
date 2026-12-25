const PALETTE = {
  ground: 0xe7dcc8,
  hill: 0xc5d4b8,
  hillDeep: 0x8eaa86,
  ridge: 0x6f8d72,
  road: 0xf4efe6,
  tree: 0x6f9470,
  trunk: 0x8a6a4e,
  cafe: 0xf3e6d4,
  roof: 0xd9634c,
  roofBatu: 0x5d7d86,
  pin: 0xd9634c,
  pinBatu: 0x5d7d86,
  water: 0xc9d7d2,
};

function heightAt(x, z) {
  const batu = Math.exp(-((x + 1.6) ** 2 + (z + 1.1) ** 2) / 2.4) * 1.15;
  const ridge = Math.exp(-((x + 2.4) ** 2) / 3.2) * 0.55;
  const malang = Math.exp(-((x - 1.5) ** 2 + (z - 0.8) ** 2) / 3.8) * 0.28;
  const ripple = Math.sin(x * 1.7) * Math.cos(z * 1.3) * 0.06;
  return batu + ridge + malang + ripple;
}

function terrainMesh(THREE) {
  const geo = new THREE.PlaneGeometry(8.4, 6.2, 72, 54);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = [];
  const color = new THREE.Color();
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = heightAt(x, z);
    pos.setY(i, y);
    const t = Math.min(1, y / 1.3);
    color.set(PALETTE.hill).lerp(new THREE.Color(PALETTE.ridge), t);
    colors.push(color.r, color.g, color.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: false,
  });
  return new THREE.Mesh(geo, mat);
}

function addTree(THREE, group, x, z, scale = 1) {
  const y = heightAt(x, z);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035 * scale, 0.05 * scale, 0.22 * scale, 6),
    new THREE.MeshStandardMaterial({ color: PALETTE.trunk, roughness: 0.9 })
  );
  trunk.position.set(x, y + 0.11 * scale, z);
  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(0.18 * scale, 0.42 * scale, 7),
    new THREE.MeshStandardMaterial({ color: PALETTE.tree, roughness: 0.86 })
  );
  crown.position.set(x, y + 0.38 * scale, z);
  group.add(trunk, crown);
}

function addCafe(THREE, group, x, z, roofColor) {
  const y = heightAt(x, z);
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.22, 0.28),
    new THREE.MeshStandardMaterial({ color: PALETTE.cafe, roughness: 0.8 })
  );
  body.position.set(x, y + 0.12, z);
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.16, 4),
    new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.72 })
  );
  roof.position.set(x, y + 0.3, z);
  roof.rotation.y = Math.PI / 4;
  group.add(body, roof);
}

function coffeePin(THREE, color) {
  const pin = new THREE.Group();
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.1, 0.16, 16),
    new THREE.MeshStandardMaterial({ color, roughness: 0.62 })
  );
  cup.position.y = 0.14;
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.058, 0.016, 8, 12, Math.PI),
    new THREE.MeshStandardMaterial({ color, roughness: 0.62 })
  );
  handle.position.set(0.13, 0.12, 0);
  handle.rotation.z = Math.PI / 2;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6),
    new THREE.MeshStandardMaterial({ color: 0x6b5648, roughness: 0.8 })
  );
  stem.position.y = -0.02;
  pin.add(cup, handle, stem);
  return pin;
}

function road(THREE, points) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, heightAt(x, z) + 0.03, z)));
  const geo = new THREE.TubeGeometry(curve, 40, 0.045, 6, false);
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: PALETTE.road, roughness: 0.7 }));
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
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
  const look = { batu: new THREE.Vector3(-1.5, 0.7, -0.8), malang: new THREE.Vector3(1.4, 0.35, 0.7), semua: new THREE.Vector3(0, 0.45, 0) };
  const cams = {
    semua: new THREE.Vector3(4.6, 3.5, 5.4),
    batu: new THREE.Vector3(2.4, 3.2, 4.2),
    malang: new THREE.Vector3(5.4, 3.1, 4.6),
  };
  let city = options.city === "batu" || options.city === "malang" ? options.city : "semua";
  camera.position.copy(cams[city]);
  camera.lookAt(look[city]);

  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x8aa08a, 1.05));
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.15);
  sun.position.set(3.5, 6, 2.2);
  sun.castShadow = true;
  scene.add(sun);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(4.5, 4.7, 0.28, 48),
    new THREE.MeshStandardMaterial({ color: PALETTE.ground, roughness: 0.95 })
  );
  base.position.y = -0.16;
  base.receiveShadow = true;
  scene.add(base);

  const land = terrainMesh(THREE);
  land.receiveShadow = true;
  land.castShadow = true;
  scene.add(land);

  const props = new THREE.Group();
  [
    [-2.6, -1.6, 1.1], [-2.1, -0.6, 0.9], [-1.4, -1.8, 1], [-3.0, -0.4, 0.8],
    [1.8, 1.2, 0.85], [2.4, 0.4, 0.9], [1.2, 1.8, 0.75], [2.8, 1.5, 0.8],
    [-0.2, 0.2, 0.7], [0.4, -0.8, 0.75],
  ].forEach(([x, z, s]) => addTree(THREE, props, x, z, s));
  addCafe(THREE, props, -1.7, -0.9, PALETTE.roofBatu);
  addCafe(THREE, props, -2.3, -1.3, PALETTE.roofBatu);
  addCafe(THREE, props, 1.6, 0.9, PALETTE.roof);
  addCafe(THREE, props, 2.1, 0.3, PALETTE.roof);
  scene.add(props);

  scene.add(road(THREE, [[-2.4, -1.5], [-1.2, -0.6], [0.2, 0.1], [1.5, 0.8]]));

  const pins = new THREE.Group();
  const pinSpecs = [
    { city: "batu", x: -1.9, z: -1.1 },
    { city: "batu", x: -2.5, z: -0.7 },
    { city: "malang", x: 1.7, z: 0.6 },
    { city: "malang", x: 2.3, z: 1.1 },
    { city: "malang", x: 1.2, z: 1.3 },
  ];
  pinSpecs.forEach((spec) => {
    const pin = coffeePin(THREE, spec.city === "batu" ? PALETTE.pinBatu : PALETTE.pin);
    pin.position.set(spec.x, heightAt(spec.x, spec.z) + 0.24, spec.z);
    pin.userData.city = spec.city;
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
      pin.scale.setScalar(on ? 1.15 : 0.82);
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
    const currentLook = new THREE.Vector3();
    camera.getWorldDirection(currentLook);
    camera.lookAt(targetLook);
    pins.children.forEach((pin, index) => {
      pin.position.y = heightAt(pin.position.x, pin.position.z) + 0.24 + Math.sin(t * 1.4 + index) * 0.025;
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
