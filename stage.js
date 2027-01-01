/* The 3D studio: one canvas that moves between the home card and the player. */
const Stage=(()=>{
 const T=THREE;let r=null;try{r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){}
 if(!r)return{ok:false,mount(){},draw(){return null},view(){},frame(){},body(){return null},focus(){},onTap(){},scan(){},turn(){},whole(){},zoomed:()=>false};
 r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.3;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const s=new T.Scene(),world=new T.Group(),key=Human.lights(s),h=Human.make(),tail=Coach.Tail(h),cam=new T.PerspectiveCamera(26,1,.1,40);world.add(h.mesh);s.add(world);s.add(key.target);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.7,right:1.7,top:1.9,bottom:-1.7,near:.5,far:9});key.shadow.bias=-.0006;key.shadow.normalBias=.02;key.shadow.radius=4;
 const gc=document.createElement('canvas');gc.width=gc.height=256;const x=gc.getContext('2d'),gr=x.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#fff');gr.addColorStop(.45,'#999');gr.addColorStop(1,'#000');x.fillStyle=gr;x.fillRect(0,0,256,256);
 const floor=new T.Mesh(new T.CircleGeometry(3.2,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:new T.Color('#3a3f52').convertSRGBToLinear(),roughness:.95,transparent:true,alphaMap:new T.CanvasTexture(gc)}));floor.receiveShadow=true;s.add(floor);
 let vb=null,id='',e=null,tap=null,start=null,gear=null,box=null,host=null,last=0,yaw=0,pitch=0,want=null,slow=0,dpr=Math.min(2,devicePixelRatio||1);
 const c=r.domElement;c.style.cssText='display:block;user-select:none;-webkit-user-select:none;width:100%;height:100%;touch-action:pan-y;cursor:grab';c.setAttribute('role','img');
 const size=()=>{if(!host)return;const w=host.clientWidth,q=host.clientHeight;if(!w||!q)return;r.setPixelRatio(dpr);r.setSize(w,q,false);cam.aspect=w/q;cam.updateProjectionMatrix()};
 const ro=new ResizeObserver(size);
 function use(n){if(id==n)return;id=n;e=X[n];Coach.prep(e);if(gear){world.remove(gear.g);gear.free()}gear=Gear.make(n,e);world.add(gear.g);gear.g.traverse(o=>{if(o.isMesh&&!o.castShadow)o.receiveShadow=true});floor.position.y=gear.floor-.002;h.u.uMap.value=e.map?1:0;h.u.uYo.value=e.yo?1:0;h.u.uEye.value=e.yo=='breath'||n=='shav'?1:0;h.u.uBr.value.set(0,0);vb=null;Coach.heat(h,e);tail.reset();if(!e.map)cam.clearViewOffset();
  const b=new T.Box3();for(const p of e.walk?[{...e.base}]:e.k)for(const v of Object.values(Coach.pose(e,p,e.plant).p))b.expandByPoint(v);b.expandByScalar(.09);b.min.y=Math.min(b.min.y,0);box=b;yaw=(e.cam!=null?e.cam:28)*Math.PI/180;pitch=.13;want=null;world.scale.z=1}
 /* yoga: the camera glides with the pose, so she always fills the picture */
 const UPB=/Head|Spine1|Spine2|Arm|Hand$/;function frameY(P,k){const b=new T.Box3();for(const n in P.p)if(!/Tail/.test(n)&&(!e.close||UPB.test(n)))b.expandByPoint(P.p[n]);b.expandByScalar(.10);b.max.y+=.07;if(e.close)b.min.y+=.05;else b.min.y=Math.min(b.min.y,0);if(!vb)vb=b;else{vb.min.lerp(b.min,k);vb.max.lerp(b.max,k)}box=vb}
 /* drag to turn her */
 let d=null;c.addEventListener('pointerdown',v=>{d=start=[v.clientX,v.clientY];c.setPointerCapture(v.pointerId)});c.addEventListener('pointermove',v=>{if(!d)return;want=null;yaw-=(v.clientX-d[0])*.009;if(v.pointerType=='mouse')pitch=Math.max(-.05,Math.min(.9,pitch+(v.clientY-d[1])*.005));d=[v.clientX,v.clientY]});for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>d=null);
/* ---------- Muscle map: its own smooth camera, glow and tap */
 const B={yaw:1.1,pit:.06,x:0,y:.82,z:0,d:4.3,ox:0,oy:0},G={...B},glow=Anatomy.parts.map(()=>0),anch={},still=matchMedia('(prefers-reduced-motion:reduce)').matches;const FULL=1.80;let was='',all=false,close=false,pan=0,sel=[],dim=0,scan=-1,idle=0,spin=0,zoom=1,tg=null,pts=new Map(),pd=0;
 const vert=k=>{if(anch[k]!=null)return anch[k];const p=h.geo.attributes.position,ar=h.geo.attributes.arm,pt=h.geo.attributes.part,A=/^(bi|ti|br|fo)/.test(k),D=/^d/.test(k);let b=9,n=0;const S=Anatomy.S.filter(q=>q.k==k);for(let i=0;i<p.count;i++){if(pt.getX(i)>.5||p.getX(i)>0||!D&&(ar.getX(i)>.6)!=A)continue;for(const q of S){const d=Anatomy.dist(q,-p.getX(i),p.getY(i),p.getZ(i));if(d<b){b=d;n=i}}}return anch[k]=n};
 const at=k=>{const i=vert(k);return h.mesh.boneTransform(i,new T.Vector3().fromBufferAttribute(h.geo.attributes.position,i))};
 c.addEventListener('pointerdown',v=>{pts.set(v.pointerId,[v.clientX,v.clientY]);idle=0;spin=0;pd=0});
 c.addEventListener('pointermove',v=>{if(!e||!e.map||!pts.has(v.pointerId))return;const o=pts.get(v.pointerId);pts.set(v.pointerId,[v.clientX,v.clientY]);if(pts.size>1){const[a,b]=[...pts.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.max(.4,Math.min(1,zoom*pd/q));pd=q;return}const dx=v.clientX-o[0];G.yaw-=dx*.0095;spin=-dx*.0095;/* zoomed in, an up or down drag moves along her body; otherwise it tilts */
  if(zoom<.97)pan+=(v.clientY-o[1])*2*B.d*Math.tan(13*Math.PI/180)/host.clientHeight;else G.pit=Math.max(-.35,Math.min(.7,G.pit+(v.clientY-o[1])*.004))});
 for(const n of['pointerup','pointercancel'])c.addEventListener(n,v=>{pts.delete(v.pointerId);pd=0;if(e&&e.map&&!still)G.yaw+=spin*7;spin=0});
 c.addEventListener('wheel',v=>{if(!e||!e.map)return;v.preventDefault();zoom=Math.max(.4,Math.min(1,zoom*Math.exp(v.deltaY*.0012)))},{passive:false});
 /* a tap, not a drag: find the muscle under the finger, forgiving near misses */
 c.addEventListener('click',v=>{if(!e||!e.map||!tap||start&&Math.hypot(v.clientX-start[0],v.clientY-start[1])>9)return;const b=c.getBoundingClientRect(),q=new T.Raycaster();cam.updateMatrixWorld();let o=null;for(const[dx,dy]of[[0,0],[10,0],[-10,0],[0,10],[0,-10],[16,16],[-16,16],[16,-16],[-16,-16]]){q.setFromCamera(new T.Vector2((v.clientX+dx-b.left)/b.width*2-1,1-(v.clientY+dy-b.top)/b.height*2),cam);if(o=q.intersectObject(h.mesh)[0])break}
  if(!o)return tap('');const p=h.geo.attributes.position,i=o.face.a;if(p.getY(i)>1.40)return;tap(Anatomy.near(p.getX(i),p.getY(i),p.getZ(i),h.geo.attributes.arm.getX(i)>.6)[0])});
 function focus(k,a,dist){sel=k||[];zoom=1;pan=0;all=false;idle=0;if(sel.length){const w=a*Math.PI/180;G.yaw=B.yaw+(((w-B.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI);G.pit=.06;tg=dist}else{tg=null;G.pit=.06}}
 function body(now,o){use('body');const dt=Math.min(.05,(now-last)/1000||.016);last=now;const t=now/1000,P=Coach.pose(e,Coach.at(e,still?0:now%3600).p,e.plant);tail.step(P,dt);Coach.apply(h,P);h.mesh.updateMatrixWorld();
  idle+=dt;if(!sel.length&&idle>3&&!pts.size&&!still)G.yaw+=dt*.28;
  /* fit her into the free space o = {l,t,r,b} (pixels covered on each side), whatever the screen size */
  const W=host.clientWidth,Hh=host.clientHeight,aw=Math.max(80,W-o.l-o.r),ah=Math.max(80,Hh-o.t-o.b),tn=Math.tan(13*Math.PI/180),near=close=sel.length>0&&!o.whole&&!all,U=near?tg:FULL,ppu=Math.min(ah/U,aw/(near?U*.86:1.16))/zoom,vis=ah/ppu;
  G.d=Hh/(2*tn*ppu);G.ox=W/2-(o.l+aw/2);G.oy=Hh/2-(o.t+ah/2);G.x=G.z=0;let cy=.80,m=null;
  if(sel.length){m=new T.Vector3();sel.forEach(k=>m.add(at(k)));m.multiplyScalar(1/sel.length)}
  if(near){G.x=m.x*.8;G.z=m.z*.8;cy=m.y}else if(zoom<1){const k=(1-zoom)/.6;if(m){G.x=m.x*k*.8;G.z=m.z*k*.8;cy=.80+(m.y-.80)*k}else cy=1.70-vis/2}
  const lo=Math.min(.80,-.06+vis/2),hi=Math.max(.80,1.70-vis/2);pan=Math.max(lo-cy,Math.min(hi-cy,pan));G.y=near?cy+pan:Math.max(lo,Math.min(hi,cy+pan));
  const key2=W+'x'+Hh;if(key2!=was){was=key2;Object.assign(B,G)}
  const a=still?1:1-Math.exp(-dt*4.2);for(const k in B)B[k]+=(G[k]-B[k])*a;
  const a2=still?1:1-Math.exp(-dt*7);glow.forEach((q,i)=>glow[i]+=((sel.includes(Anatomy.parts[i])?1:0)-q)*a2);dim+=((sel.length?1:0)-dim)*a2;h.u.uG.value=glow;h.u.uDim.value=dim;h.u.uTime.value=still?0:t;h.u.uHot.value=0;if(scan>-1){scan+=dt*1.25;if(scan>2.1)scan=-1}h.u.uScan.value=scan;
  const w=host.clientWidth,q=host.clientHeight;cam.setViewOffset(w,q,B.ox,B.oy,w,q);cam.position.set(B.x+Math.sin(B.yaw)*Math.cos(B.pit)*B.d,B.y+Math.sin(B.pit)*B.d,B.z+Math.cos(B.yaw)*Math.cos(B.pit)*B.d);cam.lookAt(B.x,B.y,B.z);cam.updateMatrixWorld();
  /* key light follows the camera, so the side you look at is always lit */
  key.target.position.set(0,.8,0);key.position.set(Math.sin(B.yaw+.55)*3.4,3.7,Math.cos(B.yaw+.55)*3.4);key.target.updateMatrixWorld();r.render(s,cam);const took=performance.now()-now;slow=slow*.95+took*.05;if(slow>30&&dpr>1){dpr=Math.max(1,dpr-.5);slow=0;size()}
  if(!sel.length)return null;const u=at(sel[0]).project(cam);return{x:(u.x+1)/2*w,y:(1-u.y)/2*q,yaw:B.yaw}}
 return{ok:true,canvas:c,mount(n){if(host==n)return;if(host)ro.unobserve(host);host=n;c.style.touchAction=n.id=='bstage'?'none':'pan-y';n.prepend(c);ro.observe(n);size()},
  body,focus,onTap(f){tap=f},scan(){if(!still)scan=-.05},whole(){zoom=1;pan=0;all=true;G.pit=.06},zoomed:()=>zoom<.97||close,
  turn(a){const w=a*Math.PI/180;idle=0;G.yaw=B.yaw+(((w-B.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)},
  view(a){want=a*Math.PI/180},side(m){world.scale.z=m?-1:1},
  draw(n,ms,o={}){use(n);const a=Coach.at(e,ms),P=Coach.pose(e,a.p,e.plant),now=performance.now(),dt=Math.min(.05,(now-last)/1000||.016);last=now;tail.step(P,o.still?.016:dt);Coach.apply(h,P);gear.update(P,ms,a.p);if(e.yo){const w=e.yo=='pose'&&!still?Math.sin(now/1000*Math.PI*2/5.2):0;h.u.uBr.value.set((a.p.br||0)+w*.45,(a.p.ch||0)+w*.35);frameY(P,o.still?1:1-Math.exp(-dt*2.4))}h.u.uHot.value=.45+.55*(a.prev[4]*(1-a.z)+a.q[4]*a.z);
   if(want!=null){let g=((want-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=g*Math.min(1,dt*7);if(Math.abs(g)<.002)want=null}
   const ct=box.getCenter(new T.Vector3()),hh=(box.max.y-box.min.y)/2,wx=(box.max.x-box.min.x)/2,wz=(box.max.z-box.min.z)/2,hw=Math.abs(Math.cos(yaw))*wx+Math.abs(Math.sin(yaw))*wz,dp=Math.abs(Math.sin(yaw))*wx+Math.abs(Math.cos(yaw))*wz,t=Math.tan(13*Math.PI/180);
   const dist=Math.max((hh+.10)/t,(hw+.08)/(t*cam.aspect),e.yo?e.close?1.5:2.3:3.2)*(o.pad||1)+dp*.6;if(world.scale.z<0)ct.z*=-1;ct.y+=(o.lift||0)*dist;
   cam.position.set(ct.x+Math.sin(yaw)*Math.cos(pitch)*dist,ct.y+Math.sin(pitch)*dist,ct.z+Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(ct);key.target.position.set(ct.x,.6,0);key.position.set(ct.x+1.4,4.2,2.6);key.target.updateMatrixWorld();r.render(s,cam);
   const took=performance.now()-now;slow=slow*.95+took*.05;if(slow>30&&dpr>1){dpr=Math.max(1,dpr-.5);slow=0;size()}return a.q}}
})();
