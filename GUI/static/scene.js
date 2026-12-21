import * as T from 'three';
import {OrbitControls} from './vendor/three/OrbitControls.js';
import {RoomEnvironment} from './vendor/three/RoomEnvironment.js';
import {batch,parts,platform,machine} from './equipment.js';

const $=id=>document.getElementById(id);
const V=(...args)=>new T.Vector3(...args);
const colors={vapeur:0xff8541,eau:0x09e7cb,solide:0xd5e3f6,gâteau:0xd5e3f6,suspension:0x81beff};
const routes={
  K01:[[-13,2,-2],[-10,2,-2]], TK:[[-10,.8,-2],[-10,.8,2]],
  K02:[[-9.4,1.5,2],[-8,1.5,2]], K03:[[-5.7,1.5,2],[-6,1.5,2],[-6,1.5,-.6]],
  K04:[[-6,1.2,-.6],[-6,1.2,-2],[-6,3,-2],[-6,3,-3.7]],
  K05:[[-6,7,-3.7],[-6,8.2,-3.7],[-2.9,8.2,-3.7],[-2.9,5.5,-3.7]],
  K06:[[-2.9,5,-3.5],[0,5,-3.5],[0,1.6,-3.5]],
  K07:[[2,1.5,-3.7],[3.3,1.5,-3.7],[3.3,1.5,-6]],
  K08:[[-2.9,.9,-3.5],[-2.9,.9,-.5]], K09:[[-2.3,1.5,-.5],[-2.3,1.5,2]],
  K10:[[-1,1.5,2],[-.5,1.5,2],[-.5,4,2],[1.5,4,2]],
  K11:[[1.5,.6,1.3],[1.5,.6,3.4],[4.6,.6,3.4],[4.6,1.2,3.4],[4.6,1.2,2]],
  K12:[[4.6,1.4,2],[4.6,1.4,-2]], K13:[[4.6,.9,2],[6,.9,2],[6,.9,4.7]],
  W:[[5,1.8,-6],[5,1.8,-2]], K14:[[5,1.3,-2],[6.4,1.3,-2],[6.4,3.3,-2],[8.3,3.3,-2]],
  K15:[[8.3,1.1,-2.8],[8.3,1.1,.6]], K16:[[8.5,1.6,.6],[9.3,1.6,.6],[9.3,1.6,3.8]],
  K17:[[8.5,.75,.6],[7.5,.75,.6],[7.5,.75,4.7],[6,.75,4.7]],
  K18:[[11.5,1.5,3.8],[13,1.5,3.8]], AIR:[[11.3,2,3.8],[11.3,4,3.8],[13,4,3.8]],
  K19:[[6,1.2,4.7],[6,1.2,6.2]]
};
function pipes(streams){
  const group=new T.Group(),{put,rod,ring}=parts(group);
  const steel=new T.MeshStandardMaterial({color:0x98aabc,metalness:.8});
  const dots=new T.InstancedMesh(new T.SphereGeometry(.147,8,6),new T.MeshBasicMaterial({color:0xffffff}),Object.keys(routes).length);
  const paths=Object.entries(routes).map(([key,coords])=>{
    const color=colors[streams[key].phase]??0x138fff;
    const mat=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.25,metalness:.35});
    const path=new T.CurvePath(), points=coords.map(p=>V(...p));
    let start=points[0],longest=0,mid,dir;
    for(let j=1;j<points.length;j++){
      const b=points[j],next=points[j+1];
      const end=next?b.clone().lerp(start,.17/b.distanceTo(start)):b;
      path.add(new T.LineCurve3(start,end));
      if(start.distanceTo(end)>longest){
        longest=start.distanceTo(end);mid=start.clone().lerp(end,.5);dir=end.clone().sub(start).normalize();
      }
      if(next){
        start=b.clone().lerp(next,.17/b.distanceTo(next));
        path.add(new T.QuadraticBezierCurve3(end,b,start));
      }
    }
    put(new T.TubeGeometry(path,Math.ceil(path.getLength()*6),.106,10),mat,0,0,0);
    for(const d of [-.23,.18]) rod(mid.clone().addScaledVector(dir,d).toArray(),mid.clone().addScaledVector(dir,d+.055).toArray(),.19,steel);
    if(Math.abs(dir.y)<.1){
      rod(mid.toArray(),mid.clone().add(V(0,.32,0)).toArray(),.052,steel);
      ring(mid.x,mid.y+.33,mid.z,.17,mat);
    }
    return path;
  });
  batch(group);
  const matrix=new T.Matrix4();
  const active=paths.map(()=>true);
  return {group,dots,active,update(t){
    paths.forEach((p,i)=>dots.setMatrixAt(i,!active[i]?matrix.makeScale(0,0,0):matrix.makeTranslation(...p.getPoint((t/p.getLength())%1).toArray())));
    dots.instanceMatrix.needsUpdate=true;
  }};
}

export function mount(units,streams,showDetail){
  const root=$('scene'), scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,250);
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const canvas=renderer.domElement;
  root.append(canvas);
  const pmrem=new T.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;
  pmrem.dispose();
  scene.add(new T.HemisphereLight(0xe7f5ff,0x335071,1.3));
  const sun=new T.DirectionalLight(0xfff5e4,2.1);
  sun.position.set(-4,9,5);
  scene.add(sun);
  const controls=new OrbitControls(camera,canvas);
  controls.minZoom=.55;controls.maxZoom=6;controls.maxPolarAngle=Math.PI*.489;
  const floor=new T.GridHelper(120,120,0x45647e,0x365472);
  floor.material.transparent=true;floor.material.opacity=.34;floor.position.y=-.45;
  const deck=platform();deck.position.set(-2,0,-.55);scene.add(floor,deck);
  const base=new T.Group(),{box}=parts(base);
  box(0,-.23,0,26,.44,12.5,new T.MeshStandardMaterial({color:0x30445b}));
  for(const x of [-12.7,12.7]) box(x,.01,0,.047,.02,12);
  for(const z of [-6,6]) box(0,.01,z,25.4,.02,.05);
  scene.add(batch(base));
  const grid=new T.GridHelper(26,26,0x52657a,0x475a6d);
  grid.scale.z=.477;grid.position.y=.01;scene.add(grid);
  const pipe=pipes(streams);
  scene.add(pipe.group,pipe.dots);
  const objects=[],labels=[];
  const shadowCanvas=document.createElement('canvas');
  shadowCanvas.width=shadowCanvas.height=64;
  const ctx=shadowCanvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'#020814');gradient.addColorStop(1,'#02081400');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
  for(const [id,[name,type,x,z]] of Object.entries(units)){
    const obj=machine(type);
    obj.position.set(x,0,z);obj.name=id;
    objects.push(obj);scene.add(obj);
    const shade=new T.Mesh(new T.PlaneGeometry(5.7,5.7),shadow);
    shade.rotation.x=-Math.PI/2; shade.position.set(x,.03,z);scene.add(shade);
    const tag=document.createElement('button');
    tag.className='tag';tag.textContent=id;tag.title=name;tag.dataset.key=id;tag.onclick=()=>select(id);
    root.append(tag);
    labels.push({tag,anchor:V(x,new T.Box3().setFromObject(obj).max.y+.21,z)});
  }
  let dirty=true, visible=true;
  function select(id){
    showDetail(id);
    $('detail').scrollTop=0;
    $('detail').classList.toggle('right',objects.find(obj=>obj.name===id).position.clone().project(camera).x<0);
    objects.forEach((obj,i)=>{
      labels[i].tag.classList.toggle('selected',obj.name===id);
      obj.children.forEach(mesh=>{
        if(!mesh.userData.original) mesh.userData.original=mesh.material;
        if(obj.name===id){
          if(!mesh.userData.tint){
            mesh.userData.tint=mesh.material.clone();
            mesh.userData.tint.emissive.setHex(0x005e94);
          }
          mesh.material=mesh.userData.tint;
        }else mesh.material=mesh.userData.original;
      });
    });
    dirty=true;
  }
  $('close').onclick=()=>{
    $('detail').hidden=true;delete $('detail').dataset.id;
    labels.forEach(({tag})=>tag.classList.remove('selected'));
    objects.forEach(o=>o.children.forEach(m=>m.material=m.userData.original||m.material));
    dirty=true;
  };
  const ray=new T.Raycaster();
  let down;
  canvas.onpointerdown=e=>down=[e.clientX,e.clientY];
  canvas.onpointerup=e=>{
    if(e.button!==0||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
    const hit=ray.intersectObjects(objects,true)[0];
    if(hit) select(hit.object.parent.name);
  };
  function resize(){
    const w=root.clientWidth,h=root.clientHeight,ratio=w/h;
    const span=Math.max(16.6,30/ratio);
    Object.assign(camera,{left:-span*ratio/2,right:span*ratio/2,top:span/2,bottom:-span/2});
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);dirty=true;
  }
  new ResizeObserver(resize).observe(root);
  controls.addEventListener('change',()=>dirty=true);
  function view(x,y,z,zoom=1){
    controls.target.set(.5,2.7,0);
    camera.position.set(x,y,z).add(controls.target);camera.zoom=zoom;
    controls.update();resize();
  }
  $('reset').onclick=()=>view(8,28,43,.94);
  $('iso').onclick=()=>view(33,33,33,.78);
  $('top').onclick=()=>view(0,50,.001);
  $('reset').click();
  $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():root.parentElement.requestFullscreen();
  function toggle(id,on,action){
    const b=$(id);
    function apply(){b.setAttribute('aria-pressed',on);action(on);dirty=true}
    b.onclick=()=>{on=!on;apply()};apply();
  }
  toggle('labels',true,on=>labels.forEach(l=>l.tag.hidden=!on));
  toggle('highlight',false,on=>pipe.group.children.forEach(m=>m.material.emissiveIntensity=on?1.5:.25));
  toggle('flow',!matchMedia('(prefers-reduced-motion: reduce)').matches,on=>pipe.dots.visible=on);
  new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(root);
  let last=0;
  renderer.setAnimationLoop(t=>{
    if(!visible||(!dirty&&(!pipe.dots.visible||t-last<32)))return;
    if(pipe.dots.visible)pipe.update(t*.0016);
    renderer.render(scene,camera);
    const occupied=[];
    if(dirty) for(const {tag,anchor} of labels){
      const pos=anchor.clone().project(camera);
      // Écarter les repères proches sans déplacer les équipements.
      let x=(pos.x+1)*root.clientWidth/2, y=(1-pos.y)*root.clientHeight/2;
      const w=root.clientWidth<1100?51:79;
      if(y>=0 && y<24)y=24;
      while(occupied.some(([a,b])=>Math.abs(a-x)<w && Math.abs(b-y)<22))y+=22;
      occupied.push([x,y]);
      tag.style.left=x+'px';tag.style.top=y+'px';
    }
    dirty=false;last=t;
  });
  select.update=data=>{
    labels.forEach(({tag})=>{
      const id=tag.dataset.key;
      const flow=Object.values(data.streams).find(s=>s.src===id);
      tag.title=units[id][0]+' · '+flow.mass.toLocaleString('fr-FR')+' kg/h';
      tag.textContent=id+(flow.t===null||root.clientWidth<1100?'':' · '+Math.round(flow.t)+'°');
    });
    Object.keys(routes).forEach((key,i)=>pathsActive[i]=data.streams[key].mass>0);
    dirty=true;
  };
  const pathsActive=pipe.active;
  return select;
}
