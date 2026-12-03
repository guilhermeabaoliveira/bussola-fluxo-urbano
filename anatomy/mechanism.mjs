// Pure mechanics for the dimensional teaching model, not acoustic propagation.
export function targetPose(elapsed){
  if(!Number.isFinite(elapsed))throw new RangeError('Tempo inválido');
  const q=Math.max(0,Math.min(3.6,elapsed));let y,lift;
  if(q<=2.6){y=70+205*q/2.6;lift=0;}
  else if(q<2.9){y=275;lift=80*(q-2.6)/.3;}
  else if(q<3.3){y=275-205*(q-2.9)/.4;lift=80;}
  else{y=70;lift=80*(1-(q-3.3)/.3);}
  if(q===3.6){y=70;lift=0;}
  const present=Math.abs(y-180)<=50&&lift<30;
  return {y,lift,present,idealDistanceMm:present?80:140,phase:q<=2.6?'passagem':q<2.9?'elevar':q<3.3?'retorno alto':'baixar'};
}
export function pointerPolygon(deg,d){
  const t=(deg-90)*Math.PI/180,u=[Math.sin(t),Math.cos(t)],v=[u[1],-u[0]];
  return [[d.x+u[0]*35,d.planeY,d.z+u[1]*35],[d.x+v[0]*3,d.planeY,d.z+v[1]*3],[d.x-u[0]*6,d.planeY,d.z-u[1]*6],[d.x-v[0]*3,d.planeY,d.z-v[1]*3]];
}
// Physical support must paint before the mounted item, regardless of centre depth.
// Depth only orders currently independent parts; a cycle/missing host is an error.
export function orderHostedParts(parts){
  const pending=[...parts],painted=new Set(),out=[];
  while(pending.length){
    const ready=pending.filter(p=>(p.hosts||[]).every(id=>painted.has(id)));
    if(!ready.length)throw new Error('Ciclo ou suporte ausente na ordem de desenho');
    ready.sort((a,b)=>a.depth-b.depth);
    const next=ready[0];out.push(next);painted.add(next.id);pending.splice(pending.indexOf(next),1);
  }
  return out;
}
