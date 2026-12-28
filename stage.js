/* The 3D studio: one canvas that moves between the home card and the player. */
const Stage=(()=>{
 const T=THREE;let r=null;try{r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){}
 if(!r)return{ok:false,mount(){},draw(){return null},view(){},frame(){},glow(){},onTap(){}};
 r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.3;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const s=new T.Scene(),world=new T.Group(),key=Human.lights(s),h=Human.make(),tail=Coach.Tail(h),cam=new T.PerspectiveCamera(26,1,.1,40);world.add(h.mesh);s.add(world);s.add(key.target);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.7,right:1.7,top:1.9,bottom:-1.7,near:.5,far:9});key.shadow.bias=-.0006;key.shadow.normalBias=.02;key.shadow.radius=4;
 const gc=document.createElement('canvas');gc.width=gc.height=256;const x=gc.getContext('2d'),gr=x.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#fff');gr.addColorStop(.45,'#999');gr.addColorStop(1,'#000');x.fillStyle=gr;x.fillRect(0,0,256,256);
 const floor=new T.Mesh(new T.CircleGeometry(3.2,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:new T.Color('#3a3f52').convertSRGBToLinear(),roughness:.95,transparent:true,alphaMap:new T.CanvasTexture(gc)}));floor.receiveShadow=true;s.add(floor);
 let id='',e=null,tap=null,start=null,mus='',gear=null,box=null,host=null,last=0,yaw=0,pitch=0,want=null,slow=0,dpr=Math.min(2,devicePixelRatio||1);
 const c=r.domElement;c.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';c.setAttribute('role','img');
 const size=()=>{if(!host)return;const w=host.clientWidth,q=host.clientHeight;if(!w||!q)return;r.setPixelRatio(dpr);r.setSize(w,q,false);cam.aspect=w/q;cam.updateProjectionMatrix()};
 const ro=new ResizeObserver(size);
 function use(n){if(id==n)return;id=n;e=X[n];Coach.prep(e);if(gear){world.remove(gear.g);gear.free()}gear=Gear.make(n,e);world.add(gear.g);gear.g.traverse(o=>{if(o.isMesh&&!o.castShadow)o.receiveShadow=true});floor.position.y=gear.floor-.002;h.u.uMap.value=e.map?1:0;if(e.map)Coach.glow(h,mus);else Coach.heat(h,e);tail.reset();
  const b=new T.Box3();for(const p of e.walk?[{...e.base}]:e.k)for(const v of Object.values(Coach.pose(e,p,e.plant).p))b.expandByPoint(v);b.expandByScalar(.09);b.min.y=Math.min(b.min.y,0);box=b;yaw=(e.cam!=null?e.cam:28)*Math.PI/180;pitch=.13;want=null;world.scale.z=1}
 /* drag to turn her */
 let d=null;c.addEventListener('pointerdown',v=>{d=start=[v.clientX,v.clientY];c.setPointerCapture(v.pointerId)});c.addEventListener('pointermove',v=>{if(!d)return;want=null;yaw-=(v.clientX-d[0])*.009;if(v.pointerType=='mouse')pitch=Math.max(-.05,Math.min(.9,pitch+(v.clientY-d[1])*.005));d=[v.clientX,v.clientY]});for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>d=null);
 /* a tap, not a drag: find the muscle under the finger */
 c.addEventListener('click',v=>{if(!e||!e.map||!tap||start&&Math.hypot(v.clientX-start[0],v.clientY-start[1])>9)return;const b=c.getBoundingClientRect(),q=new T.Raycaster();cam.updateMatrixWorld();let o=null;for(const[dx,dy]of[[0,0],[10,0],[-10,0],[0,10],[0,-10],[16,16],[-16,16],[16,-16],[-16,-16]]){q.setFromCamera(new T.Vector2((v.clientX+dx-b.left)/b.width*2-1,1-(v.clientY+dy-b.top)/b.height*2),cam);if(o=q.intersectObject(h.mesh)[0])break}if(!o)return;const p=h.geo.attributes.position,i=o.face.a;const k=Coach.pick(h,p.getX(i),p.getY(i),p.getZ(i),h.geo.attributes.arm.getX(i)>.6);if(k)tap(k)});
 return{ok:true,canvas:c,mount(n){if(host==n)return;if(host)ro.unobserve(host);host=n;n.prepend(c);ro.observe(n);size()},
  glow(k){mus=k;if(e&&e.map)Coach.glow(h,k)},onTap(f){tap=f},
  view(a){want=a*Math.PI/180},side(m){world.scale.z=m?-1:1},
  draw(n,ms,o={}){use(n);const a=Coach.at(e,ms),P=Coach.pose(e,a.p,e.plant),now=performance.now(),dt=Math.min(.05,(now-last)/1000||.016);last=now;tail.step(P,o.still?.016:dt);Coach.apply(h,P);gear.update(P,ms);h.u.uHot.value=.45+.55*(a.prev[4]*(1-a.z)+a.q[4]*a.z);
   if(want!=null){let g=((want-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=g*Math.min(1,dt*7);if(Math.abs(g)<.002)want=null}
   const ct=box.getCenter(new T.Vector3()),hh=(box.max.y-box.min.y)/2,wx=(box.max.x-box.min.x)/2,wz=(box.max.z-box.min.z)/2,hw=Math.abs(Math.cos(yaw))*wx+Math.abs(Math.sin(yaw))*wz,dp=Math.abs(Math.sin(yaw))*wx+Math.abs(Math.cos(yaw))*wz,t=Math.tan(13*Math.PI/180);
   const dist=Math.max((hh+.10)/t,(hw+.08)/(t*cam.aspect),3.2)*(o.pad||1)+dp*.6;if(world.scale.z<0)ct.z*=-1;ct.y+=(o.lift||0)*dist;
   cam.position.set(ct.x+Math.sin(yaw)*Math.cos(pitch)*dist,ct.y+Math.sin(pitch)*dist,ct.z+Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(ct);key.target.position.set(ct.x,.6,0);key.position.set(ct.x+1.4,4.2,2.6);key.target.updateMatrixWorld();r.render(s,cam);
   const took=performance.now()-now;slow=slow*.95+took*.05;if(slow>30&&dpr>1){dpr=Math.max(1,dpr-.5);slow=0;size()}return a.q}}
})();
