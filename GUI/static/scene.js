import * as T from 'three';
import {OrbitControls} from './vendor/three/OrbitControls.js';
import {RoomEnvironment} from './vendor/three/RoomEnvironment.js';
import {batch,parts,platform,machine} from './equipment.js';

const $=id=>document.getElementById(id);
const V=(...args)=>new T.Vector3(...args);
const colors={vapeur:0xff8541,eau:0x09e7cb,solide:0xd5e3f6,gâteau:0xd5e3f6,suspension:0x81beff};
// Courant, phase physique, points en coordonnées d’implantation.
const routes=[
 ['FEED-001','liquide',[[-13,.8,2],[-11,.8,2]]],
 ['~P1','liquide',[[-10.4,1.4,2],[-9,1.4,2]]],
 ['~E1','liquide',[[-6.7,1.5,2],[-6,1.5,2],[-6,1.5,-.1]]],
 ['~V','liquide',[[-6,1.2,-.1],[-6,1.2,-1.6],[-6,4,-1.6],[-6,4,-3.4]]],
 ['~HT','liquide',[[-7,7,-3.4],[-7,8.1,-3.4],[-3.7,8.1,-3.4],[-3.7,5.5,-3.4]]],
 ['~Vap','vapeur',[[-3.7,5.1,-3.4],[-.3,5.1,-3.4],[-.3,5.1,-4.2],[-.3,1.5,-4.2]]],
 ['CONDENSAT','eau',[[1.7,1.5,-4.2],[3,1.5,-4.2],[3,1.5,-6.2]]],
 ['~L','liquide',[[-3.7,.85,-3.4],[-3.7,.85,-.3]]],
 ['A-07','liquide',[[-3.1,1.4,-.3],[-3.1,4.5,-.3],[-3.1,4.5,2.3],[-1.7,4.5,2.3]]],
 ['16','suspension',[[-1.7,.65,2.3],[-1.7,.65,4.6],[1.8,.65,4.6],[1.8,1.4,4.6],[1.8,1.4,2.5]]],
 ['26','gâteau',[[1.8,1.5,2.5],[1.8,1.5,-1.8],[1.8,3.6,-1.8],[4,3.6,-1.8]]],
 ['24','liquide',[[1.8,.86,2.5],[3.4,.86,2.5],[3.4,.86,5],[5.5,.86,5]]],
 ['EAU-LAVAGE','eau',[[4,2.7,-6.2],[4,2.7,-1.8]]],
 ['27','suspension',[[4,1.1,-1.8],[4,1.1,2],[5.5,1.1,2]]],
 ['31','liquide',[[5.5,.56,2],[5.5,.56,5]]],
 ['35','liquide',[[5.5,1.5,5],[5.5,1.5,6.25]]],
 ['30','gâteau',[[6.7,1.4,2],[7.6,1.4,2],[7.6,2.95,2]]],
 ['30','gâteau',[[7.6,2.95,2],[7.6,2.95,-3.4]]],
 ['30','gâteau',[[7.6,2.95,2],[7.6,2.95,3.4]]],
 ...[-3.4,0,3.4].flatMap(z=>[
   ['30','gâteau',[[7.6,2.95,z],[9,2.95,z],[9,2.3,z]]],
   ['29','solide',[[11.5,1.5,z],[13,1.5,z]]],
   ['32','vapeur',[[11,2.4,z],[11,3.2,z],[12,3.2,z],[12,3.2,z-1.1]]]
 ])
];
function pipes(streams){
  const group=new T.Group(),{put,rod,ring}=parts(group);
  const steel=new T.MeshStandardMaterial({color:0x98aabc,metalness:.8});
  const dots=new T.InstancedMesh(new T.SphereGeometry(.147,8,6),new T.MeshBasicMaterial({color:0xffffff}),routes.length);
  const paths=routes.map(([key,phase,coords])=>{
    const color=colors[phase]??0x138fff;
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
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.14;
  const canvas=renderer.domElement;
  root.append(canvas);
  const pmrem=new T.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;
  pmrem.dispose();
  scene.add(new T.HemisphereLight(0xe7f5ff,0x335071,1.3));
  const sun=new T.DirectionalLight(0xfff5e4,2.1);
  sun.position.set(-10,19,10);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.5,far:60});
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.normalBias=.023;
  const rim=new T.DirectionalLight(0x95dfff,2);
  rim.position.set(6,5,-9);scene.add(rim);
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
  for(const z of [-5.96,5.96]){
    const marking=new T.MeshStandardMaterial({color:0xefac5b});
    for(let x=-12.4;x<12.5;x+=.68)box(x,.008,z,.42,.02,.065,marking);
  }
  scene.add(batch(base));
  base.children.forEach(m=>m.receiveShadow=true);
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
    obj.children.forEach(m=>{m.castShadow=true;m.receiveShadow=true});
    obj.position.set(x,0,z);obj.name=id;
    objects.push(obj);scene.add(obj);
    const shade=new T.Mesh(new T.PlaneGeometry(5.7,5.7),shadow);
    shade.rotation.x=-Math.PI/2; shade.position.set(x,.03,z);scene.add(shade);
    const tag=document.createElement('button');
    tag.className='tag';tag.textContent=id;tag.title=name;tag.dataset.key=id;tag.onclick=()=>select(id);
    if(!id.endsWith('b')&&!id.endsWith('c'))root.append(tag);
    labels.push({tag,anchor:V(x,new T.Box3().setFromObject(obj).max.y+.21,z)});
  }
  renderer.shadowMap.needsUpdate=true;
  let dirty=true, visible=true;
  function select(id){
    showDetail(id.startsWith('DRY')?'DRY-2':id);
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
    if(!w||!h)return;
    const span=Math.max(18.5,31/ratio);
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
  $('reset').onclick=()=>view(11,26,45,1);
  $('iso').onclick=()=>view(33,33,33,.76);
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
  $('capture').onclick=()=>{
    const w=3840,h=2160;
    const gl=renderer.getContext();
    const tell=text=>{const n=$('notice');n.hidden=false;n.textContent=text;setTimeout(()=>n.hidden=true,4800)};
    if(gl.isContextLost()||gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)<w)return tell('Export 4K indisponible sur cette carte graphique.');
    const ratio=renderer.getPixelRatio();
    try{
      const exportCamera=camera.clone();
      const half=Math.max(camera.top,camera.right*h/w);
      Object.assign(exportCamera,{top:half,bottom:-half,left:-half*w/h,right:half*w/h});
      exportCamera.updateProjectionMatrix();
      renderer.setPixelRatio(1);renderer.setSize(w,h,false);
      if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)throw Error();
      scene.background=new T.Color(0x112236);
      renderer.render(scene,exportCamera);
      if(gl.isContextLost())throw Error();
      canvas.toBlob(blob=>{
        if(!blob)return tell('Export 4K impossible.');
        const a=document.createElement('a');
        a.href=URL.createObjectURL(blob);a.download='CuCrystal-3840x2160.png';a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),4000);
      });
    }catch{tell('La mémoire graphique ne permet pas le rendu 4K.')}
    finally{scene.background=null;renderer.setPixelRatio(ratio);resize()}
  };
  new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(root);
  let last=0;
  renderer.setAnimationLoop(t=>{
    if(!visible||(!dirty&&(!pipe.dots.visible||t-last<32)))return;
    if(pipe.dots.visible)pipe.update(t*.0016);
    renderer.render(scene,camera);
    const occupied=[];
    if(dirty) for(const {tag,anchor} of labels){
      if(!tag.isConnected)continue;
      const pos=anchor.clone().project(camera);
      // Écarter les repères proches sans déplacer les équipements.
      let x=(pos.x+1)*root.clientWidth/2, y=(1-pos.y)*root.clientHeight/2;
      const w=root.clientWidth<1170?68:145;
      if(y>=0 && y<30)y=30;
      while(occupied.some(([a,b])=>Math.abs(a-x)<w && Math.abs(b-y)<22))y+=22;
      occupied.push([x,y]);
      tag.style.left=x+'px';tag.style.top=y+'px';
    }
    dirty=false;last=t;
  });
  select.update=data=>{
    labels.forEach(({tag})=>{
      const id=tag.dataset.key.startsWith('DRY')?'DRY-2':tag.dataset.key;
      const flow=Object.values(data.streams).find(s=>s.src===id);
      tag.title=units[id][0]+' · '+flow.mass.toLocaleString('fr-FR')+' kg/h';
      tag.textContent=id+(root.clientWidth>=1170?' · '+units[id][0]:id==='DRY-2'?' ×3':'');
    });
    routes.forEach(([key],i)=>pathsActive[i]=data.streams[key].mass>0);
    dirty=true;
  };
  const pathsActive=pipe.active;
  return select;
}
