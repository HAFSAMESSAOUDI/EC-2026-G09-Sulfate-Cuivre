import * as T from 'three';
import {OrbitControls} from './vendor/three/OrbitControls.js';
import {RoomEnvironment} from './vendor/three/RoomEnvironment.js';

const stages=[
 ['Insaturation','S < 1','Le soluté reste dispersé. Un cristal déjà présent peut se dissoudre.'],
 ['Saturation','S = 1','Limite de solubilité locale. Le solide et la solution peuvent coexister.'],
 ['Sursaturation','S > 1','La cristallisation devient possible. Une phase métastable peut subsister.'],
 ['Nucléation','S > 1','Des germes apparaissent dans cette illustration. Aucun seuil de nucléation n’est prédit.'],
 ['Croissance','S > 1','Les facettes se développent par incorporation de soluté et d’eau. Taille et durée arbitraires.']
];
export function microscope(host){
  const root=host.querySelector('#micro'),bar=host.querySelector('.tabs'),desc=host.querySelector('#explanation');
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  root.append(renderer.domElement);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,100);
  camera.position.set(0,1,10);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.minDistance=4;controls.maxDistance=20;
  const gen=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
  const env=gen.fromScene(room,.04);scene.environment=env.texture;
  gen.dispose();room.dispose();
  const sun=new T.DirectionalLight(0xc1f8ff,4);sun.position.set(4,7,6);
  const kicker=new T.DirectionalLight(0x488cff,5);kicker.position.set(-4,1,-2);
  scene.add(sun,kicker,new T.AmbientLight(0x9dcaff,.6));
  const shape=new T.Shape();
  shape.moveTo(-.76,-.32);shape.lineTo(-.52,-.61);shape.lineTo(.36,-.63);
  shape.lineTo(.82,.18);shape.lineTo(.56,.55);shape.lineTo(-.35,.65);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:1.65,bevelThickness:.29,bevelSize:.16,bevelSegments:1});
  geo.center();geo.applyMatrix4(new T.Matrix4().makeShear(0,.09,.18,0,.25,0));geo.computeVertexNormals();
  const crystal=new T.MeshPhysicalMaterial({color:0x0866dd,roughness:.16,metalness:.09,clearcoat:1,
    transmission:.55,ior:1.53,thickness:1.3,flatShading:true});
  const edge=new T.EdgesGeometry(geo),stroke=new T.LineBasicMaterial({color:0x74e2ff,transparent:true,opacity:.58});
  const specimens=[[0,0,0,1.43],[-2.83,-1.1,-1,.89],[2.67,.6,-1,1.05],[-2,1.6,-2,.45],[2,-1.45,.2,.46]].map(([x,y,z,size],i)=>{
    const g=new T.Mesh(geo,crystal);g.add(new T.LineSegments(edge,stroke));g.rotation.set(.33+i,.25+i*.41,.65+i*.8);
    // Fines stries parallèles sur les facettes, à usage illustratif.
    const strata=new T.LineBasicMaterial({color:0x79e9ff,transparent:true,opacity:.14});
    const vertices=[];
    for(let j=0;j<16;j++){
      const h=-.72+j*.085;
      const a=new T.Vector3(-.50,-.76,h),b=new T.Vector3(.40,-.78,h);
      for(const point of [a,b])vertices.push(point.applyMatrix4(new T.Matrix4().makeShear(0,.09,.18,0,.25,0)));
    }
    g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(vertices),strata));
    g.position.set(x,y,z);g.userData.size=size;scene.add(g);return g;
  });
  const points=new T.InstancedMesh(new T.SphereGeometry(.032,6,5),new T.MeshBasicMaterial({color:0x71cdff}),680);
  scene.add(points);
  const matrix=new T.Matrix4(),seeds=Array.from({length:680},()=>[Math.random()*14-7,Math.random()*8-4,Math.random()*8-5]);
  let stage=4,start=0,last=0;
  function set(i){
    stage=i;start=performance.now();
    desc.textContent=stages[i][1]+' · '+stages[i][2];
    [...bar.children].forEach((b,j)=>b.classList.toggle('active',i===j));
    points.count=[160,350,680,530,265][i];
  }
  stages.forEach(([title],i)=>{const b=document.createElement('button');b.textContent=title;b.onclick=()=>set(i);bar.append(b)});
  set(4);
  const resize=new ResizeObserver(()=>{camera.aspect=root.clientWidth/root.clientHeight;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight,false)});
  resize.observe(root);
  renderer.setAnimationLoop(t=>{
    if(t-last<40||!root.clientWidth)return;
    last=t;
    for(let j=0;j<points.count;j++){
      const [x,y,z]=seeds[j];
      points.setMatrixAt(j,matrix.makeTranslation(x+.12*Math.sin(j+t*.001),y+.16*Math.cos(t*.0007+j),z));
    }
    points.instanceMatrix.needsUpdate=true;
    for(const g of specimens){
      g.visible=stage>=3;g.rotation.y+=.003;
      g.scale.setScalar(g.userData.size*(stage===3?.1:.12+.88*Math.min(1,(t-start)/2200)));
    }
    renderer.render(scene,camera);
  });
  return ()=>{
    resize.disconnect();renderer.setAnimationLoop(null);controls.dispose();
    for(const item of [geo,crystal,edge,stroke,env,points,points.geometry,points.material])item.dispose();
    for(const g of specimens){g.children[1].geometry.dispose();g.children[1].material.dispose()}
    renderer.dispose();renderer.forceContextLoss();
  };
}
