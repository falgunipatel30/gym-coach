/* Turns the exercise data (side-view angles) into a full 3D pose on the real skeleton.
   World: +x is where a standing figure faces, y up, +z towards the camera's default side. Metres. */
const Coach=(()=>{
 const V=THREE.Vector3,Q=THREE.Quaternion,M4=THREE.Matrix4,v=(x,y,z)=>new V(x,y,z),D=Math.PI/180,hd=Human.heads,ix=Human.ix;
 const K=.00719,TW=108,FA=.00596; // 2D unit to metres for legs, 2D arm unit to metres
 const P2=(x,y)=>[(x-200)*K,(230-y)*K];
 const go=(p,a,l)=>[p[0]+Math.cos(a*D)*l,p[1]+Math.sin(a*D)*l],sub2=(a,b)=>[a[0]-b[0],a[1]-b[1]];
 const ik2=(a,b,l1,l2,s)=>{const d=Math.max(Math.abs(l1-l2)+1,Math.min(Math.hypot(b[0]-a[0],b[1]-a[1]),l1+l2-.1)),g=Math.atan2(b[1]-a[1],b[0]-a[0])/D,k=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))))/D;return[go(a,g+s*k,l1),go(a,g,d)]};
 const frame=(u,f)=>{const y=u.clone().normalize(),z=f.clone().addScaledVector(y,-f.dot(y)).normalize(),x=y.clone().cross(z);return new Q().setFromRotationMatrix(new M4().makeBasis(x,y,z))};
 const inv=q=>q.clone().invert(),rel=(a,b)=>v().subVectors(hd[ix[b]],hd[ix[a]]),Y=v(0,1,0),Z=v(0,0,1);
 const mid=hd[ix.LeftUpLeg].clone().add(hd[ix.RightUpLeg]).multiplyScalar(.5);
 /* rest frames */
 const R={};
 for(const s of['Left','Right']){
  const u=rel(s+'Arm',s+'ForeArm'),f=rel(s+'ForeArm',s+'Hand'),ax=u.clone().cross(f).normalize(),t=rel(s+'UpLeg',s+'Leg'),c=rel(s+'Leg',s+'Foot');
  const fi=rel(s+'Hand',s+'HandMiddle1').normalize(),a=rel(s+'Hand',s+'HandIndex1'),b=rel(s+'Hand',s+'HandPinky1'),n=a.cross(b).normalize().multiplyScalar(s=='Left'?-1:1);
  R[s]={u:u.length(),f:f.length(),t:t.length(),c:c.length(),qu:inv(frame(u,ax)),qf:inv(frame(f,ax)),qt:inv(frame(t,Z)),qc:inv(frame(c,Z)),fi,n:n.addScaledVector(fi,-n.dot(fi)).normalize(),qh:inv(frame(fi,n))};
  R[s].palm=rel(s+'Hand',s+'HandMiddle1').multiplyScalar(.82).addScaledVector(R[s].n,.030);R[s].grip=R[s].fi.clone().cross(R[s].n).normalize();
 }
 const ik3=(a,t,l1,l2,pole)=>{const d=v().subVectors(t,a),L=Math.min(d.length(),(l1+l2)*.9995)||.001,T=d.normalize(),c=(l1*l1+L*L-l2*l2)/(2*l1*L),x=Math.max(-1,Math.min(1,c)),p=pole.clone().addScaledVector(T,-pole.dot(T));if(p.lengthSq()<1e-6)p.set(0,0,1).addScaledVector(T,-T.z);p.normalize();
  const j=a.clone().addScaledVector(T,l1*x).addScaledVector(p,l1*Math.sqrt(1-x*x));return{j,e:a.clone().addScaledVector(T,L),p,T}};
 const S0=a=>v(Math.cos(a*D),-Math.sin(a*D),0),N0=(a,sd)=>v(-Math.sin(a*D)*sd,-Math.cos(a*D)*sd,0);// direction, and its front side
 const lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 /* 2D joints */
 function flat(e,p){let h=p.h,m,s;const sd=e.side;if(p.s){s=p.s;m=go(s,p.u,-42);h=go(m,p.t,-40)}else{m=go(h,p.t,40);s=go(m,p.u,42)}
  const o={h,s};for(const[n,x,y]of[['a','L','A'],['b','R','B']]){const T=p[x+'T'],l=p[x],j={};
   if(T){[j.k,j.f]=ik2(h,T,54,52,-1);j.a=T[2]}else{j.k=go(h,l[0],54);j.f=go(j.k,l[1],52);j.a=l[2]}
   const t=p[y+'T']||(p[y+'H']&&[s[0]+p[y+'H'][0],s[1]+p[y+'H'][1]])||(p[y+'P']&&[h[0]+p[y+'P'][0],h[1]+p[y+'P'][1]]);
   if(p[y+'E']!=null){j.e=go(s,p[y+'E'],38);j.w=j.e}else if(t)[j.e,j.w]=ik2(s,t,38,36,e.es||1);else{const a=p[y]||[90,86];j.e=go(s,a[0],38);j.w=go(j.e,a[1],36)}o[n]=j}
  return o}
 const sole=[v(0,-.016,-.035),v(0,-.016,.150)];
 function pose(e,p,plant){if(e.yo)return poseY(e,p);
  const sd=e.side,f2=flat(e,p),out={q:{},p:{}},q=out.q,P=out.p,near=sd>0?'Right':'Left',far=sd>0?'Left':'Right';
  const w=P2(...f2.h),root=v(w[0],w[1],p.hz||0);
  if(e.an=='s'){const s=P2(...f2.s);root.set(s[0],s[1]+(e.sy||0),0)}
  const set=(n,par)=>{P[n]=P[par].clone().add(rel(par,n).applyQuaternion(q[par]))};
  const yaw=(qq,up,a,side,b)=>{if(a)qq.premultiply(new Q().setFromAxisAngle(up,a*D));if(b)qq.premultiply(new Q().setFromAxisAngle(side,b*D));return qq};
  const solve=()=>{
   const up=S0(p.t),fr=N0(p.t,sd);q.Hips=yaw(frame(up,fr),up,p.yw||0,fr,p.pb||0);
   P.Hips=root.clone().add(v().subVectors(hd[ix.Hips],mid).applyQuaternion(q.Hips));
   let par='Hips';[['Spine',.3],['Spine1',.66],['Spine2',1]].forEach(([n,k])=>{const a=lerp(p.t,p.u,k),U=S0(a),F=N0(a,sd);q[n]=yaw(frame(U,F),U,(p.yw||0)+(p.tw||0)*k,F,(p.pb||0)+(p.sb||0)*k);set(n,par);par=n});
   [['Neck',.45],['Head',1]].forEach(([n,k])=>{const a=lerp(p.u,p.n,k),U=S0(a),F=N0(a,sd);q[n]=yaw(frame(U,F),U,((p.yw||0)+(p.tw||0)*(1-k*.75))*(e.look==null?1:e.look),F,(p.sb||0)*.8);set(n,par);par=n});
   for(const[s,j,x]of[[near,f2.a,'A'],[far,f2.b,'B']]){
    const z=s==near?1:-1,r=R[s],lat=v(s=='Left'?1:-1,0,0).applyQuaternion(q.Spine2),cu=v(0,1,0).applyQuaternion(q.Spine2),cf=Z.clone().applyQuaternion(q.Spine2);
    /* rough hand direction first, so the collarbone can lift for overhead reaches */
    const planted=plant&&plant[x],hv=sub2(j.w,f2.s),H=p[x+'H']||p[x],ao=p[x+'O'];
    q[s+'Shoulder']=q.Spine2.clone();P[s+'Shoulder']=P.Spine2.clone().add(rel('Spine2',s+'Shoulder').applyQuaternion(q.Spine2));
    const arm=()=>P[s+'Shoulder'].clone().add(rel(s+'Shoulder',s+'Arm').applyQuaternion(q[s+'Shoulder']));
    const target=S=>{
     if(planted)return[planted.clone(),null];
     if(ao!=null)return[S.clone().addScaledVector(e.wup?Y:cu,-Math.cos(ao*D)*.43).addScaledVector(lat,Math.sin(ao*D)*.43),cf.clone().multiplyScalar(-1).addScaledVector(cu,-.3)];
     if(p[x+'E']!=null){const h=P.Head.clone().add(v((s=='Left'?1:-1)*.092,.085,-.005).applyQuaternion(q.Head));return[h,S0(p[x+'E']).multiplyScalar(.55).addScaledVector(lat,1)]}
     if(p[x+'P']){const hp=P2(f2.h[0]+p[x+'P'][0],f2.h[1]+p[x+'P'][1]),h2=P2(...f2.h);return[v(root.x+hp[0]-h2[0],root.y+hp[1]-h2[1],root.z+z*(p.pz||e.pz||.165)),fr.clone().multiplyScalar(-1).addScaledVector(lat,.9)]}
     const T=S.clone().add(v(hv[0]*FA,-hv[1]*FA,0));T.z=p[x+'Z']!=null?root.z+z*p[x+'Z']:e.az!=null?root.z+z*e.az:S.z+z*.035;return[T,null]};
    let S=arm(),[T,pole]=target(S);
    const el=ss(-.1,.95,v().subVectors(T,S).normalize().dot(cu))*28+(p.sh||0);
    if(el>.1){q[s+'Shoulder'].premultiply(new Q().setFromAxisAngle(cf,(s=='Left'?1:-1)*el*D));S=arm();[T,pole]=target(S)}
    P[s+'Arm']=S;
    if(!pole){const m=[(f2.s[0]+j.w[0])/2,(f2.s[1]+j.w[1])/2],b=[j.e[0]-m[0],m[1]-j.e[1]],a2=Math.atan2(j.w[1]-f2.s[1],j.w[0]-f2.s[0])/D,back=N0(a2,sd);// elbows fold away from the front of a hanging arm
     pole=v(b[0]/12,b[1]/12,0);if(pole.length()<1){pole.addScaledVector(back,1-pole.length())}pole.normalize().addScaledVector(v(0,0,z),e.el!=null?e.el:.22)}
    const a=ik3(S,T,r.u,r.f,pole),ax=a.p.clone().cross(a.T).normalize(),U=v().subVectors(a.j,S),F=v().subVectors(a.e,a.j);
    q[s+'Arm']=frame(U,ax).multiply(r.qu);P[s+'ForeArm']=a.j;q[s+'ForeArm']=frame(F,ax).multiply(r.qf);P[s+'Hand']=a.e;
    const pr=(p.pr!=null?p.pr:e.pr||0)*(s=='Left'?1:-1),Fd=F.clone().normalize();
    q[s+'Hand']=q[s+'ForeArm'].clone();if(pr){q[s+'Hand'].premultiply(new Q().setFromAxisAngle(Fd,pr*D));q[s+'ForeArm'].premultiply(new Q().setFromAxisAngle(Fd,pr*D*.5))}
    const fl=e.flat;if(fl&&(planted||fl.all)){q[s+'Hand']=frame(v(...fl.f),v(...fl.n)).multiply(r.qh)}
    const g=fl?.05:e.grip!=null?e.grip:e.bells||e.hold?1.12:.32,fd=r.fi.clone().applyQuaternion(q[s+'Hand']),n=r.n.clone().applyQuaternion(q[s+'Hand']),ga=fd.clone().cross(n).normalize();
    for(const f of['Index','Middle','Ring','Pinky']){let pa=s+'Hand',c=0;for(let i=1;i<4;i++){const b=s+'Hand'+f+i;set(b,pa);c+=g*(i==1?.85:1)*(f=='Index'?.9:1);q[b]=q[s+'Hand'].clone().premultiply(new Q().setFromAxisAngle(ga,c));pa=b}}
    let pa=s+'Hand';for(let i=1;i<4;i++){const b=s+'HandThumb'+i;set(b,pa);q[b]=q[s+'Hand'].clone().premultiply(new Q().setFromAxisAngle(fd,(s=='Left'?-1:1)*-g*.35)).premultiply(new Q().setFromAxisAngle(ga,g*.22*i));pa=b}
   }
   for(const[s,j,x,y]of[[near,f2.a,'L','f'],[far,f2.b,'R','g']]){
    const z=s==near?1:-1,r=R[s];P[s+'UpLeg']=P.Hips.clone().add(rel('Hips',s+'UpLeg').applyQuaternion(q.Hips));
    const fv=sub2(j.f,f2.h),off=p[y+'z']!=null?p[y+'z']:e.fz!=null?e.fz:.105,T=v(root.x+fv[0]*K,root.y-fv[1]*K,root.z+z*off);
    if(p[x+'T']&&e.an){const t=P2(p[x+'T'][0],Math.min(p[x+'T'][1],218.6));T.set(t[0]+(e.fx||0),t[1],z*off)}
    const m=[(f2.h[0]+j.f[0])/2,(f2.h[1]+j.f[1])/2],b=v((j.k[0]-m[0])/10,(m[1]-j.k[1])/10,0),fn=N0(Math.atan2(j.f[1]-f2.h[1],j.f[0]-f2.h[0])/D,-sd);if(b.length()<1)b.addScaledVector(fn,1-b.length());
    const kz=p.kz!=null?p.kz:e.kz!=null?e.kz:.12;b.normalize().z+=z*kz;if(p.yw)b.applyAxisAngle(up,p.yw*D*.8);
    const a=ik3(P[s+'UpLeg'],T,r.t,r.c,b),U=v().subVectors(a.j,P[s+'UpLeg']),C=v().subVectors(a.e,a.j);
    q[s+'UpLeg']=frame(U,a.p).multiply(r.qt);P[s+'Leg']=a.j;q[s+'Leg']=frame(C,a.p).multiply(r.qc);P[s+'Foot']=a.e;
    const to=(p.to!=null?p.to:e.to!=null?e.to:8)*(s=='Left'?1:-1),fq=ang=>{const d=S0(ang),dn=N0(ang,sd);const f=frame(dn.multiplyScalar(-1),d);return f.multiply(new Q().setFromAxisAngle(Y,to*D))};
    q[s+'Foot']=fq(j.a);const lift=P2(0,j.f[1])[1]<.32,ta=sd>0?(j.a>8&&j.a<85&&lift?j.a*.2:j.a):(j.a>75&&j.a<135&&lift?j.a+52:j.a);
    P[s+'ToeBase']=P[s+'Foot'].clone().add(rel(s+'Foot',s+'ToeBase').applyQuaternion(q[s+'Foot']));q[s+'ToeBase']=fq(ta)}
  };
  solve();
  const pt=(b,o)=>P[b].clone().add(o.clone().applyQuaternion(q[b]));
  if(e.an=='s'){root.sub(v().addVectors(P.LeftArm,P.RightArm).multiplyScalar(.5).sub(root)).setZ(0);const s=P2(...f2.s);solve()}
  if(e.an=='f'&&plant){root.x+=plant.fx-P[near+'Foot'].x;solve()}
  if(e.an=='h'&&plant){const d=v().subVectors(plant.A,P[near+'Hand']);root.x+=d.x*0}
  const low=()=>{let m=9;for(const s of['Left','Right']){const F=hd[ix[s+'Foot']],To=hd[ix[s+'ToeBase']];m=Math.min(m,pt(s+'Foot',v(0,-.016-F.y,-.040)).y,pt(s+'Foot',v(0,-.016-F.y,To.z-F.z)).y,pt(s+'ToeBase',v(0,-.016-To.y,.048)).y,P[s+'Leg'].y-.052,P[s+'ForeArm'].y-.036,P[s+'Hand'].y-.026)}
   return Math.min(m,pt('Hips',v(0,-.02,-.105)).y,pt('Hips',v(0,.05,-.085)).y,pt('Spine2',v(0,.04,-.088)).y,pt('Head',v(0,.085,-.085)).y)};
  if(e.raw)root.y=w[1]+.039;else if(e.gy!=null)root.y=e.gy+(p.dy||0);else if(e.an!='s'||e.gs){const d=low()-(p.air||0);root.y-=d}
  if(e.raw||e.gy!=null||e.an!='s'||e.gs)solve();
  out.root=root;out.pt=pt;out.near=near;out.far=far;return out;
 }
 /* yoga poses are written in metres: hip centre, wrists and ankles in the world, so hands and feet stay exactly on the mat.
    h hips  t,u,n pelvis, chest, head angle  RH/LH wrist  RG fingers point  RN palm faces  RE elbow points  RC finger curl
    RF/LF ankle  RK knee points  RD foot points  RB toes point (when tucked) */
 const V3=a=>v(a[0],a[1],a[2]),mir=a=>[a[0],a[1],-a[2]];
 function poseY(e,p){const out={q:{},p:{}},q=out.q,P=out.p,root=V3(p.h),set=(n,par)=>{P[n]=P[par].clone().add(rel(par,n).applyQuaternion(q[par]))};
  const ori=(a,tw,sb)=>{const U=S0(a),F=N0(a,1),k=frame(U,F);if(tw)k.premultiply(new Q().setFromAxisAngle(U,-tw*D));if(sb)k.premultiply(new Q().setFromAxisAngle(F,-sb*D));return k};
  q.Hips=ori(p.t,p.yw,p.pb);P.Hips=root.clone().add(v().subVectors(hd[ix.Hips],mid).applyQuaternion(q.Hips));
  let par='Hips';[['Spine',.3],['Spine1',.66],['Spine2',1]].forEach(([n,k])=>{q[n]=ori(lerp(p.t,p.u,k),p.yw+p.tw*k,p.pb+p.sb*k);set(n,par);par=n});
  [['Neck',.45],['Head',1]].forEach(([n,k])=>{q[n]=ori(lerp(p.u,p.n,k),p.yw+p.tw+p.hy*k,p.pb+p.sb+p.hs*k);set(n,par);par=n});
  for(const[s,x]of[['Right','R'],['Left','L']]){const m=s=='Left'?1:-1,r=R[s],cu=Y.clone().applyQuaternion(q.Spine2),cf=Z.clone().applyQuaternion(q.Spine2),T=V3(p[x+'H']);
   q[s+'Shoulder']=q.Spine2.clone();P[s+'Shoulder']=P.Spine2.clone().add(rel('Spine2',s+'Shoulder').applyQuaternion(q.Spine2));const arm=()=>P[s+'Shoulder'].clone().add(rel(s+'Shoulder',s+'Arm').applyQuaternion(q[s+'Shoulder']));
   let S=arm();const el=ss(-.1,.95,v().subVectors(T,S).normalize().dot(cu))*30;if(el>.1){q[s+'Shoulder'].premultiply(new Q().setFromAxisAngle(cf,m*el*D));S=arm()}
   const a=ik3(S,T,r.u,r.f,V3(p[x+'E'])),ax=a.p.clone().cross(a.T).normalize(),U=v().subVectors(a.j,S),F=v().subVectors(a.e,a.j);
   P[s+'Arm']=S;q[s+'Arm']=frame(U,ax).multiply(r.qu);P[s+'ForeArm']=a.j;P[s+'Hand']=a.e;q[s+'Hand']=p[x+'Q'].clone().multiply(r.qh);
   /* the forearm turns halfway with the hand, like a real one */
   {const f0=frame(F,ax).multiply(r.qf),fd=F.clone().normalize(),n1=r.n.clone().applyQuaternion(f0),n2=r.n.clone().applyQuaternion(q[s+'Hand']);n1.addScaledVector(fd,-n1.dot(fd)).normalize();n2.addScaledVector(fd,-n2.dot(fd));let w=0;if(n2.length()>.25){n2.normalize();w=Math.atan2(n1.clone().cross(n2).dot(fd),n1.dot(n2))}q[s+'ForeArm']=f0.premultiply(new Q().setFromAxisAngle(fd,w*.5))}
   const fd=r.fi.clone().applyQuaternion(q[s+'Hand']),n=r.n.clone().applyQuaternion(q[s+'Hand']),ga=fd.clone().cross(n).normalize(),C=p[x+'C'];
   ['Index','Middle','Ring','Pinky'].forEach((f,k)=>{let pa=s+'Hand',c=0;for(let i=1;i<4;i++){const b=s+'Hand'+f+i;set(b,pa);c+=C[k]*(i==1?.85:1);q[b]=q[s+'Hand'].clone().premultiply(new Q().setFromAxisAngle(ga,c));pa=b}});
   let pa=s+'Hand';for(let i=1;i<4;i++){const b=s+'HandThumb'+i;set(b,pa);q[b]=q[s+'Hand'].clone().premultiply(new Q().setFromAxisAngle(fd,-m*C[4]*.8)).premultiply(new Q().setFromAxisAngle(ga,(C[5]==null?C[4]*.35:C[5])*i)).premultiply(new Q().setFromAxisAngle(n,m*(C[6]||0)));pa=b}
   /* leg */
   P[s+'UpLeg']=P.Hips.clone().add(rel('Hips',s+'UpLeg').applyQuaternion(q.Hips));const b=ik3(P[s+'UpLeg'],V3(p[x+'F']),r.t,r.c,V3(p[x+'K'])),t=v().subVectors(b.j,P[s+'UpLeg']),c=v().subVectors(b.e,b.j);
   q[s+'UpLeg']=frame(t,b.p).multiply(r.qt);P[s+'Leg']=b.j;q[s+'Leg']=frame(c,b.p).multiply(r.qc);P[s+'Foot']=b.e;const up=c.clone().normalize().multiplyScalar(-1).addScaledVector(b.p,.8),fq=d=>frame2(V3(d),up);
   q[s+'Foot']=fq(p[x+'D']);P[s+'ToeBase']=P[s+'Foot'].clone().add(rel(s+'Foot',s+'ToeBase').applyQuaternion(q[s+'Foot']));const bd=V3(p[x+'B']),fz=Z.clone().applyQuaternion(q[s+'Foot']),fu=Y.clone().applyQuaternion(q[s+'Foot']);q[s+'ToeBase']=frame2(bd,fu.addScaledVector(fz,-.6));
   (out.err=out.err||{})[x]=[P[s+'Hand'].distanceTo(T),P[s+'Foot'].distanceTo(V3(p[x+'F']))]}
  out.root=root;out.pt=(b,o)=>P[b].clone().add(o.clone().applyQuaternion(q[b]));out.near='Right';out.far='Left';return out}
 const frame2=(f,u)=>{const z=f.clone().normalize(),y=u.clone().addScaledVector(z,-u.dot(z)).normalize(),x=y.clone().cross(z);return new Q().setFromRotationMatrix(new M4().makeBasis(x,y,z))};
 function prepY(e){if(e.k)return;const d={yw:0,tw:0,pb:0,sb:0,hy:0,hs:0,br:0,ch:0,aL:0,aR:0,hm:0,RC:[.12,.12,.12,.12,.2]};
  e.k=e.f.map(q=>{const p={...d,...e.base,...q[5]};for(const k of'HGNECFKDB'){const r=p['R'+k],l=q[5]['L'+k]||e.base['L'+k];p['L'+k]=l||(k=='C'?r:r&&mir(r))}for(const x of'RL'){const C=p[x+'C'];p[x+'C']=[C[0],C[1],C[2],C[3],C[4],C[5]==null?C[4]*.35:C[5],C[6]||0];if(!p[x+'B'])p[x+'B']=p[x+'D'];p[x+'Q']=frame(V3(p[x+'G']),V3(p[x+'N']))}return p});
  e.len=e.f.reduce((a,q)=>a+q[2]+q[3],0);e.plant=null;e.J0=poseY(e,e.k[0])}
 /* phases */
 const mix=(a,b,k)=>Array.isArray(a)&&b?a.map((x,i)=>x+(b[i]-x)*k):b==null?b:a+(b-a)*k;
 function prep(e){if(e.yo)return prepY(e);if(e.k)return;e.k=e.f.map(q=>({...e.base,...q[5]}));
  /* a value used in one phase must exist in all of them */
  const def={sh:0,tw:0,yw:0,sb:0,pb:0,hz:0,dy:0,air:0,to:e.to!=null?e.to:8,kz:e.kz!=null?e.kz:.12,fz:e.fz!=null?e.fz:.105,gz:e.fz!=null?e.fz:.105,pr:e.pr||0};
  for(const k in def)if(e.k.some(p=>p[k]!=null))e.k.forEach(p=>{if(p[k]==null)p[k]=def[k]});
  e.len=e.f.reduce((a,q)=>a+q[2]+q[3],0);
  const p=e.k[e.pf||0];if(p.AT||p.BT||e.an=='f'){const o=pose(e,p,null);e.plant={A:p.AT?o.p[o.near+'Hand'].clone():null,B:p.BT?o.p[o.far+'Hand'].clone():null,fx:o.p[o.near+'Foot'].x};
   for(const n of['A','B'])if(e.plant[n]){if(e.py!=null)e.plant[n].y=e.py;if(e.pzz!=null)e.plant[n].z=(n=='A'?1:-1)*e.pzz;if(e.px)e.plant[n].x+=e.px}}
  e.J0=pose(e,p,e.plant);if(e.lock)e.gy=e.J0.root.y}
 function at(e,ms){prep(e);const n=e.f.length;let t=((ms%e.len)+e.len)%e.len,i=0;while(t>=e.f[i][2]+e.f[i][3]){t-=e.f[i][2]+e.f[i][3];i=(i+1)%n}
  const q=e.f[i],k=Math.min(1,t/q[2]),z=k*k*k*(k*(k*6-15)+10)*.45+(1-Math.cos(Math.PI*k))/2*.55;let p={};
  if(e.walk){p={...e.base,...walk(ms)};if(e.carry)Object.assign(p,{A:[92,88],B:[92,88]})}else if(e.ell||e.pedal){const c=ms/(e.ell?1600:1000)*2*Math.PI,g=q=>e.ell?[200+33*Math.cos(q),184+12*Math.sin(q),6+10*Math.sin(q-.6)]:[232+22*Math.cos(q),186+22*Math.sin(q),8+12*Math.sin(q-.5)];p={...e.base,LT:g(c),RT:g(c+Math.PI)};if(e.ell){p.A=[60-20*Math.cos(c),20-18*Math.cos(c)];p.B=[60+20*Math.cos(c),20+18*Math.cos(c)];p.tw=-7*Math.cos(c)}else p.u+=.8*Math.sin(2*c)}else if(e.spin){const a=90-ms/1900*360;p={...e.base,A:[a,a-6],B:[a-14,a-20]}}else if(e.yo){const a=e.k[(i+n-1)%n],b=e.k[i],zz=e.snap?k:z;for(const y in b)p[y]=y[1]=='Q'?a[y].clone().slerp(b[y],zz):mix(a[y],b[y],zz);
   /* a foot that travels is lifted, not dragged */
   for(const y of['RF','LF'])if(a[y][1]<.2&&b[y][1]<.2&&Math.hypot(a[y][0]-b[y][0],a[y][2]-b[y][2])>.25)p[y][1]+=.09*Math.sin(Math.PI*zz);for(const y of['RH','LH'])if(a[y][1]<.06&&b[y][1]<.06&&Math.hypot(a[y][0]-b[y][0],a[y][2]-b[y][2])>.12)p[y][1]+=.07*Math.sin(Math.PI*zz)}
  else{const a=e.k[(i+n-1)%n],b=e.k[i];for(const y in b)p[y]=mix(a[y],b[y],z);p.u+=.6*Math.sin(ms/650)}
  return{p,q,i,z,prev:e.f[(i+n-1)%n]}}
 /* natural walking cycle for the treadmill */
 function walk(ms){const c=ms/1080*2*Math.PI,g=q=>{q=(q%(2*Math.PI)+2*Math.PI)%(2*Math.PI);const sw=Math.max(0,-Math.sin(q-.25)),r=q/Math.PI,b=(x,w)=>Math.exp(-(((r-x)/w)**2)),th=84-23*Math.cos(q);return[th,th+6+50*sw**1.3,-2+34*b(1.12,.2)-15*(b(2,.16)+b(0,.14))]};
  return{L:g(c),R:g(c+Math.PI),t:-87,u:-85+Math.sin(2*c),n:-87,yw:5*Math.cos(c),tw:-9*Math.cos(c),A:[92+22*Math.cos(c),40+24*Math.cos(c)],B:[92-22*Math.cos(c),40-24*Math.cos(c)]}}
 function apply(h,o){for(const n in o.q)if(ix[n]!=null)h.bones[ix[n]].matrixWorld.compose(o.p[n],o.q[n],ONE)}
 const ONE=v(1,1,1);
 /* ponytail: three short links that swing, with the head, back and floor in the way */
 function Tail(h){const L=.092,rd=[v(0,-.09,-.045),v(0,-.09,0),v(0,-.09,0)].map(a=>a.normalize());let pts=null,old=null;
  return{reset(){pts=null},step(o,dt){const base=o.pt('Head',v().subVectors(hd[ix.Tail1],hd[ix.Head])),back=v(0,-.35,-1).normalize().applyQuaternion(o.q.Head);
   if(!pts){pts=[1,2,3].map(i=>base.clone().addScaledVector(back,L*i*.5).add(v(0,-L*i*.7,0)));old=pts.map(p=>p.clone());for(let i=0;i<50;i++)sim(base,back,.016,o)}
   const n=Math.max(1,Math.min(6,Math.round(dt/.012)));for(let i=0;i<n;i++)sim(base,back,Math.min(.016,dt/n),o);
   let a=base;for(let i=0;i<3;i++){const d=v().subVectors(pts[i],a).normalize(),n='Tail'+(i+1);const qh=o.q.Head,r=rd[i].clone().applyQuaternion(qh);o.q[n]=new Q().setFromUnitVectors(r,d).multiply(qh);o.p[n]=a.clone();a=a.clone().addScaledVector(d,L)}}};
  function sim(base,back,dt,o){const hc=o.pt('Head',v(0,.09,.0)),sc=o.pt('Spine2',v(0,.05,-.005)),nk=o.pt('Neck',v(0,.02,0));
   pts.forEach((p,i)=>{const vel=v().subVectors(p,old[i]).multiplyScalar(.95);old[i].copy(p);p.add(vel);p.y-=9.8*dt*dt;if(i==0)p.addScaledVector(back,9*dt*dt)});
   for(let k=0;k<4;k++){let a=base;pts.forEach(p=>{const d=v().subVectors(p,a);p.copy(a).addScaledVector(d.normalize(),L);for(const[c,r]of[[hc,.115],[sc,.135],[nk,.085]]){const x=v().subVectors(p,c);if(x.length()<r)p.copy(c).addScaledVector(x.normalize(),r)}if(p.y<.03)p.y=.03;a=p})}}}
 /* which part of the body glows */
 const cap=(a,b,r)=>(x,y,z)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2,k=Math.max(0,Math.min(1,((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/l));return Math.hypot(x-a[0]-d[0]*k,y-a[1]-d[1]*k,z-a[2]-d[2]*k)/r},ell=(c,r)=>(x,y,z)=>Math.hypot((x-c[0])/r[0],(y-c[1])/r[1],(z-c[2])/r[2]);
 const MZ={throat:ell([0,1.335,.055],[.05,.05,.05]),lungs:ell([.06,1.17,.10],[.075,.095,.08]),glute:ell([.070,.805,-.085],[.080,.085,.065]),hip:ell([.165,.795,.005],[.055,.105,.075]),quad:cap([.108,.70,.085],[.128,.53,.095],.056),ham:cap([.105,.69,-.045],[.13,.52,-.022],.052),calf:cap([.145,.38,-.03],[.15,.28,-.03],.045),inner:cap([.045,.70,.03],[.085,.55,.045],.045),
  all:ell([0,1.055,.115],[.092,.135,.07]),low:ell([0,.985,.12],[.098,.075,.07]),up:ell([0,1.12,.12],[.088,.085,.07]),side:ell([.115,1.04,.055],[.055,.10,.075]),back:ell([.065,1.17,-.075],[.085,.125,.055]),lowb:cap([.030,1.07,-.045],[.030,.95,-.060],.040),chest:ell([.065,1.205,.105],[.078,.052,.07]),
  delt:ell([.185,1.245,.02],[.062,.062,.062]),bi:cap([.225,1.185,.055],[.285,1.115,.075],.036),tri:cap([.225,1.17,-.02],[.29,1.095,-.012],.036)};
 function heat(h,e){const a=h.geo.attributes.hot,p=h.geo.attributes.position.array,m=(e.mz||[]).map(z=>MZ[z]).filter(Boolean);for(let i=0;i<a.count;i++){const x=Math.abs(p[i*3]),y=p[i*3+1],z=p[i*3+2];let b=0;for(const f of m)b=Math.max(b,1-ss(.72,1.12,f(x,y,z)));a.array[i]=b}a.needsUpdate=true}
 return{at,pose,poseY,prep,apply,Tail,heat,R,K,P2,v};
})();
