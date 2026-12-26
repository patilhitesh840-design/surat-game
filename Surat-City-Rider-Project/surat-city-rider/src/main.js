import './style.css';
import * as THREE from 'three';

const app = document.querySelector('#app');
const menu = document.querySelector('#menu');
const hud = document.querySelector('#hud');
const toast = document.querySelector('#toast');
const speedEl = document.querySelector('#speed');
const distanceEl = document.querySelector('#distance');
const streetEl = document.querySelector('#street');

let selectedVehicle = 'bike';
let running = false;
let speed = 0;
let distance = 0;
let steering = 0;
let heading = 0;
let throttle = 0;
let brake = 0;
let hornUntil = 0;
let mapView = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cc5df);
scene.fog = new THREE.Fog(0x9cc5df, 90, 330);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .1, 700);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe8f5ff, 0x65714f, 2.0));
const sun = new THREE.DirectionalLight(0xffefcf, 2.1);
sun.position.set(-50, 90, 35); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

const mat = (color, roughness=.85) => new THREE.MeshStandardMaterial({color, roughness});
const materials = {
  road: mat(0x343a42), sidewalk: mat(0xb8b3a5), grass: mat(0x728c5c),
  white: mat(0xf0eee7), yellow: mat(0xf4c84a), glass: new THREE.MeshStandardMaterial({color:0x83b9ce, roughness:.25, metalness:.1}),
  building: [0xd8c9ad,0xc6d1d3,0xe2ded1,0xb8c4bd,0xd7bda7].map(c=>mat(c)),
  dark: mat(0x202936), red: mat(0xc94b3e), blue: mat(0x2879a7), black: mat(0x15191e)
};
function box(parent, x,y,z, sx,sy,sz, material, cast=true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz), material);
  mesh.position.set(x,y,z); mesh.castShadow=cast; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function cylinder(parent,x,y,z,r,h,material,segments=16,rot=0){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),material);
  m.position.set(x,y,z);m.rotation.z=rot;m.castShadow=true;parent.add(m);return m;
}

// Large procedural Surat-inspired street grid.
const ground = new THREE.Mesh(new THREE.PlaneGeometry(650,650), materials.grass);
ground.rotation.x=-Math.PI/2; ground.position.y=-.16; ground.receiveShadow=true; scene.add(ground);
const road = box(scene,0,-.08,0,650,.12,18,materials.road,false);
const crossRoad = box(scene,0,-.075,0,18,.12,650,materials.road,false);
for(let i=-300;i<=300;i+=12){
  box(scene,i,.001,0,.16,.015,18,materials.yellow,false);
  box(scene,0,.002,i,18,.015,.16,materials.yellow,false);
}
for(const side of [-1,1]){
  box(scene,side*11,-.015,0,3,.12,650,materials.sidewalk,false);
  box(scene,0,-.015,side*11,650,.12,3,materials.sidewalk,false);
}
// Blocks of varied Indian commercial/residential buildings.
for(let gx=-5;gx<=5;gx++) for(let gz=-5;gz<=5;gz++){
  if(gx===0 || gz===0) continue;
  const x=gx*42+(Math.random()-.5)*7, z=gz*42+(Math.random()-.5)*7;
  const w=18+Math.random()*12, d=18+Math.random()*12, h=10+Math.random()*32;
  const b=box(scene,x,h/2,z,w,h,d,materials.building[Math.floor(Math.random()*materials.building.length)]);
  // windows on street-facing side
  for(let yy=3;yy<h-1;yy+=4) for(let xx=-w/2+2;xx<w/2-1;xx+=4){
    box(scene,x+xx,yy,z+d/2+.04,1.6,1.8,.08,materials.glass,false);
  }
  box(scene,x,h+.5,z,w+.5,.7,d+.5,materials.dark,false);
  if(Math.random()>.55) box(scene,x,h+1.2,z, w*.7,.7,.6,materials.red,false);
}
// Landmarks around the central grid.
function landmark(name,x,z,color,height=24){
  const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
  box(group,0,height/2,0,22,height,16,mat(color));
  box(group,0,height+1,0,24,2,18,materials.dark);
  for(let y=4;y<height;y+=4) box(group,0,y,8.1,15,1.6,.2,materials.glass,false);
  const sign=box(group,0,height+3,0,12,1,.3,mat(0xff7445),false);
  addLabel(name, x, height+4, z);
}
function addLabel(text,x,y,z){
  const c=document.createElement('canvas');c.width=512;c.height=96;
  const ctx=c.getContext('2d');ctx.fillStyle='#091827';ctx.fillRect(0,0,512,96);
  ctx.fillStyle='#fff';ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.fillText(text,256,62);
  const tex=new THREE.CanvasTexture(c);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));
  sprite.position.set(x,y,z);sprite.scale.set(25,4.7,1);scene.add(sprite);
}
landmark('SURAT RAILWAY STATION',-55,0,0xd6c4a8,22);
landmark('RING ROAD',0,-58,0xc7d5d4,18);
landmark('VR MALL',58,0,0xc8b6a7,28);
landmark('GHOD DOD ROAD',0,58,0xd9d0bd,20);
landmark('DUMAS ROAD',105,58,0xd2c2aa,16);

// Street lamps and roadside trees.
for(let i=-280;i<=280;i+=28) for(const s of [-1,1]){
  const x=s*13,z=i;
  cylinder(scene,x,3,z,.12,6,materials.dark);
  box(scene,x,6.1,z,.8,.18,.5,materials.yellow,false);
  const tx=i,tz=s*15;
  cylinder(scene,tx,1.3,tz,.22,2.6,mat(0x76563b));
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.8,8,7),mat(0x3e7947));crown.position.set(tx,3.5,tz);crown.castShadow=true;scene.add(crown);
}

function makeVehicle(type){
  const g=new THREE.Group();
  const isBus=type==='bus';
  if(isBus){
    box(g,0,1.65,0,2.7,2.7,6.4,materials.blue);
    box(g,0,2.05,3.23,2.5,1.1,.08,materials.glass);
    box(g,0,2.1,-3.23,2.5,1.0,.08,materials.glass);
    for(const z of [-2,-.7,.7,2]) for(const s of [-1,1]) box(g,s*1.36,2,z, .08,1.05,1.0,materials.glass);
    box(g,0,.38,0,2.8,.35,6.5,materials.dark);
    box(g,0,2.9,-.2,2.72,.15,6.2,materials.white);
    for(const z of [-2.1,2.1]) for(const s of [-1,1]) wheel(g,s*1.43,.55,z,.48);
  }else{
    // Scooter-style motorcycle with tank, seat, fork, wheels and rider.
    wheel(g,0,.52,1.05,.48); wheel(g,0,.52,-1.05,.48);
    box(g,0,1.0,0,.48,.65,.9,materials.red);
    box(g,0,1.32,-.45,.75,.22,.9,materials.dark);
    box(g,0,1.65,-.35,.38,.75,.38,materials.blue);
    cylinder(g,0,1.55,.95,.07,.9,materials.dark,12,.18);
    box(g,0,2.0,-.45,.45,.55,.42,mat(0x252d38));
    const helmet=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),mat(0xffb44c));helmet.position.set(0,2.35,-.45);g.add(helmet);
    box(g,0,.75,0,.12,.12,1.3,materials.dark);
  }
  g.position.set(0,0,0);scene.add(g);return g;
}
function wheel(g,x,y,z,r){
  const w=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.22,16),materials.black);
  w.rotation.z=Math.PI/2;w.position.set(x,y,z);w.castShadow=true;g.add(w);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(r*.28,r*.28,.24,12),materials.yellow);
  hub.rotation.z=Math.PI/2;hub.position.copy(w.position);g.add(hub);
}
let vehicle=makeVehicle('bike');
function setVehicle(type){
  selectedVehicle=type;scene.remove(vehicle);vehicle=makeVehicle(type);
  vehicle.position.set(0,0,0);speed=0;
}
document.querySelectorAll('.vehicle').forEach(btn=>btn.addEventListener('click',()=>{
  selectedVehicle=btn.dataset.vehicle;
  document.querySelectorAll('.vehicle').forEach(b=>b.classList.toggle('selected',b===btn));
}));

function startGame(){
  setVehicle(selectedVehicle);running=true;menu.classList.add('hidden');hud.classList.remove('hidden');
  distance=0;speed=0;heading=0;vehicle.position.set(0,0,0);
  showToast(`${selectedVehicle==='bike'?'BIKE':'CITY BUS'} SELECTED — EXPLORE SURAT`);
}
function exitGame(){running=false;hud.classList.add('hidden');menu.classList.remove('hidden');}
document.querySelector('#start').addEventListener('click',startGame);
document.querySelector('#exit').addEventListener('click',exitGame);
document.querySelector('#mapBtn').addEventListener('click',()=>{mapView=!mapView;showToast(mapView?'MAP CAMERA':'CHASE CAMERA');});

function showToast(msg){toast.textContent=msg;toast.classList.remove('hidden');clearTimeout(showToast.t);showToast.t=setTimeout(()=>toast.classList.add('hidden'),1900);}

const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key==='Escape'&&running)exitGame();if(e.code==='Space')hornUntil=performance.now()+350;});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const controls={left:false,right:false,accelerate:false,brake:false};
document.querySelectorAll('[data-control]').forEach(btn=>{
  const key=btn.dataset.control;
  const down=e=>{e.preventDefault();if(key==='horn'){hornUntil=performance.now()+350;showToast('HONK!');return;}controls[key]=true;};
  const up=e=>{e.preventDefault();if(key in controls)controls[key]=false;};
  btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointerleave',up);btn.addEventListener('pointercancel',up);
});
function active(name){return controls[name] || keys[name] || (name==='accelerate'&&(keys.w||keys.arrowup)) || (name==='brake'&&(keys.s||keys.arrowdown)) || (name==='left'&&(keys.a||keys.arrowleft)) || (name==='right'&&(keys.d||keys.arrowright));}

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  if(running){
    const isBus=selectedVehicle==='bus';
    const maxSpeed=isBus?72:125, accel=isBus?24:42, turnRate=isBus?1.05:1.65;
    if(active('accelerate')) speed=Math.min(maxSpeed,speed+accel*dt);
    else speed=Math.max(0,speed-(isBus?7:10)*dt);
    if(active('brake')) speed=Math.max(0,speed-(isBus?58:75)*dt);
    const steer=(active('left')?1:0)-(active('right')?1:0);
    heading += steer*turnRate*dt*(.25+speed/maxSpeed);
    const velocity=speed/3.6;
    vehicle.position.x += Math.sin(heading)*velocity*dt;
    vehicle.position.z += Math.cos(heading)*velocity*dt;
    vehicle.rotation.y=heading;
    distance+=velocity*dt/1000;
    speedEl.textContent=String(Math.round(speed)).padStart(3,'0');
    distanceEl.textContent=distance.toFixed(2)+' KM';
    // soft boundary keeps the player in the playable city zone
    vehicle.position.x=THREE.MathUtils.clamp(vehicle.position.x,-310,310);
    vehicle.position.z=THREE.MathUtils.clamp(vehicle.position.z,-310,310);
    const streetNames=['RING ROAD','GHOD DOD ROAD','DUMAS ROAD','CITY STREETS','ADAJAN ROAD'];
    streetEl.textContent=streetNames[Math.floor((Math.abs(vehicle.position.x)+Math.abs(vehicle.position.z))/55)%streetNames.length];
  }
  const target=vehicle.position;
  if(mapView){
    camera.position.set(target.x,100,target.z+.01);camera.lookAt(target.x,0,target.z);
  }else{
    const back=new THREE.Vector3(-Math.sin(heading)*10, selectedVehicle==='bus'?6:4.5, -Math.cos(heading)*10);
    camera.position.lerp(new THREE.Vector3(target.x+back.x,target.y+back.y,target.z+back.z),.09);
    camera.lookAt(target.x,target.y+1.2,target.z+Math.cos(heading)*5);
  }
  renderer.render(scene,camera);
}
animate();

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
});
