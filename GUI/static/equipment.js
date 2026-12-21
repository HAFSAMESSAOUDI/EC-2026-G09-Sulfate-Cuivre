import * as T from 'three';
import {mergeGeometries} from './vendor/three/BufferGeometryUtils.js';

const metal=(color,metalness=.68,roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness});
const steel=metal(0xc4d2df), trim=metal(0x677e96), dark=metal(0x314860),
      blue=metal(0x157cdc,.38), copper=metal(0xef8245,.44), white=metal(0xf2faff,.2);
const vec=(...a)=>new T.Vector3(...a);

// Regrouper les pièces fixes par matériau, tout en gardant un objet par équipement.
export function batch(group){
  const sets=new Map();
  for(const m of group.children){
    m.updateMatrix();
    if(!sets.has(m.material)) sets.set(m.material,[]);
    const g=m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
    g.deleteAttribute('uv');
    sets.get(m.material).push(g.applyMatrix4(m.matrix));
  }
  group.clear();
  for(const [material,parts] of sets) group.add(new T.Mesh(mergeGeometries(parts),material));
  return group;
}
export function parts(group){
  function put(g,m,x,y,z){
    const obj=new T.Mesh(g,m);
    obj.position.set(x,y,z);
    group.add(obj);
    return obj;
  }
  const box=(x,y,z,w,h,d,m=dark)=>put(new T.BoxGeometry(w,h,d),m,x,y,z);
  const cyl=(x,y,z,r,h,m=steel,r2=r)=>put(new T.CylinderGeometry(r,r2,h,r>.4?40:12),m,x,y,z);
  function rod(a,b,r,m=steel){
    const v=vec(...b).sub(vec(...a)),mid=vec(...a).addScaledVector(v,.5);
    const obj=cyl(...mid.toArray(),r,v.length(),m);
    obj.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());
    return obj;
  }
  const ring=(x,y,z,r,m=trim)=>put(new T.TorusGeometry(r,.038,6,40),m,x,y,z).rotateX(Math.PI/2);
  return {put,box,cyl,rod,ring};
}
export function machine(type){
  const group=new T.Group(),{put,box,cyl,rod,ring}=parts(group);
  function motor(x,y,z){
    cyl(x,y+.34,z,.31,.66,blue);
    for(let i=0;i<5;i++) cyl(x,y+.1*i+.1,z,.34,.04,trim);
    cyl(x,y+.71,z,.27,.12,dark);
    box(x+.31,y+.37,z,.19,.22,.27,blue);
  }
  function gauge(x,y,z){
    cyl(x,y+.2,z,.04,.42);
    rod([x,y+.48,z],[x,y+.48,z+.14],.19,dark);
    rod([x,y+.48,z+.14],[x,y+.48,z+.16],.16,white);
    rod([x,y+.48,z+.17],[x+.08,y+.56,z+.17],.016,dark);
  }
  if(type==='valve'){
    box(0,.48,0,.25,.96,.25);
    for(const side of [-1,1]){
      cyl(0,1.2,side*.38,.45,.76,steel,.13).rotateX(side*Math.PI/2);
      rod([0,1.2,side*.72],[0,1.2,side*.83],.5,trim);
    }
    cyl(0,1.66,0,.1,1,copper);
    ring(0,2.16,0,.49,copper);
    box(0,2.16,0,.98,.06,.06,copper);
  }else if(type==='filter'){
    for(const x of [-1.4,1.4]) for(const z of [-.61,.61]) box(x,.89,z,.15,1.78,.15);
    for(const z of [-.67,.67]) box(0,1.2,z,3.3,.16,.14,steel);
    for(let i=-7;i<=7;i++) box(i*.14,1.33,0,.11,1.36,1.24,i%2?steel:blue);
    rod([1,1.4,0],[1.65,1.4,0],.25);
    box(0,.27,0,3,.15,1.42,trim);
  }else if(type==='pump'){
    box(0,.15,0,2.5,.3,1.45);
    rod([-1,.77,0],[.28,.77,0],.45,blue);
    for(let i=0;i<9;i++) rod([-1+i*.12,.77,0],[-.95+i*.12,.77,0],.49,trim);
    rod([.23,.77,0],[.84,.77,0],.63,steel);
    cyl(.59,1.44,0,.18,.55,blue);
    cyl(.59,1.7,0,.27,.09);
    gauge(.6,1.7,0);
  }else if(['heat','dryer'].includes(type)){
    const r=type==='heat'?.61:.95;
    rod([-1.65,1.5,0],[1.65,1.5,0],r);
    for(const s of [-1,1]){
      box(s,.61,0,.32,1.22,r*1.6);
      for(const d of [1,1.48]) rod([s*d,1.5,0],[s*(d+.13),1.5,0],r+.08,d===1?dark:copper);
      cyl(s,1.58+r,0,.19,.55);
      cyl(s,1.86+r,0,.27,.08,trim);
    }
    if(type==='dryer'){
      for(const x of [-1.3,1.3]){
        for(let i=0;i<14;i++){
          const a=2*Math.PI*i/14;
          rod([x,1.5+.97*Math.sin(a),.97*Math.cos(a)],[x+.12,1.5+.97*Math.sin(a),.97*Math.cos(a)],.045,trim);
        }
        box(x,.35,0,.22,.65,2.15,dark);
      }
      box(0,.14,0,3.8,.21,2.36,trim);
      rod([-2,1.5,0],[-1.64,1.5,0],.3,blue);
    }
    gauge(0,1.5+r,0);
  }else{
    const [r,h,base]=({mixer:[1.03,1.68,.54],tank:[1.7,4.1,.17],reactor:[1.46,3.4,1.15],evap:[1.26,5.7,1.31],
      separator:[.95,4.32,1.32],crystal:[1.66,3.06,2.04],centrifuge:[1.14,1.35,.61],silo:[1.15,3.9,1.84]})[type];
    const top=base+h;
    if(type==='crystal'||type==='reactor'){
      for(let i=0;i<6;i++)ring(0,base+.24+i*.19,0,r+.02,trim);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        cyl(Math.cos(a)*r,top,Math.sin(a)*r,.055,.18,dark);
      }
    }
    if(base>1){
      cyl(0,base*.58,0,r,base*.84,steel,.23);
      for(const x of [-1,1]) for(const z of [-1,1]) box(x*r*.65,base/2,z*r*.65,.13,base,.13);
    }else cyl(0,base/2,0,r+.09,base,dark);
    cyl(0,base+h/2,0,r,h);
    put(new T.SphereGeometry(r,40,16),steel,0,top,0).scale.y=.32;
    for(const y of [base+.06,base+h*.43,top-.04]) ring(0,y,0,r);
    cyl(0,top-.38,0,r+.014,.33,['evap','silo'].includes(type)?copper:blue);
    cyl(0,top+.35,0,.26,.59,trim);
    if(['reactor','crystal','centrifuge','mixer'].includes(type)) motor(0,top+.55,0);
    gauge(.53,top+.11,r*.55);
    box(0,base+h*.45,r,.28,h*.6,.09,dark);
    box(0,base+h*.45,r+.05,.12,h*.53,.04,blue);
    for(let i=0;i<6;i++) box(.08,base+h*(.24+i*.08),r+.09,.09,.026,.02,white);
    if(h>3){
      for(const x of [-.23,.23]) cyl(x-r*.59,top/2,r+.17,.034,top+.6,trim);
      for(let y=.32;y<top+.35;y+=.32) box(-r*.59,y,r+.17,.51,.04,.06,steel);
    }
    if(['tank','reactor','evap','crystal'].includes(type)){
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        cyl(Math.cos(a)*r,top+.4,Math.sin(a)*r,.027,.86,copper);
      }
      for(const y of [.45,.83]) ring(0,top+y,0,r,copper);
    }
  }
  return batch(group);
}
export function platform(){
  const g=new T.Group(),{box,rod}=parts(g);
  box(2.8,3.66,-5.04,8,.16,1.44,trim);
  for(const x of [-1,1.6,4.2,6.6]){
    for(const z of [-5.6,-4.47]) box(x,1.83,z,.14,3.66,.14);
    if(x<6) rod([x,.25,-5.6],[x+2.46,3.6,-5.6],.06,dark);
    box(x,4.14,-5.7,.06,1,.06,copper);
  }
  for(let i=0;i<14;i++) box(-1.32-i*.27,3.6-i*.263,-5, .29,.1,1.28,trim);
  for(const h of [.51,.96]){
    rod([-1.2,3.66+h,-5.7],[6.8,3.66+h,-5.7],.035,copper);
    for(const z of [-5.6,-4.4]) rod([-1.2,3.66+h,z],[-5,h,z],.038,copper);
  }
  for(let i=0;i<5;i++) for(const z of [-5.6,-4.4]) box(-1.25-i*.91,4.1-i*.89,z,.05,.93,.05,copper);
  return batch(g);
}
