
(async()=>{const c=document.getElementById('pizza3d');if(!c)return;const fb=document.getElementById('pizza-fallback');
try{
 const THREE=await import('https://unpkg.com/three@0.160.0/build/three.module.js');
 const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(42,1,.1,100);cam.position.set(0,2.2,7);
 const ren=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.5:2));
 const resize=()=>{const w=c.clientWidth,h=c.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};resize();addEventListener('resize',resize);
 scene.add(new THREE.AmbientLight(0xffffff,.75));const l=new THREE.PointLight(0xffb020,60);l.position.set(4,5,4);scene.add(l);const l2=new THREE.PointLight(0xe63946,25);l2.position.set(-5,-2,3);scene.add(l2);
 const g=new THREE.Group();scene.add(g);g.rotation.x=.55;
 const mat=(color,rough=.55)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:.05});
 const crust=new THREE.Mesh(new THREE.CylinderGeometry(2.25,2.25,.34,64),mat(0xd98a3d,.8));g.add(crust);
 const cheese=new THREE.Mesh(new THREE.CylinderGeometry(2.02,2.02,.16,64),mat(0xffb020,.35));cheese.position.y=.22;g.add(cheese);
 // cheese drips around edge
 for(let i=0;i<18;i++){const a=i/18*Math.PI*2;const d=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.35+((i*37)%10)/22,4,10),mat(0xffc93f,.3));d.position.set(Math.cos(a)*2.03,-.05,Math.sin(a)*2.03);g.add(d)}
 const pep=[[0,0],[1.1,.6],[-1,.7],[.7,-1.1],[-.9,-.9],[1.35,-.25],[-1.35,.05],[.15,1.25]];
 pep.forEach(p=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.1,32),mat(0xb91f2e,.45));m.position.set(p[0],.36,p[1]);g.add(m);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.31,.045,10,32),mat(0x7f1220,.5));rim.rotation.x=Math.PI/2;rim.position.copy(m.position);rim.position.y+=.05;g.add(rim)});
 for(let i=0;i<26;i++){const a=Math.random()*6.28,r=Math.random()*1.75;const b=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),mat(i%2?0x2f9e44:0xffd23f,.4));b.scale.y=.35;b.position.set(Math.cos(a)*r,.36,Math.sin(a)*r);g.add(b)}
 // floating ingredients + rings
 const floats=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(.16,.055,10,24),mat([0xe63946,0x2f9e44,0xffd23f][i%3],.4));m.position.set((Math.random()-.5)*6,(Math.random()-.5)*4,(Math.random()-.5)*2-1);scene.add(m);floats.push(m)}
 const ring=new THREE.Mesh(new THREE.TorusGeometry(2.85,.025,8,100),new THREE.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:.55}));ring.rotation.x=1.15;scene.add(ring);
 const ring2=ring.clone();ring2.scale.setScalar(1.14);ring2.rotation.x=.75;scene.add(ring2);
 let mx=0,my=0,visible=true;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(c);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let t=0;
 (function anim(){requestAnimationFrame(anim);if(!visible)return;t+=reduced?0:.012;
  g.rotation.y=t;g.position.y=Math.sin(t*1.6)*.14;g.rotation.x=.55+my*.35;g.rotation.z=mx*.22;
  ring.rotation.z=t*.6;ring2.rotation.z=-t*.45;floats.forEach((m,i)=>{m.rotation.x=t+i;m.rotation.y=t*.7;m.position.y+=Math.sin(t*2+i)*.003});
  cam.position.x=mx*1.2;cam.lookAt(0,0,0);ren.render(scene,cam)})();
 if(fb)fb.style.display='none';
}catch(e){console.warn('3D fallback',e)}
})();
