import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createServer} from "vite";

const load = name => JSON.parse(readFileSync(new URL("../data/"+name+".json",import.meta.url),"utf8"));
const {venues}=load("coffee");
const galleries=load("galleries");
const summaries=load("summaries");

test("Each listing has a stable ID, map, sources and both AI summary translations",()=>{
  const ids=new Set(venues.map(p=>p.id));
  assert.equal(ids.size,venues.length);
  for(const file of [galleries,summaries])assert.deepEqual(new Set(Object.keys(file)),ids);
  for(const p of venues){
    assert.match(p.id,/^[a-z0-9-]+$/);
    assert.ok(p.sourceUrls.length);
    assert.equal(new URL(p.googleMaps).protocol,"https:");
    for(const lang of ["id","en"])assert.ok(summaries[p.id][lang]?.trim(),p.id);
  }
});

test("Media links are attributed, HTTPS and point to distinct photos",()=>{
  const seen=new Set();
  for(const p of venues){
    const g=galleries[p.id];
    if(g.instagram)assert.ok(g.reference);
    if(g.instagram||p.instagram)assert.match(g.instagram||p.instagram,/^https:\/\/www\.instagram\.com\/[\w.]+\/?$/);
    for(const photo of g.photos){
      assert.ok(photo.credit);
      assert.equal(new URL(photo.src).protocol,"https:");
      assert.equal(new URL(photo.url).protocol,"https:");
      assert.ok(!seen.has(photo.src),p.name);
      seen.add(photo.src);
    }
  }
});

test("Search recognizes typos, accents, menus, cities, and multiple terms",async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,watch:null,hmr:false},optimizeDeps:{noDiscovery:true}});
  const storage=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:()=>null}});
  globalThis.document={documentElement:{}};
  try {
    const {searchPlaces,queryCity}=await server.ssrLoadModule("/src/search.js");
    assert.equal(searchPlaces("").length,venues.length);
    assert.match(searchPlaces("januss")[0].name,/Janus/);
    assert.match(searchPlaces("kotask malang")[0].name,/Kotäsk/);
    assert.ok(searchPlaces("pastry").length>0);
    assert.ok(searchPlaces("specialy").some(p=>p.name.includes("Janus")));
    assert.equal(queryCity("V60 Malang","batu"),"malang");
    assert.equal(searchPlaces("janus",p=>p.city==="malang").length,0);
    assert.equal(searchPlaces("zzzzzzzzzz").length,0);
  } finally {
    delete globalThis.document;
    if(storage)Object.defineProperty(globalThis,"localStorage",storage);
    else delete globalThis.localStorage;
    await server.close();
  }
});
