// Bússola de Fluxo Urbano · cena low poly noturna em escala real (Three.js r160)
// Geometria: San Martin a partir do OpenStreetMap (ODbL); Jaqueira a partir da Figura 13 (Prefeitura do Recife/BNDES).
// Pessoas e contagens simuladas. Radar FMCW e classificação embarcada a validar.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export const ROUTES = [
  { k: 'A', col: 0x3ed68c, css: '#3ed68c' },
  { k: 'B', col: 0x58c4f6, css: '#58c4f6' },
  { k: 'C', col: 0xb992ff, css: '#b992ff' },
];
const WINDOW = 40, LOOP = 30, V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 7;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[rnd() * a.length | 0];
const sm = x => x * x * (3 - 2 * x);
const C = c => new THREE.Color(c);

/* ---------- geometria low poly com cor por vértice ---------- */
function tint(g, color) { g = g.index ? g.toNonIndexed() : g; const c = C(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.normal) g.deleteAttribute('normal'); g.computeVertexNormals(); surfaceUV(g); return g; }
// UV em metros por face: preserva mapas PBR também em geometrias geradas.
function surfaceUV(g, meters = 2.5) {
  if (!g.attributes.normal) g.computeVertexNormals();
  const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++) {const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
    uv[i*2]=(ax>ay&&ax>az?p.getZ(i):p.getX(i))/meters;uv[i*2+1]=(ay>ax&&ay>az?p.getZ(i):p.getY(i))/meters;}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g;
}
async function loadPBR(base) {
  const loader=new THREE.TextureLoader(),names={plaster:'plastered_wall_04',tile:'roof_tiles',zinc:'corrugated_iron_02'},materials={};
  await Promise.all(Object.entries(names).map(async([key,name])=>{
    const [map,normal,arm]=await Promise.all(['Diffuse','nor_gl','arm'].map(kind=>loader.loadAsync(base+name+'_'+kind+'_1k.jpg')));
    for(const t of [map,normal,arm]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.channel=0;}
    map.colorSpace=THREE.SRGBColorSpace;normal.colorSpace=arm.colorSpace=THREE.NoColorSpace;
    const m=new THREE.MeshStandardMaterial({map,normalMap:normal,roughnessMap:arm,metalnessMap:arm,aoMap:arm,vertexColors:true,roughness:1,metalness:key==='zinc'?.75:0,normalScale:new THREE.Vector2(key==='zinc'?.4:.38,key==='zinc'?.4:.38)});
    m.name='PBR_'+key;materials[key]=m;
  }));
  await Promise.all(Object.entries({
    paving: ['interlocking_concrete_pavers', 1.8, .32],
    asphalt: ['worn_asphalt', 2, .18],
  }).map(async ([key,[asset,meters,strength]]) => {
    const [map, normalMap] = await Promise.all(['Diffuse','nor_gl'].map(kind =>
      loader.loadAsync(base + asset + '_' + kind + '_512.jpg')));
    for (const texture of [map,normalMap]) {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.setScalar(2.5 / meters);
      texture.anisotropy = 4;
    }
    map.colorSpace = THREE.SRGBColorSpace;
    materials[key] = new THREE.MeshStandardMaterial({
      map, normalMap, normalScale:new THREE.Vector2(strength,strength),
      vertexColors:true, roughness:.94,
    });
  }));
  return materials;
}
function applyUrbanPBR(models, materials) {
  for(const name of ['coreto','barraca','barraca_b','banca','gradil'])for(const part of models[name]?.parts || []){
    const source=part.mat,key=/Clay|Tile/i.test(source.name)?'tile':/Zinc|Steel|Metal|Iron/i.test(source.name)?'zinc':/Concrete|Cream|Green|Pink|Blue|Yellow/i.test(source.name)?'plaster':null;
    if(!key)continue;
    if(!part.geo.attributes.uv)surfaceUV(part.geo);
    const m=materials[key].clone();m.vertexColors=false;m.color.copy(source.color);m.name=source.name;
    if(key==='tile')m.color.setHex(0xffffff);
    if(/Iron/i.test(source.name))m.normalScale.set(.04,.04);
    part.mat=m;
  }
}
// Uma malha de ramo curvo e folhas separadas; nenhum volume sólido de copa.
function urbanTreeGeometry(kind, lod) {
  const stems=[],leaves=[],detail=lod===0?1:lod===1?.55:.24;
  const segment=(a,b,r1,r2,color)=>{const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r2,r1,d.length(),lod===0?6:4,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);stems.push(tint(g,color));};
  const leaf=(c,dir,w,len,color)=>{const g=new THREE.PlaneGeometry(w,len,1,2),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const t=(p.getY(i)+len/2)/len;p.setZ(i,Math.sin(t*Math.PI)*len*.10);}
    g.computeVertexNormals();g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize()));g.translate(c.x,c.y,c.z);leaves.push(tint(g,color));};
  const trunkH=kind==='palm'?8.6:kind==='needle'?9.7:6.6;
  const trunkPts=[V(0,0,0),V(.10,trunkH*.38,.08),V(kind==='palm'?.9:.15,trunkH*.72,-.12),V(kind==='palm'?1.25:.32,trunkH,0)];
  for(let i=0;i<3;i++)segment(trunkPts[i],trunkPts[i+1],(.19-i*.045)*(kind==='broad'?1.45:1),(.15-i*.045)*(kind==='broad'?1.45:1),0x756754);
  if(kind==='palm'){
    const count=lod===0?13:lod===1?9:6;
    for(let j=0;j<count;j++){const a=j/count*Math.PI*2,origin=trunkPts[3],side=V(-Math.sin(a),0,Math.cos(a)),points=[];
      for(let k=0;k<=5;k++){const t=k/5;points.push(origin.clone().add(V(Math.cos(a)*3.4*t,Math.sin(t*Math.PI)*1.15-t*.85,Math.sin(a)*3.4*t)));}
      for(let k=0;k<5;k++){segment(points[k],points[k+1],.025,.015,0x6d7450);const steps=lod===0?3:1;
        for(let l=0;l<steps;l++){const t=(l+.4)/steps,center=points[k].clone().lerp(points[k+1],t),size=Math.sin((k+t)/5*Math.PI)*.9+.13;
          for(const sign of [-1,1])leaf(center.clone().addScaledVector(side,sign*size*.35),side.clone().multiplyScalar(sign).add(V(Math.cos(a)*.3,-.38,Math.sin(a)*.3)),.12,size,pick([0x3b633c,0x4f7542,0x5b7d47]));}}
    }
  } else {
    const branches=Math.round((kind==='needle'?14:13)*detail);
    for(let j=0;j<branches;j++){const a=j*2.399,level=j/branches,base=V(.15,kind==='needle'?3.3+level*5.7:2.3+level*3.7,0),reach=kind==='needle'?(3.6-level*1.5):(3.4-level*.8),tip=base.clone().add(V(Math.cos(a)*reach,.7+level*.5,Math.sin(a)*reach));
      segment(base,tip,.065,.018,0x6e6350);
      const twigs=lod===0?6:lod===1?4:3;
      for(let k=0;k<twigs;k++){const t=(k+1)/(twigs+1),mid=base.clone().lerp(tip,t),ta=a+(k%2?1:-1)*.72,twig=mid.clone().add(V(Math.cos(ta)*1.05,-.25,Math.sin(ta)*1.05));segment(mid,twig,.018,.006,0x756c50);
        const n=kind==='needle'?(lod===0?12:lod===1?8:4):(lod===0?12:lod===1?7:4);
        for(let l=0;l<n;l++){const f=(l+.5)/n,c=mid.clone().lerp(twig,f);c.y-=Math.sin(f*Math.PI)*.16;
          const dir=kind==='needle'?V(Math.cos(ta)*.4,-1,Math.sin(ta)*.4):V(Math.cos(ta+l*2.4),.15,Math.sin(ta+l*2.4));
          leaf(c,dir,kind==='needle'?.035:.19,kind==='needle'?.65:.40,pick([0x355d36,0x426d3e,0x547b43,0x62834a]));}
      }
    }
  }
  return {stem:mergeGeometries(stems),leaf:mergeGeometries(leaves)};
}
function place(g, x, y, z, ry = 0) { return g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1))); }
function jitter(g, amt) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.abs(Math.sin(p.getX(i) * 12.9 + p.getY(i) * 78.2 + p.getZ(i) * 37.7) * 43758.5) % 1 - .5;
    p.setXYZ(i, p.getX(i) + k * amt, p.getY(i) + k * amt * .6, p.getZ(i) - k * amt); } return g; }
function ribbon(pts, w, y) { const parts = [];
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .05) continue;
    parts.push(place(new THREE.PlaneGeometry(w, L).rotateX(-Math.PI / 2), (ax + bx) / 2, y, (az + bz) / 2, Math.atan2(bx - ax, bz - az)).toNonIndexed()); }
  for (const [x, z] of pts) parts.push(new THREE.CircleGeometry(w / 2, 10).rotateX(-Math.PI / 2).translate(x, y + .001, z).toNonIndexed());
  parts.forEach(g => g.deleteAttribute('uv')); return parts.length ? mergeGeometries(parts) : null; }
const flatMat = (o = {}) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, flatShading: true, roughness: .92, metalness: 0 }, o));
function merged(arr, mat, shadow = [false, true]) { arr.forEach(g => { if (!g.attributes.uv) surfaceUV(g); }); const m = new THREE.Mesh(mergeGeometries(arr), mat); m.castShadow = shadow[0]; m.receiveShadow = shadow[1]; return m; }
function along(pts, s) { let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L > 0 && acc + L >= s) { const f = (s - acc) / L; return { p: V(a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f), d: V((b[0] - a[0]) / L, 0, (b[1] - a[1]) / L) }; } acc += L; }
  const a = pts.at(-2), b = pts.at(-1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p: V(b[0], 0, b[1]), d: V((b[0] - a[0]) / L, 0, (b[1] - a[1]) / L) }; }
const polyLen = pts => pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
// desloca uma polilinha para o lado (+ = esquerda da direção de percurso em x/z → normal (-dz, dx))
function offsetPts(pts, d) { return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [p[0] - (b[1] - a[1]) / L * d, p[1] + (b[0] - a[0]) / L * d]; }); }
function polyNearest(p, pts) { let best = { d: 1e9, q: [0, 0] };
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / L)), q = [ax + t * dx, az + t * dz], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < best.d) best = { d, q }; } return best; }
function insidePolygon(p, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
// Teste de polígonos inclui cruzamento de arestas, mesmo quando nenhum vértice fica dentro.
function polygonsOverlap(a, b) {
  if (a.some(p => insidePolygon(p,b)) || b.some(p => insidePolygon(p,a))) return true;
  const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  for(let i=0;i<a.length;i++) for(let j=0;j<b.length;j++) {
    const p=a[i],q=a[(i+1)%a.length],r=b[j],t=b[(j+1)%b.length];
    if(cross(p,q,r)*cross(p,q,t)<-1e-8 && cross(r,t,p)*cross(r,t,q)<-1e-8) return true;
  }
  return false;
}
function parkCars(approach, roads, obstacles, size) {
  const cars = [], footprints = [];
  const distance = polyLen(approach), clearance = .15;
  const halfWidth = size.x / 2 + clearance, halfLength = size.z / 2 + clearance;
  for (const fraction of [.3, .55, .72]) {
    const { p, d } = along(approach, distance * fraction);
    const normal = V(-d.z, 0, d.x);
    const ry = Math.atan2(d.x, d.z) + (fraction > .5 ? Math.PI : 0);
    for (const offset of [8.2, 8, 7.8, 7.6, 7.4, 7.2, 7, 6.8, 6.6, 6.4, 6.2, 6, 5.8, 5.6, 5.4, 5.2, 5]) {
      const c = p.clone().addScaledVector(normal, -offset);
      const rectangle = [[-1,-1],[-1,1],[1,1],[1,-1]].map(([side, end]) => [
        c.x + normal.x * side * halfWidth + d.x * end * halfLength,
        c.z + normal.z * side * halfWidth + d.z * end * halfLength,
      ]);
      const edgeCenters = rectangle.map(([x,z], index) => {
        const [nextX,nextZ] = rectangle[(index + 1) % 4];
        return [(x + nextX) / 2, (z + nextZ) / 2];
      });
      if (!roads.some(road => [...rectangle, ...edgeCenters].every(point => polyNearest(point, road.pts).d <= road.w / 2))) continue;
      if (obstacles.some(b => polygonsOverlap(rectangle, b.pts)) || footprints.some(other => polygonsOverlap(rectangle, other))) continue;
      cars.push({ x: c.x, z: c.z, ry, fraction, offset, footprint: rectangle });
      footprints.push(rectangle);
      break;
    }
  }
  return cars;
}
// Segurança geométrica: faixa de calçada de 2,3 m, ilha e implantação de todos os imóveis.
function pedestrianGeometry(s) {
  const polygons=(s.bldgs||[]).map(b=>b.pts),modules=[];
  for(const lo of s.lots||[]){const n=Math.max(1,Math.round(lo.w/8.6)),wi=lo.w/n,fx=Math.cos(lo.rot),fz=-Math.sin(lo.rot),nx=Math.sin(lo.rot),nz=Math.cos(lo.rot),parcel=[[-1,0],[-1,1],[1,1],[1,0]].map(([a,b])=>[lo.m[0]+fx*a*lo.w/2-nx*b*lo.depth,lo.m[1]+fz*a*lo.w/2-nz*b*lo.depth]);
    if((s.bldgs||[]).some(b=>polygonsOverlap(parcel,b.pts)))continue;
    for(let k=0;k<n;k++){const w=Math.max(2,wi-.22),d=Math.max(3,Math.min(lo.depth-.3,14)),off=(k+.5)*wi-lo.w/2,x=lo.m[0]+fx*off-nx*(d/2-.10),z=lo.m[1]+fz*off-nz*(d/2-.10),rect=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+fx*a*w/2+nx*b*d/2,z+fz*a*w/2+nz*b*d/2]);if(!modules.some(p=>polygonsOverlap(rect,p)))modules.push(rect);}}
  polygons.push(...modules);
  if(s.gazebo){const [x,z,scale]=s.gazebo;polygons.push(Array.from({length:16},(_,i)=>[x+Math.cos(i*Math.PI/8)*2.8*scale,z+Math.sin(i*Math.PI/8)*2.8*scale]));}
  const roadSegments=[];for(const r of s.roads||[])for(let i=0;i<r.pts.length-1;i++){const a=r.pts[i],b=r.pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],pad=r.w/2+3;roadSegments.push({a,b,dx,dz,l2:dx*dx+dz*dz||1,half:r.w/2,minX:Math.min(a[0],b[0])-pad,maxX:Math.max(a[0],b[0])+pad,minZ:Math.min(a[1],b[1])-pad,maxZ:Math.max(a[1],b[1])+pad});}
  return {site:s,roadSegments,obstacles:polygons.map(pts=>({pts,minX:Math.min(...pts.map(p=>p[0])),maxX:Math.max(...pts.map(p=>p[0])),minZ:Math.min(...pts.map(p=>p[1])),maxZ:Math.max(...pts.map(p=>p[1]))})),extra:[]};
}
function pedestrianGround(g,p,radius=.28) {
  let roadClear=Infinity;for(const r of g.roadSegments){if(p[0]<r.minX||p[0]>r.maxX||p[1]<r.minZ||p[1]>r.maxZ)continue;const t=Math.max(0,Math.min(1,((p[0]-r.a[0])*r.dx+(p[1]-r.a[1])*r.dz)/r.l2));roadClear=Math.min(roadClear,Math.hypot(p[0]-r.a[0]-t*r.dx,p[1]-r.a[1]-t*r.dz)-r.half);}
  let blocked=false;
  for(const b of g.obstacles){if(p[0]<b.minX-radius-.18||p[0]>b.maxX+radius+.18||p[1]<b.minZ-radius-.18||p[1]>b.maxZ+radius+.18)continue;
    if(insidePolygon(p,b.pts)||polyNearest(p,[...b.pts,b.pts[0]]).d<radius+.18){blocked=true;break;}}
  if(!blocked)blocked=g.extra.some(o=>Math.hypot(p[0]-o.p[0],p[1]-o.p[1])<radius+o.radius+.08);
  const island=(g.site.areas||[]).some(a=>a.circle&&Math.hypot(p[0]-a.circle[0],p[1]-a.circle[1])<=a.circle[2]-radius-.10);
  const pavement=roadClear>=radius+.18&&roadClear<=2.3-radius-.04;
  return {valid:!blocked&&roadClear>=radius+.18&&(island||pavement),clear:roadClear,surface:island?'ilha':pavement?'calcada':'fora',blocked};
}
function safePedestrianPlacement(g,origin,radius=.32,maxShift=12) {
  const original=pedestrianGround(g,origin,radius);if(original.valid)return {p:[...origin],...original,shift:0};
  const candidates=[];
  const add=p=>{const shift=Math.hypot(p[0]-origin[0],p[1]-origin[1]);if(shift>maxShift)return;const state=pedestrianGround(g,p,radius);if(state.valid)candidates.push({p,...state,shift});};
  for(const road of g.site.roads||[]){const near=polyNearest(origin,road.pts);if(near.d>maxShift+road.w/2+2)continue;
    for(let i=0;i<road.pts.length-1;i++){const a=road.pts[i],b=road.pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(!len)continue;const t=Math.max(0,Math.min(1,((origin[0]-a[0])*dx+(origin[1]-a[1])*dz)/(len*len))),q=[a[0]+t*dx,a[1]+t*dz];if(Math.hypot(q[0]-origin[0],q[1]-origin[1])>maxShift+road.w/2)continue;
      for(const side of [-1,1])for(const along of [0,-1.5,1.5,-3,3])add([q[0]+dx/len*along-dz/len*side*(road.w/2+1.15),q[1]+dz/len*along+dx/len*side*(road.w/2+1.15)]);}}
  for(const r of [.25,.5,.75,1,1.5,2,2.5,3,4,5,6,7,8,9,10,12])for(let j=0;j<24;j++)add([origin[0]+Math.cos(j*Math.PI/12)*r,origin[1]+Math.sin(j*Math.PI/12)*r]);
  candidates.sort((a,b)=>a.shift-b.shift);return candidates[0]||null;
}
function reservedRadarBases(s,g){return s.routes.map((r,i)=>{
  const station=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1])+Math.hypot(r[2][0]-r[1][0],r[2][1]-r[1][1])+(i===1?6:3),{p,d}=along(r,station),list=[];
  for(const sign of [-1,1]){const q=[p.x-d.z*sign*3.2,p.z+d.x*sign*3.2],pv=sidewalkPlacement(s,q),base=pv?pv.p:q;if(pedestrianGround(g,base,.28).valid)list.push({p:base,d:Math.hypot(base[0]-p.x,base[1]-p.z)});}
  list.sort((a,b)=>a.d-b.d);return list[0]?.p||safePedestrianPlacement(g,[p.x,p.z],.28)?.p;
}).filter(Boolean);}
function pedestrianSegment(g,a,b,radius=.30){const length=Math.hypot(b[0]-a[0],b[1]-a[1]),steps=Math.max(1,Math.ceil(length/.35));for(let i=0;i<=steps;i++)if(!pedestrianGround(g,[a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps],radius).valid)return false;return true;}
// A* restrito a piso peatonal: não atravessa asfalto nem corta quinas de imóveis.
function pedestrianDetour(g,start,goal,minLength=0,radius=.30) {
  if(pedestrianSegment(g,start,goal,radius))return {pts:[start,goal],reached:true};
  const step=.75,pad=18,x0=Math.min(start[0],goal[0])-pad,z0=Math.min(start[1],goal[1])-pad,nx=Math.ceil((Math.abs(start[0]-goal[0])+pad*2)/step)+1,nz=Math.ceil((Math.abs(start[1]-goal[1])+pad*2)/step)+1;
  const position=id=>[x0+(id%nx)*step,z0+Math.floor(id/nx)*step],cache=new Map(),valid=id=>{if(id<0||id>=nx*nz)return false;if(!cache.has(id))cache.set(id,pedestrianGround(g,position(id),radius).valid);return cache.get(id);};
  const anchor=p=>{const ix=Math.round((p[0]-x0)/step),iz=Math.round((p[1]-z0)/step),list=[];for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){const x=ix+dx,z=iz+dz,id=z*nx+x;if(x<0||x>=nx||z<0||z>=nz||!valid(id))continue;const q=position(id);list.push({id,d:Math.hypot(q[0]-p[0],q[1]-p[1])});}list.sort((a,b)=>a.d-b.d);return list.find(o=>pedestrianSegment(g,p,position(o.id),radius))?.id;};
  const first=anchor(start),last=anchor(goal);if(first===undefined||last===undefined)return {pts:[start],reached:false};
  const heap=[],push=n=>{heap.push(n);for(let i=heap.length-1;i>0;){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];heap[p]=n;i=p;}},pop=()=>{const root=heap[0],n=heap.pop();if(heap.length){heap[0]=n;for(let i=0;;){let a=i*2+1,b=a+1;if(a>=heap.length)break;let k=b<heap.length&&heap[b].f<heap[a].f?b:a;if(heap[i].f<=heap[k].f)break;[heap[i],heap[k]]=[heap[k],heap[i]];i=k;}}return root;};
  const cost=new Map([[first,0]]),parent=new Map(),closed=new Set(),distance=id=>{const p=position(id);return Math.hypot(p[0]-goal[0],p[1]-goal[1]);};let best=first,reached=false;push({id:first,f:distance(first)});
  while(heap.length&&closed.size<12000){const {id}=pop();if(closed.has(id))continue;closed.add(id);if(distance(id)<distance(best))best=id;if(id===last){best=id;reached=true;break;}const x=id%nx,z=Math.floor(id/nx),a=position(id);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const xx=x+dx,zz=z+dz,j=zz*nx+xx;if(xx<0||xx>=nx||zz<0||zz>=nz||closed.has(j)||!valid(j))continue;if(dx&&dz&&(!valid(z*nx+xx)||!valid(zz*nx+x)))continue;const next=cost.get(id)+Math.hypot(dx,dz)*step;if(next>=(cost.get(j)??Infinity))continue;cost.set(j,next);parent.set(j,id);push({id:j,f:next+distance(j)});}}
  if(!reached&&minLength){const alternatives=[...closed].filter(id=>(cost.get(id)||0)>=minLength).sort((a,b)=>distance(a)-distance(b));if(alternatives.length)best=alternatives[0];}
  let ids=[best];while(parent.has(ids.at(-1)))ids.push(parent.get(ids.at(-1)));ids.reverse();const raw=[start,...ids.map(position),...(reached?[goal]:[])],pts=[raw[0]];
  for(let i=0;i<raw.length-1;){let j=Math.min(raw.length-1,i+12);while(j>i+1&&!pedestrianSegment(g,raw[i],raw[j],radius))j--;pts.push(raw[j]);i=j;}
  return {pts,reached};
}
function buildPedestrianPath(g,route,station) {
  const desired=distance=>{const {p,d}=along(route,distance);return [p.x+d.z*.7,p.z-d.x*.7];},center=safePedestrianPlacement(g,desired(station),.30,18),back=safePedestrianPlacement(g,desired(Math.max(0,station-10)),.30,18),front=safePedestrianPlacement(g,desired(station+35),.30,18);
  if(!center)return {pts:[],station:0,length:0,reached:false};
  const before=back?pedestrianDetour(g,center.p,back.p):{pts:[center.p],reached:false},after=front?pedestrianDetour(g,center.p,front.p,38):{pts:[center.p],reached:false},head=before.pts.slice().reverse(),pts=[...head,...after.pts.slice(1)];
  return {pts,station:polyLen(head),length:polyLen(pts),reached:before.reached&&after.reached,stationPoint:center.p};
}
// The same road ribbons draw a 2.3 m sidewalk on either side of the asphalt.
// Place the whole base in that band; never move the surveyed streets to fit it.
function sidewalkPlacement(s, junction) {
  const roads = s.roads || [], candidates = [];
  for (const road of roads) {
    const near = polyNearest(junction, road.pts);
    if (near.d > 18) continue;
    const dx = junction[0] - near.q[0], dz = junction[1] - near.q[1], distance = Math.hypot(dx, dz);
    if (distance < .001) continue;
    const offset = road.w / 2 + 1.15;
    const p = [near.q[0] + dx / distance * offset, near.q[1] + dz / distance * offset];
    const clear = Math.min(...roads.map(r => polyNearest(p, r.pts).d - r.w / 2));
    if (clear >= .65 && clear <= 1.65) candidates.push({ p, clear, d: Math.hypot(p[0] - junction[0], p[1] - junction[1]) });
  }
  candidates.sort((a, b) => a.d - b.d);
  return candidates[0];
}
// traços ao longo de uma polilinha (faixas pintadas)
function dashes(pts, len, gap, w, y, color) { const out = []; let s = 0;
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .05) continue;
    for (let t = s; t < L; t += len + gap) { const l = Math.min(len, L - t); if (l < .2) continue; const m = t + l / 2;
      out.push(tint(place(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), ax + (bx - ax) * m / L, y, az + (bz - az) * m / L, Math.atan2(bx - ax, bz - az)), color)); }
    s = 0; } return out; }

/* ---------- modelos do Blender (work/blender, blender-object-bundle) ---------- */
const MODEL_NAMES = ['poste', 'poste_globo', 'bodega', 'casa_nordeste', 'sobrado', 'casa_varanda', 'coreto', 'barraca', 'barraca_b', 'banca', 'gradil', 'totem', 'sensor', 'carro'];
const GLOW = /^(Led|Lamp|Bulb|Lens)/;
function prepModel(root) {
  root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(root), c = box.getCenter(V(0, 0, 0)), size = box.getSize(V(0, 0, 0));
  const shift = new THREE.Matrix4().makeTranslation(-c.x, 0, -c.z), parts = [];
  root.traverse(o => { if (!o.isMesh) return; const m = o.material, glow = GLOW.test(m.name || '');
    const mat = m.clone(); mat.flatShading = !(m.map || m.normalMap); mat.roughness = m.roughness ?? .82;
    if (!m.map && !m.normalMap) { mat.metalness = Math.min(.4,m.metalness || 0); mat.emissive = glow ? m.color.clone() : C(0x000000); mat.emissiveIntensity = glow ? (/^Led/.test(m.name || '') ? .7 : 1.6) : 0; }
    if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    mat.name = m.name || ''; parts.push({ geo: o.geometry, mat, mtx: shift.clone().multiply(o.matrixWorld) }); });
  return { parts, size };
}
function loadModels(base) {
  const dl = new DRACOLoader().setDecoderPath(new URL('assets/draco/', document.baseURI).href), gl = new GLTFLoader().setDRACOLoader(dl);
  const files = [...MODEL_NAMES.map(name => [name,'.gltf.json']),
    ['letreiro_praca','.glb'],['arcos_praca','.glb']];
  return Promise.all(files.map(([name,ext]) => gl.loadAsync(base + name + ext)
    .then(g => [name,prepModel(g.scene)]))).then(Object.fromEntries);
}

/* ---------- pessoas low poly com rosto ---------- */
const SKIN = [0xf1c7a5, 0xd9a07a, 0xb97850, 0x8d5a3b, 0x5f3b26];
const HAIR = [0x1b1410, 0x3b2516, 0x6b4423, 0x151515, 0xa0692f];
const SHIRT = [0x2f6fb3, 0xd8573e, 0x3c9a6b, 0xe3b23c, 0x7a4fb0, 0xe8e2d6, 0x23395b, 0xc94f7c, 0x4f8f9a];
const PANTS = [0x2b3442, 0x3a2f2a, 0x1f2a3a, 0x50565e, 0x6b5a45];
let PERSON_ASSET = null;
function makePerson(child) {
  const g = new THREE.Group(), mats = [], bones = {};
  const palette = { skin: pick(SKIN), shirt: pick(SHIRT), pants: pick(PANTS), hair: pick(HAIR), shoe: 0x292a2c, sole: 0xa49c88, eye: 0x201b19, lip: 0x803e32, bag: pick([0x3b4d3c, 0x4d3d31, 0x313c50]) };
  const material = Object.fromEntries(Object.entries(palette).map(([key, color]) => { const m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .86 }); mats.push(m); return [key, m]; }));
  if (PERSON_ASSET) {
    for (const [key, part] of Object.entries(PERSON_ASSET.parts)) { const bone = new THREE.Group(); bone.position.fromArray(part.pivot); bones[key] = bone; (part.parent ? bones[part.parent] : g).add(bone); }
    for (const item of PERSON_ASSET.meshes) {
      if (!item.geometry) { item.geometry = new THREE.BufferGeometry(); item.geometry.setAttribute('position', new THREE.Float32BufferAttribute(item.position, 3)); item.geometry.setAttribute('normal', new THREE.Float32BufferAttribute(item.normal, 3)); }
      const mesh = new THREE.Mesh(item.geometry, material[item.material]); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.shared = true; bones[item.part].add(mesh);
    }
  }
  g.scale.setScalar(child ? .72 : .98 + rnd() * .04);
  const joint = key => bones[key] || new THREE.Group();
  return { g, legs: [joint('legL'), joint('legR')], knees: [joint('shinL'), joint('shinR')], arms: [joint('armL'), joint('armR')], elbows: [joint('forearmL'), joint('forearmR')], mats };
}

function makeDog() {
  const g = new THREE.Group(), fur = new THREE.MeshStandardMaterial({ color: 0x8a6a4a, flatShading: true, roughness: .9 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2018, flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(.26, .24, .62), fur); body.position.y = .42; g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, .22), fur); head.position.set(0, .58, .38); g.add(head);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(.11, .09, .12), dark); snout.position.set(0, .54, .53); g.add(snout);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.05, .11, 4), dark); e.position.set(sx * .07, .72, .34); g.add(e); }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.025, .02, .3, 5), fur); tail.position.set(0, .55, -.38); tail.rotation.x = -.8; g.add(tail);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const p = new THREE.Group(); p.position.set(sx * .09, .32, sz * .22);
    p.add(new THREE.Mesh(new THREE.BoxGeometry(.07, .32, .07).translate(0, -.16, 0), fur)); g.add(p); return p; });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return { g, legs };
}

/* ---------- cena ---------- */
export function createScene(canvas, opts = {}) {
  const manual = !!opts.manual;
  const cinematic = manual || opts.quality === 'cinematic';
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: manual });
  ren.setPixelRatio(Math.min(devicePixelRatio, cinematic ? 1.5 : 1.25)); ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.0;
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  ren.shadowMap.autoUpdate = cinematic;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(54, 1, .9, 700);
  { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#010205'); gr.addColorStop(.5, '#04060c'); gr.addColorStop(.8, '#0c0f1a'); gr.addColorStop(1, '#22202a'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
  scene.fog = new THREE.FogExp2(0x06070c, .03);
  { const n = 700, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const t = Math.random() * 6.283, u = .2 + Math.random() * .75, r = 420;
      pos[i * 3] = Math.cos(t) * Math.sqrt(1 - u * u) * r; pos[i * 3 + 1] = u * r; pos[i * 3 + 2] = Math.sin(t) * Math.sqrt(1 - u * u) * r; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 1.1, sizeAttenuation: false, fog: false }))); }
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(9, 24), new THREE.MeshBasicMaterial({ color: 0xfff2d6, fog: false })); moonDisc.visible = false; scene.add(moonDisc);

  const composer = new EffectComposer(ren); composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), .85, .55, .72); composer.addPass(bloom); composer.addPass(new OutputPass());
  const hemi = new THREE.HemisphereLight(0xcad8df, 0x303a32, .85); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xb8c6dc, .85); moon.castShadow = true;
  moon.shadow.mapSize.set(manual ? 4096 : cinematic ? 2048 : 1024, manual ? 4096 : cinematic ? 2048 : 1024); Object.assign(moon.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 300 }); moon.shadow.bias = -.0005;
  scene.add(moon, moon.target);
  const world = new THREE.Group(), dyn = new THREE.Group(); scene.add(world, dyn);

  /* totem com a rosa do SR1 */
  const totem = new THREE.Group(); scene.add(totem);
  const DY = 2.2, DZ = .09;                       // centro do mostrador no totem modelado no Blender
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x58c4f6, emissiveIntensity: .7 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.505, .014, 8, 64), ringMat); ring.position.set(0, DY, DZ + .005); totem.add(ring);
  const dialC = document.createElement('canvas'); dialC.width = dialC.height = 1024;
  const dialTex = new THREE.CanvasTexture(dialC); dialTex.colorSpace = THREE.SRGBColorSpace; dialTex.anisotropy = 8;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(.5, 64), new THREE.MeshStandardMaterial({ map: dialTex, emissiveMap: dialTex, emissive: 0xffffff, emissiveIntensity: .24, roughness: .45 }));
  dial.position.set(0, DY, DZ); totem.add(dial);
  const ns = new THREE.Shape(); ns.moveTo(0, .45); ns.lineTo(.036, .02); ns.lineTo(.02, -.1); ns.lineTo(-.02, -.1); ns.lineTo(-.036, .02); ns.closePath();
  const needle = new THREE.Mesh(new THREE.ExtrudeGeometry(ns, { depth: .018, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 1 }),
    new THREE.MeshStandardMaterial({ color: 0xf2f4f7, metalness: .55, roughness: .3, emissive: 0xffffff, emissiveIntensity: .08 }));
  const pivot = new THREE.Group(); pivot.position.set(0, DY, DZ + .012); pivot.add(needle); totem.add(pivot);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .05, 16), new THREE.MeshStandardMaterial({ color: 0xc9d0d8, metalness: .9, roughness: .2 })); hub.rotation.x = Math.PI / 2; hub.position.set(0, DY, DZ + .04); totem.add(hub);
  const totemLight = new THREE.PointLight(0xffe2b0, 1.4, 6, 2); totemLight.position.set(0, 1.9, 1.3); totem.add(totemLight);
  // O mostrador usa as posições fixas da arte do Atlas; ruas têm seus próprios rumos.
  const dialAngles = [-Math.PI / 2, 0, Math.PI / 2];
  let roseImg = null, routeTh = [-.9, 0, .9];
  function drawDial() { const g = dialC.getContext('2d'), c = 512; g.fillStyle = '#101318'; g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3;
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r1 = i % 6 ? 480 : 462; g.beginPath(); g.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.lineTo(c + Math.sin(a) * 498, c - Math.cos(a) * 498); g.stroke(); }
    if (roseImg) g.drawImage(roseImg, c - 350, c - 350, 700, 700);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 104px "IBM Plex Sans", sans-serif';
    ROUTES.forEach((r, i) => { const radius = i === 1 ? 337 : 381, x = c + Math.sin(dialAngles[i]) * radius, y = c - Math.cos(dialAngles[i]) * radius; g.fillStyle = '#f5e8d0'; g.fillText(r.k, x, y); });
    dialTex.needsUpdate = true; }
  const labelFont = document.fonts.load('700 50px "IBM Plex Sans"', 'ROTA ABC').catch(() => []);
  { const img = new Image(); img.onload = () => { roseImg = img; labelFont.then(drawDial); }; img.src = opts.rose || 'assets/rosa.png'; }

  const pool = Array.from({ length: 6 }, (_, i) => { const p = makePerson(i === 3); p.g.visible = false; scene.add(p.g); return p; });
  const dog = makeDog(); dog.g.visible = false; scene.add(dog.g);
  /* visão do sensor (radar mmWave, estudo): nuvem de pontos, zona, rastreamento e classificação, como no visualizador da TI */
  const SV_N = 220, svPos = new Float32Array(SV_N * 3), svCol = new Float32Array(SV_N * 3);
  const svGeo = new THREE.BufferGeometry(); svGeo.setAttribute('position', new THREE.BufferAttribute(svPos, 3)); svGeo.setAttribute('color', new THREE.BufferAttribute(svCol, 3));
  const svPts = new THREE.Points(svGeo, new THREE.PointsMaterial({ size: .11, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  svPts.frustumCulled = false; scene.add(svPts);
  const svRoot = new THREE.Group(); scene.add(svRoot);
  const labelTex = (txt, col) => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = 'rgba(8,12,14,.82)'; g.fillRect(0, 22, 512, 84); g.fillStyle = col; g.fillRect(0, 22, 10, 84);
    g.font = '700 50px "IBM Plex Sans", sans-serif'; g.fillStyle = '#f4f1ea'; g.textBaseline = 'middle'; g.fillText(txt, 30, 66); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  function svBox(w, h, l, col) { const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, l)), new THREE.LineBasicMaterial({ color: col, transparent: true, fog: false })); m.visible = false; return m; }
  const svObjs = [0, 1, 2].map(i => { const box = svBox(.62, 1.86, .62, 0x3ed68c), lab = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, fog: false }));
    lab.scale.set(1.6, .4, 1); lab.visible = false; const trail = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 40 }, () => V())), new THREE.LineBasicMaterial({ color: 0x3ed68c, transparent: true, fog: false }));
    trail.visible = false; trail.frustumCulled = false; svRoot.add(box, lab, trail); return { box, lab, trail, hist: [], kind: '' }; });
  const labCache = {}, LABT = (t, c) => labCache[t] || (labCache[t] = labelTex(t, c));
  const dashMat = new THREE.LineDashedMaterial({ color: 0xc9c4b8, dashSize: .08, gapSize: .06, transparent: true, fog: false });
  const lampHeadM = new THREE.MeshStandardMaterial({ color: 0x23262f, flatShading: true, metalness: .5, roughness: .4 });
  const bulbOn = new THREE.MeshBasicMaterial({ color: C(0xffcf8a).multiplyScalar(3) }), bulbOff = new THREE.MeshStandardMaterial({ color: 0x3a3a3a });
  const glareCache = {};
  const glareM = c => glareCache[c] || (glareCache[c] = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, 'rgba(255,255,255,.65)'); gr.addColorStop(.4, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), color: C(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); })());
  const coneG = new THREE.CylinderGeometry(.14, 2.6, 4.4, 24, 1, true);
  const coneM = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#444'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
    return new THREE.MeshBasicMaterial({ color: 0xdfe6f5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, alphaMap: new THREE.CanvasTexture(c), opacity: .045 }); })();

  /* ---------- construção do cenário ---------- */
  let foliage = [], hemiBase = .85;
  let site = null, sensors = [], tracks = [], walkers = [], routes = [], approach = [], J = V(), fwd = V(0, 0, -1), right = V(1, 0, 0);
  function clear(gr) { while (gr.children.length) { const o = gr.children.pop(); o.traverse?.(c => { if (!c.userData.shared) c.geometry?.dispose?.(); }); } }
  // instâncias de um modelo do Blender: list = [{ x, z, ry, s, y }]; frente do modelo = +Z local
  let MODELS = null, PBR = null, coherence = {}, treeBatches = [], treeRecords = [], lastTreeLOD = -Infinity, pedestrianContext = null, placementAudit = [], walkingPaths = [], preparedPaths = null, preparedCamera = null;
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
  function inst(name, list, o = {}) { const M = MODELS?.[name]; if (!M || !list.length) return [];
    return M.parts.map(p => { const mat = o.off && p.mat.emissiveIntensity > 0 ? Object.assign(p.mat.clone(), { emissiveIntensity: 0 }) : p.mat;
      const im = new THREE.InstancedMesh(p.geo, mat, list.length); im.name = name; im.userData.shared = true;
      list.forEach((t, i) => { _q.setFromEuler(_e.set(0, t.ry || 0, 0)); const sc = t.s || 1; _m.compose(V(t.x, t.y || 0, t.z), _q, V(t.sx ?? sc, t.sy ?? sc, t.sz ?? sc)); im.setMatrixAt(i, _m.clone().multiply(p.mtx)); });
      im.castShadow = o.shadow !== false; im.receiveShadow = true; im.frustumCulled = false; (o.into || world).add(im);
      if (/^Leaf/.test(p.mat.name) && !foliage.includes(p.mat)) foliage.push(p.mat); return im; }); }
  function updateTreeLOD(now) {
    if(now-lastTreeLOD<280)return;lastTreeLOD=now;
    const q=new THREE.Quaternion(),m=new THREE.Matrix4();let renderedTriangles=0;
    for(const batch of treeBatches){let k=0;
      for(const t of batch.records){const d=Math.hypot(cam.position.x-t.x,cam.position.z-t.z),level=d<28?0:d<68?1:2;if(d>145||level!==batch.level)continue;
        q.setFromAxisAngle(V(0,1,0),t.ry);m.compose(V(t.x,.22,t.z),q,V(t.s,t.s,t.s));batch.trunk.setMatrixAt(k,m);batch.leaves.setMatrixAt(k,m);k++;}
      for(const mesh of [batch.trunk,batch.leaves]){mesh.count=k;mesh.instanceMatrix.needsUpdate=true;renderedTriangles+=mesh.geometry.attributes.position.count/3*k;}
    }
    coherence.treeVisibleTriangles=Math.round(renderedTriangles);
  }
  const nearRoute = (p, d) => routes.some(r => { for (let i = 0; i < r.length - 1; i++) { const [ax, az] = r[i], [bx, bz] = r[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / L)); if (Math.hypot(p[0] - ax - t * dx, p[1] - az - t * dz) < d) return true; } return false; });
  function grassDetail(s) {
    const positions = [];
    const areas = (s.areas || []).filter(a => a.kind === 'grass' && (!a.circle || s.ground === 'grass'));
    if (s.ground === 'grass' && s.boundary) areas.push({ pts: s.boundary });
    for (const area of areas) {
      const points = area.pts, circle = area.circle;
      const x0 = circle ? circle[0] - circle[2] : Math.min(...points.map(p => p[0]));
      const x1 = circle ? circle[0] + circle[2] : Math.max(...points.map(p => p[0]));
      const z0 = circle ? circle[1] - circle[2] : Math.min(...points.map(p => p[1]));
      const z1 = circle ? circle[1] + circle[2] : Math.max(...points.map(p => p[1]));
      for (let x = x0; x < x1 && positions.length < 2200; x += .85) for (let z = z0; z < z1 && positions.length < 2200; z += .85) {
        const p = [x + rnd() * .7, z + rnd() * .7];
        if (Math.hypot(p[0] - J.x, p[1] - J.z) > 85 || nearRoute(p, 2.2)) continue;
        if (circle ? Math.hypot(p[0] - circle[0], p[1] - circle[1]) > circle[2] - .25 : !insidePolygon(p, points)) continue;
        if ((s.plazas || []).some(([px, pz, radius]) => Math.hypot(p[0] - px, p[1] - pz) < radius + .35)) continue;
        if ((s.roads || []).some(r => polyNearest(p, r.pts).d < r.w / 2 + .4)) continue;
        positions.push(p);
      }
    }
    if (!positions.length) return;
    const vertices = [];
    for (let blade = 0; blade < 3; blade++) {
      const a = blade * Math.PI / 3, dx = Math.cos(a) * .035, dz = Math.sin(a) * .035;
      vertices.push(-dx, 0, -dz, dx, 0, dz, .035, .11 + blade * .022, .02);
    }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.computeVertexNormals();
    const grass = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 1 }), positions.length);
    const transform = new THREE.Object3D();
    positions.forEach(([x, z], i) => { transform.position.set(x, s.ground === 'grass' ? .04 : .225, z); transform.rotation.y = rnd() * Math.PI; transform.scale.setScalar(.7 + rnd() * .8); transform.updateMatrix(); grass.setMatrixAt(i, transform.matrix); grass.setColorAt(i, C(pick([0x53643b, 0x72854f, 0x596e46, 0x768351]))); });
    grass.name = 'grama_instanciada'; grass.receiveShadow = true; grass.computeBoundingSphere(); world.add(grass);
  }
  function build(s) {
    coherence = { surveyedBuildings: (s.bldgs || []).length, frontageLots: (s.lots || []).length, fullAssets: 0, preventedOverlaps: 0, detailedFacades: 0, roofClosures: 0, trees: 0, rejectedTrees: 0, benches: 0, people: pool.length, omittedUnsurveyedHouses: s.bldgs?.length ? (s.houses || []).length : 0 };
    pedestrianContext=pedestrianGeometry(s);placementAudit=[];
    seed = s.name.length * 97; clear(world); clear(dyn); site = s; routes = s.routes; approach = s.approach;
    J = V(approach.at(-1)[0], 0, approach.at(-1)[1]); const a0 = approach.at(-2); fwd = V(J.x - a0[0], 0, J.z - a0[1]).normalize(); right = V(-fwd.z, 0, fwd.x);
    const isPark = s.ground === 'grass'; hemiBase = isPark ? .90 : 1.09;
    world.add(merged([tint(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), isPark ? 0x4a4858 : 0x5f605b)], flatMat()));
    if (s.boundary) {
      world.add(merged([tint(new THREE.ShapeGeometry(new THREE.Shape(s.boundary.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, .03, 0), 0x2f5a44)], flatMat()));
      // Street View (Rua do Futuro): gradil verde ~1,9 m sobre mureta de concreto clara
      const fence = [], wall = [];
      for (let i = 0; i < s.boundary.length; i++) { const a = s.boundary[i], b = s.boundary[(i + 1) % s.boundary.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(b[0] - a[0], b[1] - a[1]);
        let run = null; const flush = t => { if (run !== null && t - run > .3) { const m = (run + t) / 2, cx = a[0] + (b[0] - a[0]) * m / L, cz = a[1] + (b[1] - a[1]) * m / L;
            wall.push(tint(place(new THREE.BoxGeometry(.3, .45, t - run).translate(0, .225, 0), cx, 0, cz, ry), 0xbdb6a4));
            for (const y of [.62, 1.86]) fence.push(tint(place(new THREE.BoxGeometry(.05, .05, t - run).translate(0, y, 0), cx, 0, cz, ry), 0x2d5a3c)); } run = null; };
        for (let t = 0; t < L; t += .5) { const x = a[0] + (b[0] - a[0]) * t / L, z = a[1] + (b[1] - a[1]) * t / L;
          if (nearApproach(x, z)) { flush(t); continue; } if (run === null) run = t;
          fence.push(tint(new THREE.BoxGeometry(.035, 1.45, .035).translate(x, 1.18, z), 0x2d5a3c)); }
        flush(L); }
      world.add(merged(fence, flatMat({ metalness: .3, roughness: .6 }))); world.add(merged(wall, flatMat()));
      const gate = []; for (const sd of [-1, 1]) { const g0 = along(approach, polyLen(approach) - 20).p.addScaledVector(right, sd * 2.6); gate.push(tint(new THREE.BoxGeometry(.5, 2.4, .5).translate(g0.x, 1.2, g0.z), 0xd9d0b8)); }
      world.add(merged(gate, flatMat(), [true, true]));
      const gc = along(approach, polyLen(approach) - 20).p, gl = new THREE.SpotLight(0xffd9a8, 45, 22, Math.PI * .42, .6, 1.6); gl.position.set(gc.x, 4.2, gc.z); gl.target.position.set(gc.x, 0, gc.z); world.add(gl, gl.target);
      for (const sd of [-1, 1]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 1), new THREE.MeshBasicMaterial({ color: C(0xffe2b8).multiplyScalar(3) })); b.position.copy(gc).addScaledVector(right, sd * 2.6).setY(2.62); world.add(b); } }
    const asph = [], lanes = [], paths = [];
    for (const r of s.roads || []) { const g = ribbon(r.pts, r.w, .02); if (g) asph.push(g);
      if (r.w >= 8) for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az);
        for (let t = 1; t < L - 1; t += 6) lanes.push(tint(place(new THREE.PlaneGeometry(.14, 2.4).rotateX(-Math.PI / 2), ax + (bx - ax) * t / L, .035, az + (bz - az) * t / L, Math.atan2(bx - ax, bz - az)), 0xd8d4c4)); } }
    // Street View: na Jaqueira, as rotas são de piso intertravado cinza; a pista de cooper é asfalto com bordas brancas e eixo amarelo
    const track = [], paint = [];
    for (const p of (isPark ? [...s.routes, s.approach] : [])) { const g = ribbon(p, 3.2, .045); if (g) paths.push(g); }
    for (const p of s.paths || []) { const g = ribbon(p, 4, .04); if (g) track.push(g);
      for (const sd of [-1.8, 1.8]) paint.push(...dashes(offsetPts(p, sd), 40, 0, .1, .052, 0xd8d4c4));
      paint.push(...dashes(p, 1.6, 1.6, .1, .052, 0xd9a52b)); }
    // San Martin: calçadas estreitas de concreto entre as casas e a rua; Jaqueira: ciclofaixa vermelha na Rua do Futuro
    const walk = [];
    if (!isPark) for (const r of s.roads || []) { const g = ribbon(r.pts, r.w + 4.6, .012); if (g) walk.push(g); }
    if (isPark && s.roads?.[0]) paint.push(tint(ribbon(offsetPts(s.roads[0].pts, s.roads[0].w / 2 - 1.1), 1.8, .03), 0x8f2f2c));
    if (walk.length) world.add(merged([tint(mergeGeometries(walk),0xbfc4b9)],PBR.paving));
    if (asph.length) world.add(merged([tint(mergeGeometries(asph),isPark?0x353937:0xc2c4c5)],
      isPark?flatMat({roughness:.91}):PBR.asphalt));
    if (!isPark) {
      const crossing = [[-42.7,-15.68],[-34.53,-12.7]];
      const {p,d} = along(crossing,3.5), normal = V(-d.z,0,d.x), zebra = [];
      for (let i = -3; i <= 3; i++) {
        const at = p.clone().addScaledVector(normal,i*.98);
        zebra.push(tint(place(new THREE.PlaneGeometry(.5,2.65).rotateX(-Math.PI/2),
          at.x,.037,at.z,Math.atan2(d.x,d.z)),0xcac8ba));
      }
      world.add(merged(zebra,flatMat()));
    }
    if (lanes.length) world.add(merged(lanes, flatMat()));
    if (paths.length) world.add(merged([tint(mergeGeometries(paths), 0x7f7c76)], flatMat()));
    if (track.length) world.add(merged([tint(mergeGeometries(track), 0x34353f)], flatMat({ roughness: .6 })));
    if (paint.length) world.add(merged(paint, flatMat()));
    const greens = [];
    // Street View: a ilha do giradouro é de chão batido/areia sob as árvores, com meio-fio, gradil baixo e um coreto de telha no meio
    for (const a of s.areas || []) greens.push(tint(a.circle ? new THREE.CylinderGeometry(a.circle[2], a.circle[2], .22, 48).translate(a.circle[0], .11, a.circle[1])
      : new THREE.ExtrudeGeometry(new THREE.Shape(a.pts.map(([x, z]) => new THREE.Vector2(x, z))), { depth: .22, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, .22, 0), a.circle && !isPark ? 0x5a5143 : 0x2f5a44));
    if (greens.length) world.add(merged(greens, flatMat()));
    const grassSeed = seed; grassDetail(s); seed = grassSeed;
    const gazebo = !isPark ? (s.gazebo || [3, -12, 1]) : null;
    if (!isPark) {
      const isl = s.areas.find(a => a.circle)?.circle || [0,0,31], radius=isl[2];
      const edgeRing = new THREE.RingGeometry(radius-3,radius-.05,72)
        .rotateX(-Math.PI/2).translate(isl[0],.227,isl[1]);
      const plazaPaths = [tint(edgeRing,0xd2c7ae),
        tint(ribbon(s.routes[1].slice(1,5),2.6,.238),0xd8d0bd)];
      world.add(merged(plazaPaths,PBR.paving));
      const curbBand = new THREE.RingGeometry(radius-.18,radius+.05,72)
        .rotateX(-Math.PI/2).translate(isl[0],.234,isl[1]);
      world.add(merged([tint(curbBand,0xc2ab66)],flatMat()));
      // Marcos observados na referência. Implantação cenográfica fora da passagem central.
      const landmarks = [
        {name:'letreiro_praca',angle:2.58,distance:radius-4.1,scale:1.55},
        {name:'arcos_praca',angle:3.28,distance:radius-7.2,scale:1.12},
      ];
      for (const {name,angle,distance,scale} of landmarks) {
        const x=isl[0]+Math.cos(angle)*distance, z=isl[1]+Math.sin(angle)*distance;
        inst(name,[{x,z,y:.24,ry:Math.atan2(x-isl[0],z-isl[1]),s:scale}],{shadow:false});
      }
      // Street View: gradil baixo verde em segmentos de 3 m na borda da ilha (aberto onde passam as rotas)
      const rr = isl[2] - .5, nSeg = Math.floor(2 * Math.PI * rr / 3.02), rails = [];
      for (let k = 0; k < nSeg; k++) { const a = (k + .5) / nSeg * 2 * Math.PI, x = isl[0] + Math.cos(a) * rr, z = isl[1] + Math.sin(a) * rr;
        if (nearRoute([x, z], 2.4)) continue; rails.push({ x, z, ry: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
      inst('gradil', rails, { shadow: false });
      // Bancos de madeira/ferro sob a arborização, como nos enquadramentos de referência.
      const benches=[];
      for(const a of [2.5,3.6,.4,1.3]) {
        let x=isl[0]+Math.cos(a)*(isl[2]-7),z=isl[1]+Math.sin(a)*(isl[2]-7);
        const initial=[x,z];if(nearRoute([x,z],3.1) || Math.hypot(x-gazebo[0],z-gazebo[1])<6) continue;
        const fixed=safePedestrianPlacement(pedestrianContext,initial,.98);placementAudit.push({kind:'banco',id:a,before:initial,after:fixed?.p||null,shift:fixed?.shift||0,valid:!!fixed});if(!fixed)continue;[x,z]=fixed.p;
        const ry=Math.atan2(-Math.cos(a),-Math.sin(a));
        const part=(g,c)=>benches.push(tint(place(g,x,.23,z,ry),c));
        for(let k=0;k<4;k++) part(new THREE.BoxGeometry(1.8,.055,.10).translate(0,.46,-.18+k*.12),0x806f55);
        for(let k=0;k<3;k++) part(new THREE.BoxGeometry(1.8,.095,.055).translate(0,.72+k*.11,-.23),0x806f55);
        for(const side of [-.66,.66]) {part(new THREE.BoxGeometry(.065,.47,.46).translate(side,.235,0),0x343e36);part(new THREE.BoxGeometry(.055,.67,.055).translate(side,.64,-.23),0x343e36);}
        coherence.benches++;
      }
      if(benches.length)world.add(merged(benches,flatMat({roughness:.87}),[true,true]));
      const bins=[];
      for(const a of [2.5,.4]){let x=isl[0]+Math.cos(a)*(isl[2]-8.4),z=isl[1]+Math.sin(a)*(isl[2]-8.4);if(nearRoute([x,z],3))continue;const initial=[x,z],fixed=safePedestrianPlacement(pedestrianContext,initial,.28);placementAudit.push({kind:'lixeira',id:a,before:initial,after:fixed?.p||null,shift:fixed?.shift||0,valid:!!fixed});if(!fixed)continue;[x,z]=fixed.p;
        bins.push(tint(new THREE.CylinderGeometry(.23,.20,.65,10).translate(x,.55,z),0x546a58));
        bins.push(tint(new THREE.TorusGeometry(.23,.028,4,12).rotateX(Math.PI/2).translate(x,.88,z),0x7d8779));
        bins.push(tint(new THREE.CylinderGeometry(.16,.16,.025,10).translate(x,.89,z),0x222d24));
      }
      if(bins.length)world.add(merged(bins,PBR.zinc,[true,true]));
      // coreto octogonal de telha (modelado no Blender a partir do Street View)
      inst('coreto', [{ x: gazebo[0], z: gazebo[1], ry: .2, y: .2, s: gazebo[2] || 1 }]);
      // largos circulares pavimentados da praça (satélite 2025)
      if (s.plazas) world.add(merged(s.plazas.map(([x, z, r]) => tint(new THREE.CylinderGeometry(r, r, .05, 28).translate(x, .245, z), 0x8f8a7e)), flatMat()));
      // barracas de zinco na borda da ilha, viradas para fora (comércio fechado à noite)
      const shacks = [];
      for (let k = 0; k < 24 && shacks.length < 3; k++) { const a = k / 24 * 6.283 + .3, x = isl[0] + Math.cos(a) * (isl[2] - 3.4), z = isl[1] + Math.sin(a) * (isl[2] - 3.4);
        if (nearRoute([x, z], 6) || Math.hypot(x - gazebo[0], z - gazebo[1]) < 9 || Math.hypot(x - J.x, z - J.z) < 14) continue; k += 5;
        shacks.push({ x, z, ry: Math.atan2(Math.cos(a), Math.sin(a)) + (rnd() - .5) * .2, y: .2 }); }
      inst('barraca', shacks.filter((_, i) => i % 2 === 0)); inst('barraca_b', shacks.filter((_, i) => i % 2 === 1));
      // banca de revista verde na esquina, ao lado do totem (Street View, oeste)
      { const aJ = Math.atan2(J.z - isl[1], J.x - isl[0]); let bk = null;
        for (let da = .45; da < 2.6 && !bk; da += .15) for (const sg of [1, -1]) { const a = aJ + sg * da, x = isl[0] + Math.cos(a) * (isl[2] - 2.4), z = isl[1] + Math.sin(a) * (isl[2] - 2.4);
          if (!nearRoute([x, z], 5) && !shacks.some(q => Math.hypot(q.x - x, q.z - z) < 7)) { bk = { x, z, ry: Math.atan2(Math.cos(a), Math.sin(a)), y: .2 }; break; } }
        if (bk) inst('banca', [bk]); }
      // Carros estacionados na via de chegada, com folga das fachadas.
      const cars = parkCars(approach, s.roads, pedestrianContext.obstacles, MODELS.carro.size);
      coherence.parkedCars = cars;
      inst('carro', cars); }
    // Vegetação instanciada: casuarinas finas, copas ramificadas e palmeiras de folhas curvas.
    treeBatches=[];treeRecords=[];lastTreeLOD=-Infinity;foliage=[];
    const spots=[...s.trees];
    for(const zone of s.treeZones || [])for(let i=0;i<zone.n;i++){const a=rnd()*Math.PI*2,r=zone.ring[0]+rnd()*(zone.ring[1]-zone.ring[0]);spots.push([zone.circle[0]+Math.cos(a)*r,zone.circle[1]+Math.sin(a)*r]);}
    for(const [x,z] of spots){
      if(nearRoute([x,z],2.65)||Math.hypot(x-J.x,z-J.z)<5||(gazebo&&Math.hypot(x-gazebo[0],z-gazebo[1])<5.5)||(s.bldgs||[]).some(b=>insidePolygon([x,z],b.pts))||(s.roads||[]).some(r=>polyNearest([x,z],r.pts).d<r.w/2+.55)){coherence.rejectedTrees++;continue;}
      const u=rnd();treeRecords.push({x,z,kind:u<.055?'palm':u<.74?'needle':'broad',s:.9+rnd()*.33,ry:rnd()*Math.PI*2});
    }
    coherence.trees=treeRecords.length;coherence.treeLODs=3;
    const bark=PBR.plaster.clone();bark.normalScale.set(.18,.18);bark.roughness=1;bark.name='Bark_PBR_shared';
    const leafMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.92,metalness:0});foliage.push(leafMat);
    let treeTriangles=0;
    for(const kind of ['needle','broad','palm'])for(let level=0;level<3;level++){
      const records=treeRecords.filter(t=>t.kind===kind);if(!records.length)continue;
      const geo=urbanTreeGeometry(kind,level);treeTriangles+=geo.stem.attributes.position.count/3+geo.leaf.attributes.position.count/3;
      const trunk=new THREE.InstancedMesh(geo.stem,bark,records.length),leaves=new THREE.InstancedMesh(geo.leaf,leafMat,records.length);
      for(const mesh of [trunk,leaves]){mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.castShadow=level===0;world.add(mesh);}
      treeBatches.push({kind,level,records,trunk,leaves});
    }
    coherence.treeVariantTriangles=Math.round(treeTriangles);coherence.treeDrawCalls=treeBatches.length*2;
    // casas, torres, quiosques
    const body = [], roofs = [], winLit = [], winDark = [], tileRoofs = [], zincSurfaces = [], timber = [];
    // Street View (entorno da San Martin): casas e lojas térreas coladas na calçada, platibanda reta, portas de enrolar, toldos de zinco, barrado escuro, cores saturadas e gastas
    const FAC = [0xc9c6af, 0x92af9d, 0xd6ccb4, 0xb8ad9e, 0xa2b5bb, 0xc4bdb0, 0x87a18d, 0xc5b49a, 0xe2ddd2, 0xb4b99c];
    const metal = [], HOUSE_GLB = ['casa_nordeste', 'sobrado', 'sobrado', 'bodega', 'casa_varanda', 'casa_nordeste'], hl = {}, assetFootprints = [];
    // Módulos locais: volumes regulares alinhados às frentes cadastrais, sem casas toy importadas.
    coherence.modularBuildings=0;
    for(const lo of s.lots || []) {
      const n=Math.max(1,Math.round(lo.w/8.6)),wi=lo.w/n,fx=Math.cos(lo.rot),fz=-Math.sin(lo.rot),nv=V(Math.sin(lo.rot),0,Math.cos(lo.rot));
      const parcel=[[-1,0],[-1,1],[1,1],[1,0]].map(([a,b])=>[lo.m[0]+fx*a*lo.w/2-nv.x*b*lo.depth,lo.m[1]+fz*a*lo.w/2-nv.z*b*lo.depth]);
      if((s.bldgs||[]).some(b=>polygonsOverlap(parcel,b.pts))){coherence.preventedOverlaps+=n;continue;}
      for(let k=0;k<n;k++) {
        const w=Math.max(2,wi-.22),d=Math.max(3,Math.min(lo.depth-.3,14)),floors=Math.max(1,Math.min(2,lo.pav||1)),h=floors*3.15,off=(k+.5)*wi-lo.w/2;
        const x=lo.m[0]+fx*off-nv.x*(d/2-.10),z=lo.m[1]+fz*off-nv.z*(d/2-.10),corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+fx*a*w/2+nv.x*b*d/2,z+fz*a*w/2+nv.z*b*d/2]);
        if(assetFootprints.some(p=>polygonsOverlap(corners,p))){coherence.preventedOverlaps++;continue;}assetFootprints.push(corners);coherence.fullAssets++;coherence.modularBuildings++;
        const commercial=/MISTO|COMERCIAL|LOJA/.test(lo.tipo||'');
        const temple=lo.tipo==='TEMPLO RELIGIOSO'&&Math.hypot(lo.m[0]+52.3,lo.m[1]+1.79)<.5;
        const col=temple?0xe3d4b1:FAC[(coherence.modularBuildings*3)%FAC.length];
        const part=(g,c,arr=body)=>arr.push(tint(place(g,x,0,z,lo.rot),c));
        part(new THREE.BoxGeometry(w,h,d).translate(0,h/2,0),col);
        if (temple) {
          part(new THREE.BoxGeometry(w+.06,1.1,d+.06).translate(0,.55,0),0x827466);
          part(new THREE.BoxGeometry(w+.16,.08,d+.16).translate(0,1.1,0),0xc3b093);
          // Vãos altos e grades no paredão lateral visto da aproximação.
          for (const side of [-1,1]) {
            if (k !== (side < 0 ? 0 : n - 1)) continue;
            for (const alongWall of [-.24,.21]) {
              const center = d * alongWall;
              part(new THREE.BoxGeometry(.09,.61,1.47).translate(side*(w/2+.03),2.22,center),0xb6ab94);
              part(new THREE.BoxGeometry(.04,.46,1.28).translate(side*(w/2+.085),2.22,center),0x35403c,winDark);
              for (let j=-3;j<=3;j++)
                part(new THREE.BoxGeometry(.035,.48,.025).translate(side*(w/2+.114),2.22,center+j*.16),0x9b9b8c,metal);
            }
          }
        } else {
          part(new THREE.BoxGeometry(w+.025,.40,.08).translate(0,.2,d/2+.03),0x686e64);
        }
        if(!commercial&&!temple&&floors===1){
          const rise=Math.min(1.2,d*.16),angle=Math.atan2(rise,d/2),sh=new THREE.Shape([new THREE.Vector2(-d/2,0),new THREE.Vector2(d/2,0),new THREE.Vector2(0,rise)]);
          part(new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false}).rotateY(Math.PI/2).translate(-w/2,h,0),col);
          for(const side of [-1,1])part(new THREE.BoxGeometry(w+.34,.09,Math.hypot(d/2,rise)+.24).rotateX(side*angle).translate(0,h+rise/2+.04,side*d/4),0xf1ded0,tileRoofs);
        } else {
          part(new THREE.BoxGeometry(w+.12,.08,d+.1).rotateX(.025).translate(0,h+.17,0),0xc2c2b4,zincSurfaces);
          part(new THREE.BoxGeometry(w+.12,.36,.14).translate(0,h+.18,d/2),0xd5cfbd,roofs);
          for(const side of [-1,1])part(new THREE.BoxGeometry(.14,.25,d).translate(side*w/2,h+.125,0),0xc8c4b4,roofs);
        }
        const entryW=commercial?Math.min(w*.52,3.15):.97,entryX=-w*.20;
        part(new THREE.BoxGeometry(entryW+.16,2.29,.12).translate(entryX,1.14,d/2+.05),0xd8d1bd);
        if (temple) {
          const arch=new THREE.Shape();
          arch.moveTo(-.66,0); arch.lineTo(-.66,1.63);
          arch.quadraticCurveTo(0,2.39,.66,1.63);
          arch.lineTo(.66,0); arch.closePath();
          part(new THREE.ShapeGeometry(arch,12).translate(entryX,.14,d/2+.14),0x283330,winDark);
          for(let bar=-4;bar<=4;bar++){
            const height=1.66-Math.abs(bar)*.055;
            part(new THREE.BoxGeometry(.027,height,.025).translate(entryX+bar*.13,.14+height/2,d/2+.17),0xa1a296,metal);
          }
        } else {
          part(new THREE.BoxGeometry(entryW,2.12,.10).translate(entryX,1.10,d/2+.13),commercial?0xa0aaa0:0x665a48,commercial?zincSurfaces:timber);
        }
        if(commercial) {
          part(new THREE.BoxGeometry(Math.min(w-.18,7.2),.08,1.05).rotateX(.10).translate(0,2.65,d/2+.48),0xa1a49a,zincSurfaces);
          part(new THREE.BoxGeometry(w-.2,.35,.08).translate(0,2.97,d/2+.08),0x607a68);
        }
        const windows=Math.max(1,Math.round(w/3));
        for(let floor=0;floor<floors;floor++)for(let j=0;j<windows;j++){
          const wx=(j+.5)*w/windows-w/2;if(floor===0&&Math.abs(wx-entryX)<(entryW+1.4)/2)continue;
          const wy=floor*3.15+1.65,ww=Math.min(1.25,w/windows-.42);
          part(new THREE.BoxGeometry(ww+.18,1.31,.16).translate(wx,wy,d/2+.06),0xe0d8c6);
          part(new THREE.BoxGeometry(ww,1.14,.11).translate(wx,wy,d/2+.15),0x344c4a,winDark);
          part(new THREE.BoxGeometry(.045,1.15,.14).translate(wx,wy,d/2+.19),0xa7b1a6,metal);
          part(new THREE.BoxGeometry(ww,.045,.14).translate(wx,wy,d/2+.19),0xa7b1a6,metal);
        }
        if(floors===2){part(new THREE.BoxGeometry(w,.13,.42).translate(0,3.08,d/2+.08),0xb7b6a8,roofs);part(new THREE.BoxGeometry(w,.10,.14).translate(0,h+.12,d/2),0xd5cfbd,roofs);}
      }
    }
    if (s.bldgs) { const walls = [], tops = [];
      for (const [buildingIndex,b] of s.bldgs.entries()) {
        // x,-z seguido de -90 graus preserva o footprint e deixa a face superior voltada para cima.
        const sh = new THREE.Shape(b.pts.map(([x, z]) => new THREE.Vector2(x, -z)));
        walls.push(tint(new THREE.ExtrudeGeometry(sh, { depth: b.h, bevelEnabled: false }).rotateX(-Math.PI / 2), FAC[buildingIndex % FAC.length]));
        tops.push(tint(new THREE.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, b.h, 0), 0x858178)); coherence.roofClosures++;
        // Acabamento acompanha o perímetro real; fachadas genéricas, não levantamento individual dos imóveis.
        const centroid = b.pts.reduce((v,p) => [v[0]+p[0]/b.pts.length,v[1]+p[1]/b.pts.length],[0,0]);
        const lot = (s.lots || []).reduce((best,lo) => !best || Math.hypot(lo.m[0]-centroid[0],lo.m[1]-centroid[1]) < best.d ? {lo,d:Math.hypot(lo.m[0]-centroid[0],lo.m[1]-centroid[1])} : best, null)?.lo;
        const lotDistance = lot ? Math.hypot(lot.m[0]-centroid[0],lot.m[1]-centroid[1]) : Infinity;
        const floors = Math.max(1, Math.min(3, (lotDistance < 20 ? lot?.pav : 0) || Math.round(b.h / 3.2)));
        const commercial = lotDistance < 20 && /MISTO|COMERCIAL|LOJA/.test(lot?.tipo || '');
        for (let j = 0; j < b.pts.length; j++) {
          const a = b.pts[j], q = b.pts[(j+1)%b.pts.length], len = Math.hypot(q[0]-a[0],q[1]-a[1]); if (len < .4) continue;
          const x=(a[0]+q[0])/2,z=(a[1]+q[1])/2,ry=Math.atan2(-(q[1]-a[1]),q[0]-a[0]);
          const edge = (geo,col,arr=body) => arr.push(tint(place(geo,x,0,z,ry),col));
          edge(new THREE.BoxGeometry(len+.04,.26,.17).translate(0,b.h+.23,0),0xc5bba5,roofs);
          const road = (s.roads || []).reduce((best,r) => { const n=polyNearest([x,z],r.pts); return !best || n.d < best.d ? n : best; },null);
          if (!road || road.d > 17 || len < 2.2) continue;
          const normal=V(Math.sin(ry),0,Math.cos(ry)), side=(road.q[0]-x)*normal.x+(road.q[1]-z)*normal.z >= 0 ? 1 : -1;
          const facePoint=[x+normal.x*side*.3,z+normal.z*side*.3];
          if (insidePolygon(facePoint,b.pts)) continue;
          coherence.detailedFacades++;
          const face = side*.10, bays=Math.max(1,Math.floor(len/3)), spacing=len/bays;
          edge(new THREE.BoxGeometry(len,.19,.12).translate(0,.18,face),0x6b6c65);
          edge(new THREE.BoxGeometry(len,.13,.12).translate(0,Math.min(b.h-.2,2.65),face),0xd5cbb4);
          if (commercial && len > 3.5) {
            const aw=Math.min(len-.2,7.2), y=Math.min(2.65,b.h-.3);
            edge(new THREE.BoxGeometry(aw,.08,1.05).rotateX(side*.12).translate(0,y,face+side*.48),0x777e76,metal);
            edge(new THREE.BoxGeometry(aw,.25,.08).translate(0,y-.12,face+side*.98),0x738b7c,metal);
          }
          for (let k=0;k<bays;k++) {
            const px=(k+.5)*spacing-len/2, width=Math.min(1.4,spacing-.4);
            if (k===0) {
              edge(new THREE.BoxGeometry(Math.min(2.3,spacing-.35),2.12,.12).translate(px,1.18,face),0x505b59,metal);
              for(let rib=0;rib<8;rib++) edge(new THREE.BoxGeometry(Math.min(2.3,spacing-.35),.025,.035).translate(px,.30+rib*.24,face+side*.075),0x75807a,metal);
            }
            for(let floor=k===0?1:0;floor<floors;floor++) {
              const y=floor*(b.h/floors)+1.55;if(y+.7>b.h)continue;
              edge(new THREE.BoxGeometry(width+.16,1.48,.11).translate(px,y,face),0xe5ddc9);
              edge(new THREE.BoxGeometry(width,1.30,.13).translate(px,y,face+side*.02),0x344f50,winDark);
              edge(new THREE.BoxGeometry(.045,1.31,.15).translate(px,y,face+side*.04),0xa6b4aa,metal);
            }
          }
        }
      }
      if (walls.length) world.add(merged(walls, PBR.plaster, [true, true]));
      if (tops.length) world.add(merged(tops, PBR.plaster, [true, true]));
    }
    for (const hs of s.houses || []) { const [hx, hz] = hs.p, hry = hs.rot + (hs.side > 0 ? Math.PI / 2 : -Math.PI / 2);
      if (s.lots) continue;
      if (MODELS && Math.hypot(hx - J.x, hz - J.z) < 95) { const nm = pick(HOUSE_GLB), M = MODELS[nm], sc = Math.min(1, 8.4 / M.size.x), n = V(Math.sin(hry), 0, Math.cos(hry));
        const c = V(hx, 0, hz).addScaledVector(n, hs.d / 2 - M.size.z * sc / 2); (hl[nm] ||= []).push({ x: c.x, z: c.z, ry: hry, s: sc }); continue; } }
    for (const nm in hl) inst(nm, hl[nm]);
    for (const hs of s.houses || []) { if (s.bldgs?.length) continue; const [x, z] = hs.p; if (s.lots ? Math.hypot(x, z) < 118 : (MODELS && Math.hypot(x - J.x, z - J.z) < 95)) continue; const floors = rnd() < .22 ? 2 : 1, h = floors * 3.2, w = hs.w - .1, d = hs.d, ry = hs.rot + (hs.side > 0 ? Math.PI / 2 : -Math.PI / 2), col = pick(FAC);
      const fx=Math.cos(ry),fz=-Math.sin(ry),nx=Math.sin(ry),nz=Math.cos(ry),footprint=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+fx*a*w/2+nx*b*d/2,z+fz*a*w/2+nz*b*d/2]);
      if ((s.bldgs || []).some(b=>polygonsOverlap(footprint,b.pts))) { coherence.preventedOverlaps++; continue; }
      coherence.fullAssets++;
      const P = (g, c, arr = body) => arr.push(tint(place(g, x, 0, z, ry), c));
      P(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), col);
      if (rnd() < .5) P(new THREE.BoxGeometry(w + .02, .9, .04).translate(0, .45, d / 2 + .01), C(col).multiplyScalar(.55));
      if (rnd() < .72) P(new THREE.BoxGeometry(w, .7, d).translate(0, h + .35, 0), C(col).multiplyScalar(.88), roofs);
      else P(new THREE.BoxGeometry(w + .3, .07, d + 1).rotateX(-.12).translate(0, h + .45, .3), 0x7d8189, metal);
      const shop = rnd() < .55;
      if (shop) { const sw = Math.min(w - 1.2, 3 + rnd() * 2.5); P(new THREE.BoxGeometry(sw, 2.5, .07).translate(0, 1.25, d / 2 + .03), pick([0x6b7079, 0x7a7f86, 0x5e646c]), metal);
        for (let k = 1; k < 6; k++) P(new THREE.BoxGeometry(sw, .03, .02).translate(0, k * .42, d / 2 + .075), 0x40444b, metal);
        if (rnd() < .6) P(new THREE.BoxGeometry(w, .05, 1.5).rotateX(.22).translate(0, 2.75, d / 2 + .7), pick([0x878c93, 0x3c6e9e, 0xa9472f, 0x8a8f72]), metal); }
      else { P(new THREE.BoxGeometry(1, 2.1, .08).translate(-w / 4, 1.05, d / 2 + .02), 0x4a3426);
        const lit = rnd() < .14; P(new THREE.BoxGeometry(1.3, 1.2, .08).translate(w / 5, 1.6, d / 2 + .02), lit ? 0xffc77a : 0x22263a, lit ? winLit : winDark);
        for (let k = -2; k <= 2; k++) P(new THREE.BoxGeometry(.03, 1.3, .03).translate(w / 5 + k * .28, 1.6, d / 2 + .09), 0x2a2c31, metal); }
      if (floors === 2) for (const wx of [-w / 4, w / 4]) { const lit = rnd() < .12; P(new THREE.BoxGeometry(1.1, 1.2, .08).translate(wx, 4.9, d / 2 + .02), lit ? 0xffc77a : 0x22263a, lit ? winLit : winDark); }
      if (rnd() < .22) P(new THREE.BoxGeometry(w, 1.6, .16).translate(0, .8, d / 2 + 1.0), C(col).multiplyScalar(.82)); }
    if (metal.length) world.add(merged(metal, flatMat({ metalness: .18, roughness: .76 }), [true, true]));
    for (const b of s.buildings || []) { if (b.pts.length < 4) continue;
      body.push(tint(new THREE.ExtrudeGeometry(new THREE.Shape(b.pts.slice(0, -1).map(([x, z]) => new THREE.Vector2(x, z))), { depth: b.h, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, b.h, 0), b.kind === 'church' ? 0xe9e3d2 : pick(FAC))); }
    for (const t of s.towers || []) { const [x, z] = t.p; body.push(tint(new THREE.BoxGeometry(t.w, t.h, t.d).translate(x, t.h / 2, z), pick([0x8d90a6, 0xb9b4a8, 0x7f8aa0, 0xa59e94])));
      roofs.push(tint(new THREE.BoxGeometry(t.w * .4, 3, t.d * .4).translate(x, t.h + 1.5, z), 0x5b5e70));
      for (let y = 4; y < t.h - 2; y += 3.1) for (const sd of [-1, 1]) {
        for (let k = -t.w / 2 + 2; k < t.w / 2 - 1; k += 3.2) { const lit = rnd() < .12; (lit ? winLit : winDark).push(tint(new THREE.BoxGeometry(1.6, 1.4, .1).translate(x + k, y, z + sd * (t.d / 2 + .05)), lit ? 0xffc77a : 0x2a2f45)); }
        for (let k = -t.d / 2 + 2; k < t.d / 2 - 1; k += 3.2) { const lit = rnd() < .1; (lit ? winLit : winDark).push(tint(new THREE.BoxGeometry(.1, 1.4, 1.6).translate(x + sd * (t.w / 2 + .05), y, z + k), lit ? 0xffc77a : 0x2a2f45)); } } }
    for (const [x, z] of s.kiosks || []) { body.push(tint(new THREE.BoxGeometry(3, 2.4, 2.4).translate(x, 1.2, z + 2), pick([0xd8573e, 0x2f6fb3, 0xe3b23c]))); roofs.push(tint(new THREE.BoxGeometry(3.8, .15, 3.4).translate(x, 2.6, z + 2), 0xf2ead8)); }
    if (body.length) world.add(merged(body, PBR.plaster, [true, true]));
    if (roofs.length) world.add(merged(roofs, PBR.plaster, [true, true]));
    if(tileRoofs.length)world.add(merged(tileRoofs,PBR.tile,[true,true]));
    if(zincSurfaces.length)world.add(merged(zincSurfaces,PBR.zinc,[true,true]));
    if(timber.length)world.add(merged(timber,flatMat({roughness:.87}),[true,true]));
    if (winDark.length) world.add(merged(winDark, flatMat({ roughness: .63 })));
    if (winLit.length) world.add(merged(winLit, flatMat({ emissive: 0xffc27a, emissiveIntensity: .7 })));
    if (s.river) world.add(merged([tint(ribbon(s.river, 60, .01), 0x1c2c4a)], flatMat({ roughness: .15, metalness: .3 })));
    // totem
    routeTh = routes.map(r => { const q = along(r, 8).p.sub(J).normalize(); return THREE.MathUtils.clamp(Math.atan2(q.dot(right), q.dot(fwd)), -1.35, 1.35); });
    const pavement = !isPark && safePedestrianPlacement(pedestrianContext,[J.x,J.z],.48);
    if (pavement) {
      totem.position.set(pavement.p[0], .016, pavement.p[1]);
      totem.userData.placement = { surface: 'calcada', asphaltClearance: pavement.clear };
    } else { totem.position.copy(J).addScaledVector(fwd, 1.0); totem.userData.placement = { surface: isPark ? 'caminho' : 'sem-calcada-identificada' }; }
    placementAudit.push({kind:'totem',after:[totem.position.x,totem.position.z],valid:pedestrianGround(pedestrianContext,[totem.position.x,totem.position.z],.48).valid});
    totem.rotation.y = Math.atan2(-fwd.x, -fwd.z); drawDial();
    if (!totem.userData.body && MODELS) { totem.userData.body = true; inst('totem', [{ x: 0, z: 0 }], { into: totem }); }
    // postes
    const lampGround={...pedestrianContext,extra:reservedRadarBases(s,pedestrianContext).map(p=>({p,radius:.28}))};
    const lamps = s.lamps.map((l,id) => {const fixed=safePedestrianPlacement(lampGround,l.slice(0,2),.32);placementAudit.push({kind:'poste',id,before:l.slice(0,2),after:fixed?.p||null,shift:fixed?.shift||0,valid:!!fixed});return fixed?{p:V(fixed.p[0],0,fixed.p[1]),off:!!l[2],groundY:fixed.surface==='ilha'?.22:.016}:null;}).filter(Boolean).sort((a, b) => a.p.distanceTo(J) - b.p.distanceTo(J));
    // Street View: na San Martin a luz vem de braços em postes de concreto da rede elétrica (~9 m, com fiação);
    // na praça e na Jaqueira, postes baixos (~4 m) com globo branco
    const poles = [], heads = [], concrete = [], wirePts = [], tops = [], posteL = [], globoL = [], globoOff = [];
    let nearbyLights = 0;
    lamps.forEach((l, i) => { const { x, z } = l.p, util = !isPark && Math.hypot(x, z) > 30;
      let lx = x, lz = z, ly = 4.9;
      if (util) { let best = { d: 1e9, q: [x, z] }; for (const r of s.roads || []) { const n = polyNearest([x, z], r.pts); if (n.d < best.d) best = n; }
        const ux = (best.q[0] - x) / (best.d || 1), uz = (best.q[1] - z) / (best.d || 1), ry = Math.atan2(ux, uz);
        // poste de concreto da rede com braço pescoço de cisne (blender-object-bundle, street_pole)
        posteL.push({ x, z, ry, y:l.groundY }); lx = x + ux * 1.36; lz = z + uz * 1.36; ly = 7.4; tops.push({ x, z, ry }); }
      else if (isPark || !util) { (l.off ? globoOff : globoL).push({ x, z, ry: rnd() * 6.283,y:l.groundY }); ly = 4.2; }
      ly+=l.groundY;
      if (l.off || l.p.distanceTo(J) > 75) return;
      const led = util ? (i * 7) % 10 < 7 : (i * 3) % 10 < 8, lc = util ? (led ? 0xe8f0ff : 0xffb46a) : (led ? 0xfff0dc : 0xffc58a);
      const sp = new THREE.SpotLight(lc, util ? 75 : 55, util ? 24 : 18, Math.PI * (util ? .36 : .44), .6, 1.7);
      const gl = new THREE.Sprite(glareM(lc)); gl.position.set(lx, ly, lz); gl.scale.set(util ? 3.4 : 2.8, util ? 3.4 : 2.8, 1); world.add(gl); sp.position.set(lx, ly - .05, lz); sp.target.position.set(lx, 0, lz);
      sp.castShadow = i < (cinematic ? 3 : 1); if (sp.castShadow) { sp.shadow.mapSize.set(manual ? 2048 : cinematic ? 1024 : 512, manual ? 2048 : cinematic ? 1024 : 512); sp.shadow.bias = -.001; }
      if (cinematic || nearbyLights < 8) world.add(sp, sp.target);
      nearbyLights++;
      const cn = new THREE.Mesh(coneG, coneM); cn.scale.setScalar(ly / 4.9); cn.position.set(lx, ly - 2.2 * ly / 4.9, lz); world.add(cn); });
    // fiação: cada poste liga aos dois vizinhos mais próximos, três cabos com catenária
    const seen = new Set();
    tops.forEach((a, i) => { tops.map((b, j) => ({ j, d: Math.hypot(b.x - a.x, b.z - a.z) })).filter(o => o.j !== i && o.d < 48).sort((p, q) => p.d - q.d).slice(0, 2).forEach(({ j, d }) => {
        const key = Math.min(i, j) + '-' + Math.max(i, j); if (seen.has(key)) return; seen.add(key); const b = tops[j];
        for (const off of [-.8, 0, .8]) { const ax = a.x + Math.cos(a.ry) * off, az = a.z - Math.sin(a.ry) * off, bx = b.x + Math.cos(b.ry) * off, bz = b.z - Math.sin(b.ry) * off;
          for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8, sag = t => 7.95 - Math.sin(t * Math.PI) * d * .016;
            wirePts.push(ax + (bx - ax) * t0, sag(t0), az + (bz - az) * t0, ax + (bx - ax) * t1, sag(t1), az + (bz - az) * t1); } } }); });
    if (wirePts.length) { const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wirePts, 3)); world.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x15161c }))); }
    inst('poste', posteL); inst('poste_globo', globoL); inst('poste_globo', globoOff, { off: true });
    // Placas físicas: suporte termina abaixo da face, com frente e verso legíveis.
    routes.forEach((r, i) => { const { p, d } = along(r, 8), candidate = p.clone().addScaledVector(V(-d.z, 0, d.x), -2.1);
      const pavement=safePedestrianPlacement(pedestrianContext,[candidate.x,candidate.z],.25);if(!pavement)return;
      const at=V(pavement.p[0],pavement.surface==='ilha'?.22:.016,pavement.p[1]);placementAudit.push({kind:'placa',id:i,before:[candidate.x,candidate.z],after:pavement.p,shift:pavement.shift,valid:true});
      const sign = new THREE.Group(); sign.name = 'Sinalizacao_rota_' + ROUTES[i].k;
      sign.position.copy(at); sign.rotation.y = Math.atan2(J.x - at.x, J.z - at.z); world.add(sign);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.025, .032, 1.84, 10), lampHeadM); post.position.y = .92; sign.add(post);
      const base = new THREE.Mesh(new THREE.BoxGeometry(.18, .04, .18), lampHeadM); base.position.y = .04; sign.add(base);
      const shell = new THREE.Mesh(new THREE.BoxGeometry(.46, .64, .065), lampHeadM); shell.position.y = 2.15; sign.add(shell);
      const c2 = document.createElement('canvas'); c2.width = 512; c2.height = 704; const x = c2.getContext('2d');
      x.fillStyle = '#f2efe6'; x.fillRect(0, 0, 512, 704); x.fillStyle = ROUTES[i].css; x.fillRect(0, 0, 512, 30); x.fillRect(0, 644, 512, 60);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#182322'; x.font = '600 60px "IBM Plex Sans", sans-serif'; x.fillText('ROTA', 256, 130);
      x.font = '800 340px "IBM Plex Sans", sans-serif'; x.fillText(ROUTES[i].k, 256, 385);
      const t = new THREE.CanvasTexture(c2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(4, ren.capabilities.getMaxAnisotropy());
      const faceMat = new THREE.MeshBasicMaterial({ map: t });
      for (const side of [-1, 1]) { const face = new THREE.Mesh(new THREE.PlaneGeometry(.425, .6), faceMat); face.position.set(0, 2.15, side * .034); face.rotation.y = side < 0 ? Math.PI : 0; sign.add(face); }
      for (const y of [1.93, 2.37]) { const fixing = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .072, 6), lampHeadM); fixing.rotation.x = Math.PI / 2; fixing.position.set(.19, y, 0); sign.add(fixing); }
    });
    // Escala real em estudo: A na curva esquerda, B no trecho central, C na curva direita.
    // Estações medidas ao longo de cada percurso, não uma distância comum aos três ramos.
    sensors = routes.map((r, i) => {
      const firstBend = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]);
      const secondSegment = Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]);
      const station = isPark ? s.sensorD : firstBend + secondSegment + (i === 1 ? 6 : 3);
      const { p, d } = along(r, station), lateral = V(-d.z, 0, d.x);
      const candidates = [-1, 1].map(side => {
        const q = p.clone().addScaledVector(lateral, side * 3.2);
        const pavement = !isPark && sidewalkPlacement(s, [q.x, q.z]);
        const base = pavement ? V(pavement.p[0], 0, pavement.p[1]) : q;
        const state=pedestrianGround(pedestrianContext,[base.x,base.z],.28);
        return {base,clear:state.clear,valid:state.valid,distance:base.distanceTo(p)};
      }).filter(q => isPark || q.valid).sort((a, b) => a.distance - b.distance);
      const fallback=safePedestrianPlacement(pedestrianContext,[p.x,p.z],.28);if(!candidates[0]&&!fallback)throw new Error('Sem piso peatonal válido para radar '+ROUTES[i].k);
      const base=candidates[0]?.base||V(fallback.p[0],0,fallback.p[1]),n=base.clone().sub(p).normalize();placementAudit.push({kind:'radar',id:ROUTES[i].k,after:[base.x,base.z],valid:pedestrianGround(pedestrianContext,[base.x,base.z],.28).valid});
      const pedestrianPath=preparedPaths?.[i];if(pedestrianPath?.pts?.length>1){const pose=along(pedestrianPath.pts,pedestrianPath.station);p.copy(pose.p);d.copy(pose.d);n.copy(base).sub(p).normalize();}
      const regionY=pedestrianGround(pedestrianContext,[p.x,p.z],.27).surface==='ilha'?.24:.04;
      const g = new THREE.Group(); g.position.copy(base);g.position.y=pedestrianGround(pedestrianContext,[base.x,base.z],.28).surface==='ilha'?.22:.016; dyn.add(g);
      inst('sensor', [{ x: 0, z: 0, ry: Math.atan2(p.x - base.x, p.z - base.z) }], { into: g });
      g.name = 'Radar_mmWave_em_estudo_rota_' + ROUTES[i].k;
      const callout = new THREE.Group(), leader = new THREE.Group();
      callout.visible = leader.visible = false;
      const led = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color: C(ROUTES[i].col).multiplyScalar(4) })); led.position.y = 2.78; g.add(led);
      const fanMat = new THREE.MeshBasicMaterial({ color: ROUTES[i].col, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      const fan = new THREE.Mesh(new THREE.CircleGeometry(Math.max(5, base.distanceTo(p) + 3), 40, Math.PI / 2 - Math.PI * .25, Math.PI * .5).rotateX(-Math.PI / 2), fanMat);
      fan.position.y = .08 - 0; fan.rotation.y = Math.atan2(-n.x, -n.z) - Math.PI; g.add(fan);
      const lineMat = new THREE.MeshBasicMaterial({ color: C(ROUTES[i].col).multiplyScalar(2), transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending });
      const line = new THREE.Mesh(new THREE.PlaneGeometry(3.8, .08).rotateX(-Math.PI / 2), lineMat); line.position.set(p.x,regionY+.02,p.z); line.rotation.y = Math.atan2(d.x, d.z) + Math.PI / 2; dyn.add(line);
      const pulse = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C(ROUTES[i].col).multiplyScalar(2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      pulse.position.set(p.x,regionY+.03,p.z); dyn.add(pulse); return { fanMat, lineMat, led, pulse, callout, leader, pt: 9, p, d, n, base, station, groundY:regionY }; });
    // Atores percorrem calçadas/ilha; a estação lógica e a contagem continuam inalteradas.
    for(const row of placementAudit)if(row.valid&&row.after)pedestrianContext.extra.push({p:row.after,radius:row.kind==='banco'?.98:row.kind==='totem'?.48:.27});
    walkingPaths=preparedPaths;if(!walkingPaths||walkingPaths.length!==routes.length)throw new Error('Trajetórias pedonais ausentes');
    coherence.walkablePaths=walkingPaths.map(p=>({length:p.length,station:p.station,reached:p.reached}));
    // passagens: históricas (rastro) e ao vivo (pessoa caminhando)
    tracks = []; walkers = [];
    const sc = s.script, evs = [...sc.hist, ...sc.live].map(([r, t]) => ({ r, t }));
    for (const e of evs) { const pts = [], station = sensors[e.r].station; for (let q = station - 9; q <= station + 9; q += 1.5) {const path=walkingPaths[e.r],distance=path.station+q-station;if(distance<0||distance>path.length)continue;const {p}=along(path.pts,distance);pts.push([p.x,p.z]);}
      const m = new THREE.Mesh(tint(ribbon(pts, .35, .07), ROUTES[e.r].col), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); dyn.add(m); tracks.push({ ...e, m }); }
    pool.forEach(p => p.g.visible = false);
    sc.live.forEach(([r, t], i) => walkers.push({ p: pool[i], r, t, v: 1.15 + i * .12 }));
    // visão do sensor: rota em foco = a das passagens ao vivo; zona delimitada (boundary box), grade do chão e feixe do radar
    focus = sc.live[0]?.[0] ?? 1; clear(svRoot); svObjs.forEach(o => svRoot.add(o.box, o.lab, o.trail));
    { const S = sensors[focus], ry = Math.atan2(S.d.x, S.d.z), head = S.base.clone().setY(2.5);
      const zone = svBox(3.6, 2.4, 14, 0xf4f1ea); zone.material.opacity = .55; zone.position.copy(S.p).setY(1.2); zone.rotation.y = ry; svRoot.add(zone); zone.visible = true;
      const grid = new THREE.GridHelper(22, 22, 0x58c4f6, 0x2d4a52); grid.material.transparent = true; grid.material.opacity = .5; grid.material.fog = false; grid.position.copy(S.p).setY(S.groundY+.02); grid.rotation.y = ry; svRoot.add(grid);
      const fp = []; for (const a of [-7, 7]) for (const b of [-1.8, 1.8]) { const q = S.p.clone().addScaledVector(S.d, a).addScaledVector(S.n, b); fp.push(head.x, head.y, head.z, q.x, 0.05, q.z); }
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
      svRoot.add(new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ color: 0x58c4f6, transparent: true, opacity: .45, fog: false })));
      svRoot.userData = { zone, grid }; }
    svRoot.visible = false;
    moon.position.set(J.x - 60, 80, J.z - 90); moon.target.position.copy(J);
    moonDisc.position.set(J.x - 160, 170, J.z - 260); moonDisc.lookAt(J);
  }
  function nearApproach(x, z) { for (let i = 0; i < approach.length - 1; i++) { const [ax, az] = approach[i], [bx, bz] = approach[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)); if (Math.hypot(x - ax - t * dx, z - az - t * dz) < 3) return true; } return false; }

  /* ---------- estado, câmeras e ciclo ---------- */
  let focus = 1, sv = 0, svStats = { pessoas: 0, ignorados: 0 };
  let loopT = 0, cur = -1, nA = Math.PI, nV = 0, radar = 0, mode = opts.mode || 'ped', playing = true, active = true, last = performance.now(), counts = [0, 0, 0];
  const stateAt = t => { const n = [0, 0, 0]; for (const e of tracks) if (e.t <= t && t - e.t <= WINDOW) n[e.r]++; return n; };
  const decide = n => { const mx = Math.max(...n); if (mx === 0) return -1; if (cur >= 0 && n[cur] === mx) return cur; return n.filter(v => v === mx).length > 1 ? cur : n.indexOf(mx); };
  function reset() { loopT = 0; cur = -1; cur = decide(stateAt(0)); nA = cur < 0 ? Math.PI : dialAngles[cur]; nV = 0; }
  function pedCam(t) {
    const th=cur<0?1:cur,rt=routes[th],dial=totem.position.clone().setY(DY),f=sm(Math.min(1,Math.max(0,t/7))),distance=preparedCamera.length*f;
    const position=along(preparedCamera.pts,distance).p.setY(1.62);
    if(t<7)return [position,J.clone().setY(1.9).lerp(dial,f)];
    const look=i=>along(routes[i],24).p.setY(1.3),K=[[7,dial],[11.5,dial],[13.5,look(0)],[15.5,look(2)],[17.5,dial],[19.5,along(rt,20).p.setY(1.4)],[22,along(rt,26).p.setY(1.4)],[30,along(rt,44).p.setY(2.1)]];
    let i=1;while(i<K.length-1&&K[i][0]<t)i++;const [t0,q0]=K[i-1],[t1,q1]=K[i],blend=sm(Math.min(1,Math.max(0,(t-t0)/(t1-t0))));
    return [position,q0.clone().lerp(q1,blend)];
  }
  let seekT = 0;   // ponto de partida do slide: define o ângulo de cada plano aberto; durante o slide a câmera só deriva devagar
  const orb = t => seekT * .1 + (((t - seekT) % LOOP) + LOOP) % LOOP * .012;
  const networkFrame = () => { const bounds = new THREE.Box3().setFromPoints([J, ...sensors.map(s => s.p)]), center = bounds.getCenter(V()), size = bounds.getSize(V()); return { center, span: Math.max(size.x, size.z) }; };
  const radarCam = t => { const a = .6 + orb(t), { center: c, span } = networkFrame(), radius = Math.max(36, span * 1.15); return [V(c.x + Math.sin(a) * radius, Math.max(28, span * .8), c.z + Math.cos(a) * radius), c]; };
  // Chegada do pedestre: a projeção conserva A à esquerda, B ao centro, C à direita.
  // Reserva horizontal para a placa de texto, usando o mesmo deslocamento da UI.
  const zonasCam = t => {
    const center = sensors.reduce((sum, s) => sum.add(s.base), V()).multiplyScalar(1 / Math.max(1, sensors.length)).setY(1.8);
    const lateral = sensors.map(s => s.base.clone().sub(center).dot(right));
    const forward = sensors.map(s => s.base.clone().sub(center).dot(fwd));
    const width = Math.max(...lateral) - Math.min(...lateral) + 30, depth = Math.max(...forward) - Math.min(...forward) + 10;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), freeWidth = cam.aspect > 1.2 ? .48 : .70;
    const distance = Math.max(50, width / (2 * tan * cam.aspect * freeWidth), depth / (2 * tan * .62));
    const drift = Math.sin((t - seekT) * .1) * .3;
    return [center.clone().addScaledVector(fwd, -distance * .82).addScaledVector(right, drift).setY(center.y + distance * .57), center];
  };
  // mostrador de frente: câmera no eixo do mostrador, na altura do centro, só um respiro mínimo (sem ângulo de baixo nem de lado)
  const _dw = V(0, 0, 0), _dn = V(0, 0, 0);
  const totemCam = t => { dial.getWorldPosition(_dw); dial.getWorldDirection(_dn); _dn.y = 0; _dn.normalize();
    const d = 1.75 + Math.sin(t * .2) * .08; return [_dw.clone().addScaledVector(_dn, d).setY(_dw.y), _dw.clone()]; };
  // plano aberto da esquina, de grua: gira devagar em volta do cruzamento; t diferente = ângulo diferente (planos distintos entre slides)
  const altoCam = t => { const c = J.clone().addScaledVector(fwd, 5), a = Math.atan2(-fwd.x, -fwd.z) + .35 + seekT * .2 + (t - seekT) * .007;
    return [V(c.x + Math.sin(a) * 24, 12, c.z + Math.cos(a) * 24), c.setY(0)]; };
  // planta: a esquina vista quase de cima, as três rotas como num mapa
  const plantaCam = t => { const { center: c, span } = networkFrame(), a = (t - seekT) * .01;
    return [c.clone().addScaledVector(fwd, -9).addScaledVector(right, Math.sin(a) * 3).setY(Math.max(46, span * 1.5)), c.setY(0)]; };
  // três-quartos alto, pela frente do totem: mostrador e placas de frente (nunca o verso), de um ângulo que nenhum outro slide usa
  const contraCam = t => { dial.getWorldPosition(_dw); dial.getWorldDirection(_dn); _dn.y = 0; _dn.normalize();
    const a = .85 + Math.sin((t - seekT) * .15) * .05, c = Math.cos(a), sn = Math.sin(a), dx = _dn.x * c - _dn.z * sn, dz = _dn.x * sn + _dn.z * c;
    return [V(_dw.x + dx * 7.5, 3.6, _dw.z + dz * 7.5), V(_dw.x, 1.7, _dw.z)]; };
  const sensorCam = t => { const S = sensors[focus]; if (!S) return radarCam(t); const sway = Math.sin(t * .18) * .5;
    return [S.p.clone().addScaledVector(S.n, 12).addScaledVector(S.d, -10 + sway).setY(8), S.p.clone().setY(1)]; };
  const listeners = [];
  // Deslocamento do enquadramento: empurra o assunto da cena para o lado que a placa deixa livre.
  const shift = [0, 0], shiftT = [0, 0];
  let lastShadowUpdate = -Infinity;
  function renderFrame(now) {
    if (!cinematic && now - lastShadowUpdate >= 125) { ren.shadowMap.needsUpdate = true; lastShadowUpdate = now; }
    if (cinematic) composer.render(); else ren.render(scene, cam);
  }
  function applyShift(dt) {
    const k = Math.min(1, dt * 3.5); shift[0] += (shiftT[0] - shift[0]) * k; shift[1] += (shiftT[1] - shift[1]) * k;
    const w = ren.domElement.width, h = ren.domElement.height;
    if (Math.abs(shift[0]) < 1e-4 && Math.abs(shift[1]) < 1e-4) { if (cam.view && cam.view.enabled) cam.clearViewOffset(); }
    else cam.setViewOffset(w, h, -(mode === 'zonas' && cam.aspect <= 1.2 ? 0 : shift[0]) * w, shift[1] * h, w, h);
  }
  function tick(dt, now, draw = true) {
    applyShift(dt);
    if (!site) { if (draw) renderFrame(now); return; }
    if (playing) { loopT += dt; if (loopT >= LOOP) reset(); }
    counts = stateAt(loopT); cur = decide(counts);
    radar += ((mode === 'radar' || mode === 'zonas' || (mode === 'ped' && loopT > 15.8 && loopT < 19.4) || mode === 'planta' ? 1 : mode === 'alto' ? .55 : mode === 'contra' ? .8 : 0) - radar) * Math.min(1, dt * 3.5);
    scene.fog.density = THREE.MathUtils.lerp(mode === 'radar' || mode === 'zonas' || mode === 'alto' || mode === 'planta' ? .004 : .009, .0035, radar); hemi.intensity = hemiBase + radar * .75;
    for (const m of foliage) { m.transparent=false;m.opacity=1;m.depthWrite=true; }
    const target = cur < 0 ? Math.PI : dialAngles[cur]; nV += ((target - nA) * 14 - nV * 4.8) * dt; nA += nV * dt; pivot.rotation.z = -nA;
    if (cur >= 0) ringMat.emissive.lerp(C(ROUTES[cur].col), Math.min(1, dt * 3));
    for (const w of walkers) { const s = sensors[w.r].station + (loopT - w.t) * w.v, g = w.p.g;
      if (loopT < w.t || s < 3 || s > 75 || (mode === 'sensor' && w.r !== focus)) { g.visible = false; continue; } g.visible = true;
      const path=walkingPaths[w.r],distance=path.station+s-sensors[w.r].station;if(path.pts.length<2||distance<0||distance>path.length){g.visible=false;continue;}const {p,d}=along(path.pts,distance);g.position.copy(p);if(!pedestrianGround(pedestrianContext,[p.x,p.z],.27).valid){g.visible=false;continue;}w.actualDirection=d; g.rotation.y = Math.atan2(d.x, d.z);
      const ph = s * 4.4, sw = Math.sin(ph); w.p.legs[0].rotation.x = sw * .55; w.p.legs[1].rotation.x = -sw * .55; w.p.arms[0].rotation.x = -sw * .45; w.p.arms[1].rotation.x = sw * .45; w.p.knees[0].rotation.x = Math.max(0, -sw) * .6; w.p.knees[1].rotation.x = Math.max(0, sw) * .6; w.p.elbows[0].rotation.x = -.14 - Math.max(0, sw) * .12; w.p.elbows[1].rotation.x = -.14 - Math.max(0, -sw) * .12; g.position.y=(pedestrianGround(pedestrianContext,[g.position.x,g.position.z],.27).surface==='ilha'?.23:.035)+Math.abs(Math.cos(ph))*.03;
      for (const m of w.p.mats) { m.emissive.setHex(ROUTES[w.r].col); m.emissiveIntensity = radar * .6 + sv * .65; } }
    for (const e of tracks) { const age = loopT - e.t; e.m.material.opacity = age < 0 || age > WINDOW ? 0 : (.1 + radar * .8) * (1 - age / WINDOW * .7); }
    sensors.forEach((s, i) => { s.fanMat.opacity = radar * .16; s.lineMat.opacity = .25 + radar * .55; s.led.visible = (now / 450 + i) % 2 < 1.5;
      for (const e of tracks) if (e.r === i && e.t <= loopT && e.t > loopT - dt) s.pt = 0;
      s.pt += dt; const k = Math.min(1, s.pt / .9); s.pulse.scale.setScalar(.3 + k * 2.6); s.pulse.material.opacity = (1 - k) * .9; });
    sv += ((mode === 'sensor' ? 1 : 0) - sv) * Math.min(1, dt * 3);
    if (mode === 'zonas') hemi.intensity += .45;
    ren.toneMappingExposure = (mode === 'zonas' ? 1.52 : 1.43) - sv * .05; if (sv > .01) { scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, .025, sv); hemi.intensity = Math.max(.75,hemi.intensity); }
    svRoot.visible = svPts.visible = sv > .02; svPts.material.opacity = sv;
    // cachorro atravessando a rota em foco no sentido contrário (o ultrassom contaria; a classificação do radar ignora)
    const S = sensors[focus], objs = [];
    { const station = S?.station ?? site.sensorD, s0 = station + 14 - (loopT - 8.5) * 1.5,path=walkingPaths[focus],distance=path?.station+s0-station; if (S && path?.pts.length>1 && distance>=0 && distance<=path.length && s0 > station - 16 && s0 < station + 15) { const { p, d } = along(path.pts,distance);
        dog.g.visible = true;dog.g.position.copy(p).addScaledVector(V(-d.z,0,d.x),.55);if(!pedestrianGround(pedestrianContext,[dog.g.position.x,dog.g.position.z],.24).valid)dog.g.position.copy(p).addScaledVector(V(-d.z,0,d.x),-.55);dog.g.rotation.y=Math.atan2(-d.x,-d.z);if(!pedestrianGround(pedestrianContext,[dog.g.position.x,dog.g.position.z],.24).valid)dog.g.visible=false;
        dog.g.position.y=pedestrianGround(pedestrianContext,[dog.g.position.x,dog.g.position.z],.24).surface==='ilha'?.23:.035;
        const ph = s0 * 7; dog.legs.forEach((l, k) => l.rotation.x = Math.sin(ph + (k % 3 ? Math.PI : 0)) * .5); if(dog.g.visible)objs.push({ kind: 'animal', pos: dog.g.position.clone(), s: s0, dir: d }); } else dog.g.visible = false; }
    walkers.forEach((w, wi) => { if (w.r === focus && w.p.g.visible) { const s1 = sensors[w.r].station + (loopT - w.t) * w.v; objs.push({ id: 'w' + wi, kind: 'pessoa', pos: w.p.g.position.clone(), s: s1, v: w.v, dir: w.actualDirection || along(routes[focus], s1).d }); } });
    if (objs[0]?.kind === 'animal') { objs[0].id = 'dog'; objs[0].v = 1.5; objs[0].dir = objs[0].dir.clone().negate(); }
    // no modo sensor o que é estático some (o radar remove o que tem velocidade zero): só restam zona, grade, pontos e rastros
    world.visible = sv < .5; totem.visible = sv < .5;
    if (sv > .02 && S) { let k = 0; const inZone = o => Math.abs(o.s - S.station) < 7, head = S.base.clone().setY(2.5);
      svObjs.forEach(o => { o.box.visible = o.lab.visible = o.trail.visible = false; o.used = false; });
      for (const o of objs.filter(inZone).slice(0, 3)) { let so = svObjs.find(q => q.id === o.id) || svObjs.find(q => !q.id || !objs.some(x => x.id === q.id && inZone(x)));
        if (!so || so.used) continue; so.used = true;
        if (so.id !== o.id) { so.id = o.id; so.t0 = loopT; so.hist = []; so.state = ''; }
        const hum = o.kind === 'pessoa', n = hum ? 30 : 12, known = loopT - so.t0 > 2, tid = '#' + String(7 + svObjs.indexOf(so) * 4).padStart(2, '0');
        const toS = head.clone().sub(o.pos).setY(0).normalize(), vr = -o.dir.dot(toS) * o.v;                 // velocidade radial (+ afastando)
        for (let j = 0; j < n && k < SV_N; j++, k++) { const a = rnd() * 6.283, rr = (hum ? .2 : .22) * Math.sqrt(rnd()), y = hum ? .15 + rnd() * 1.65 : .18 + rnd() * .45, al = hum ? 0 : (rnd() - .5) * .7;
          svPos[k * 3] = o.pos.x + Math.cos(a) * rr + o.dir.x * al; svPos[k * 3 + 1] = y+o.pos.y; svPos[k * 3 + 2] = o.pos.z + Math.sin(a) * rr + o.dir.z * al;
          const v = vr + (rnd() - .5) * (hum ? 1.4 : .8) * (y < 1 || !hum ? 1 : .35), t = THREE.MathUtils.clamp(v / 1.6, -1, 1), g = .32;   // membros = micro-Doppler
          const c = t < 0 ? C(0x58c4f6).lerp(C(0x555a5c), 1 + t) : C(0xe0a458).lerp(C(0x555a5c), 1 - t); svCol[k * 3] = c.r; svCol[k * 3 + 1] = c.g; svCol[k * 3 + 2] = c.b; }
        const state = !known ? '?' : o.kind, col = !known ? 0xc9c4b8 : hum ? 0x3ed68c : 0xc9c4b8;
        if (so.state !== state) { so.state = state; so.box.geometry.dispose(); so.box.geometry = new THREE.EdgesGeometry(hum ? new THREE.BoxGeometry(.62, 1.86, .62) : new THREE.BoxGeometry(.5, .72, .86));
          so.box.material = state === 'animal' ? dashMat : new THREE.LineBasicMaterial({ color: col, transparent: true, fog: false }); if (state === 'animal') so.box.computeLineDistances();
          so.lab.material.map = !known ? LABT(tid + '  ?  rastreando', '#c9c4b8') : hum ? LABT(tid + '  pessoa  ·  conta', '#3ed68c') : LABT(tid + '  não-pessoa  ·  ignorado', '#c9c4b8'); so.lab.material.needsUpdate = true; }
        so.box.visible = so.lab.visible = so.trail.visible = true; so.trail.material.color.setHex(col);
        so.box.position.copy(o.pos).setY(hum ? .93 : .36); so.box.rotation.y = Math.atan2(o.dir.x, o.dir.z); so.lab.position.copy(o.pos).setY(hum ? 2.25 : 1.15);
        so.hist.push(o.pos.clone().setY(.08)); if (so.hist.length > 40) so.hist.shift(); const tp = so.trail.geometry.attributes.position;
        for (let j = 0; j < 40; j++) { const h = so.hist[Math.max(0, so.hist.length - 40 + j)] || so.hist[0]; tp.setXYZ(j, h.x, h.y, h.z); } tp.needsUpdate = true; }
      const kObj = k;
      for (; k < SV_N; k++) { const a = rnd() * 6.283, d0 = 2 + rnd() * 6;                                             // ruído e multipercurso: poucos pontos soltos
        if (k < kObj + 10 && objs.length) { svPos[k * 3] = S.p.x + Math.cos(a) * d0; svPos[k * 3 + 1] = rnd() * 1.2; svPos[k * 3 + 2] = S.p.z + Math.sin(a) * d0; svCol[k * 3] = svCol[k * 3 + 1] = svCol[k * 3 + 2] = .22; }
        else { svPos[k * 3 + 1] = -50; } }
      svGeo.attributes.position.needsUpdate = svGeo.attributes.color.needsUpdate = true; }
    svStats = { pessoas: walkers.filter(w => w.r === focus && loopT >= w.t).length, ignorados: loopT >= 8.5 + 14 / 1.5 ? 1 : 0 };
    const [p, q] = mode === 'zonas' ? zonasCam(loopT) : mode === 'planta' ? plantaCam(loopT) : mode === 'contra' ? contraCam(loopT) : mode === 'alto' ? altoCam(loopT) : mode === 'radar' ? radarCam(loopT) : mode === 'totem' ? totemCam(loopT) : mode === 'sensor' ? sensorCam(loopT) : pedCam(loopT);
    cam.position.copy(p); cam.lookAt(q);
    sensors.forEach(s => { s.callout.visible = s.leader.visible = false; });
    updateTreeLOD(now);
    if (draw) renderFrame(now);
    for (const fn of listeners) fn({ counts, cur, loopT, LOOP, radar, sv, sensor: svStats, focus, route: cur < 0 ? null : ROUTES[cur] });
  }
  function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; ren.setSize(w, h, false); composer.setSize(w, h); cam.aspect = w / h; cam.fov = w / h < .8 ? 70 : 54; cam.updateProjectionMatrix(); }
  if (!manual) { new ResizeObserver(resize).observe(canvas); resize(); }
  let sites = null, scenario = opts.scenario || 'praca', manualNow = 0;
  const ready = Promise.all([fetch(opts.sites || 'sites.json').then(r => r.json()), loadModels(opts.models || 'assets/models/'), fetch(new URL('pedestre.json', new URL(opts.models || 'assets/models/', document.baseURI))).then(r => { if (!r.ok) throw new Error('Modelo do pedestre indisponível'); return r.json(); }), loadPBR(new URL('assets/pbr-sanmartin/', document.baseURI).href),fetch(new URL('assets/pbr-sanmartin/pedestrian-paths.json',document.baseURI)).then(r=>{if(!r.ok)throw new Error('Trajetórias pedonais indisponíveis');return r.json();}),fetch(new URL('assets/pbr-sanmartin/pedestrian-camera.json',document.baseURI)).then(r=>{if(!r.ok)throw new Error('Percurso da câmera indisponível');return r.json();})])
    .then(async ([d, m, person, materials, paths, cameraPath]) => { await labelFont; preparedCamera=cameraPath;preparedPaths=paths;sites = d; MODELS = m; PBR = materials; applyUrbanPBR(MODELS,PBR); PERSON_ASSET = person; pool.forEach((old, i) => { scene.remove(old.g); old.mats.forEach(mat => mat.dispose()); const p = makePerson(i === 3); p.g.visible = false; scene.add(p.g); pool[i] = p; }); build(sites[scenario]); reset(); });
  function frame(now) { requestAnimationFrame(frame); if (!active || document.hidden) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000); last = now; tick(dt, now); }
  if (!manual) requestAnimationFrame(frame);
  return {
    ready,
    setMode(m) { mode = m; reset(); },
    setScenario(s) { if (sites && s !== scenario && sites[s]) { scenario = s; build(sites[s]); reset(); } },
    setPlaying(v) { playing = v; }, isPlaying: () => playing,
    setActive(v) { active = v; last = performance.now(); },
    restart() { reset(); }, onUpdate(fn) { listeners.push(fn); },
    setShift(x = 0, y = 0, instant = false) { shiftT[0] = x; shiftT[1] = y; if (instant) { shift[0] = x; shift[1] = y; } },
    seek(t) { loopT = ((t % LOOP) + LOOP) % LOOP; seekT = loopT; counts = stateAt(loopT); cur = -1; cur = decide(counts); nA = cur < 0 ? Math.PI : dialAngles[cur]; nV = 0; sv = mode === 'sensor' ? 1 : 0; radar = mode === 'radar' || mode === 'planta' || mode === 'zonas' ? 1 : mode === 'alto' ? .55 : mode === 'contra' ? .8 : 0; },
    advance(dt, draw = true) { manualNow += dt * 1000; tick(dt, manualNow, draw); },
    setSize(w, h) { ren.setPixelRatio(1); ren.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2); cam.aspect = w / h; cam.fov = 50; cam.updateProjectionMatrix(); },
    get coherence() { return { ...coherence, repositionedFixtures: placementAudit.filter(p=>p.shift>.01).length, invalidFixtures: placementAudit.filter(p=>!p.valid).length }; },
    get placementAudit() { return placementAudit.map(p=>({...p})); },
    get loopT() { return loopT; }, get scenario() { return scenario; }, get mode() { return mode; }, get credit() { return site?.credit || ''; },
  };
}
