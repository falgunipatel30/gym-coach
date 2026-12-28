/* Simple gym equipment, placed from where her hands, hips and feet really are. */
const Gear=(()=>{
 const T=THREE,V=T.Vector3,v=(x,y,z)=>new V(x,y,z),m=(c,r=.6,k=.1)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r,metalness:k});
 const steel=m('#aab0c0',.35,.6),dark=m('#343845',.6,.2),pad=m('#4d5366',.8),red=m('#ff3d62',.55),mat=m('#3c4258',.95),wallM=m('#2b2e3a',.95),belt=m('#20222b',.9),stripe=m('#3b3f4e',.9);
 const mesh=(g,M,p)=>{const o=new T.Mesh(g,M);if(p)o.position.copy(p);o.castShadow=o.receiveShadow=true;return o};
 const box=(w,h,d,M,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),M,v(x,y,z||0));
 const unit=new T.CylinderGeometry(1,1,1,20),Y=v(0,1,0);
 const rod=(r,M)=>{const o=mesh(unit,M);o.set=(a,b)=>{const d=v().subVectors(b,a);o.position.addVectors(a,b).multiplyScalar(.5);o.scale.set(r,d.length()||.001,r);o.quaternion.setFromUnitVectors(Y,d.normalize());return o};return o};
 const line=(a,b,r,M)=>rod(r,M).set(a,b);
 const bell=(s=1)=>{const g=new T.Group();g.add(line(v(0,-.075*s,0),v(0,.075*s,0),.014,steel));for(const y of[-1,1]){const h=mesh(new T.CylinderGeometry(.052*s,.052*s,.062*s,6),dark,v(0,y*.095*s,0));g.add(h);g.add(mesh(new T.CylinderGeometry(.036*s,.036*s,.066*s,6),red,v(0,y*.095*s,0)))}return g};
 const palm=(P,s)=>P.pt(s+'Hand',Coach.R[s].palm),grip=(P,s)=>Coach.R[s].grip.clone().applyQuaternion(P.q[s+'Hand']);
 const mid=P=>palm(P,'Left').add(palm(P,'Right')).multiplyScalar(.5);
 const tower=(g,x,z=0,h=2.15)=>{g.add(box(.10,h,.10,dark,x+.12,h/2,z-.20),box(.10,h,.10,dark,x+.12,h/2,z+.20),box(.10,.09,.5,dark,x+.12,h,z),box(.34,.06,.62,dark,x+.12,.03,z));for(let i=0;i<9;i++)g.add(box(.15,.05,.26,i<3?red:steel,x+.14,.12+i*.056,z))};
 const bench=(g,x0,x1,y,cross,z=0)=>{const w=x1-x0,c=(x0+x1)/2;if(cross){g.add(box(w,.09,1.15,pad,c,y-.045,z));for(const q of[-.42,.42])g.add(box(w*.85,.05,.07,dark,c,.025,z+q),box(.07,y-.09,.07,dark,c,(y-.09)/2,z+q))}
  else{g.add(box(w,.09,.30,pad,c,y-.045,z));for(const q of[x0+.12,x1-.12])g.add(box(.07,.05,.44,dark,q,.025,z),box(.07,y-.09,.07,dark,q,(y-.09)/2,z))}};
 const cable=(g,at,to)=>{const r=rod(.006,steel);g.add(r,mesh(new T.CylinderGeometry(.05,.05,.03,20).rotateX(Math.PI/2),steel,to));return P=>r.set(at(P),to)};
 const barZ=(g,at,l,r=.014)=>{const b=rod(r,steel);g.add(b);return P=>{const c=at(P);b.set(c.clone().add(v(0,0,-l/2)),c.clone().add(v(0,0,l/2)))}};
 const wall=(g,x)=>{const w=new T.Mesh(new T.PlaneGeometry(3.4,2.7).rotateY(-Math.PI/2),wallM);w.position.set(x,1.35,-.35);w.receiveShadow=true;g.add(w)},post=(g,p)=>g.add(line(v(p.x,0,p.z),v(p.x,1.55,p.z),.022,steel),box(.3,.03,.3,dark,p.x,.015,p.z));
 const foot=n=>P=>P.p[P[n]+'Foot'].clone().add(v(0,.05,0));
 const crossBench=(g,P,y)=>{const h=Math.min(P.p.LeftHand.x,P.p.RightHand.x);bench(g,h-.20,h+.16,y,1)};
 /* bench with a tilted back rest */
 const incl=(g,P)=>{const h=P.p.Hips,a=v().subVectors(P.p.Spine2,h).normalize(),n=v(-a.y,a.x,0),b=h.clone().addScaledVector(n,.15).addScaledVector(a,-.10),t=b.clone().addScaledVector(a,.86),q=box(.86,.08,.30,pad,0,0);q.position.addVectors(b,t).multiplyScalar(.5);q.quaternion.setFromUnitVectors(v(1,0,0),a);g.add(q,box(.44,.08,.32,pad,h.x+.08,h.y-.165),box(.08,h.y-.2,.08,dark,h.x+.02,(h.y-.2)/2),box(1.1,.05,.09,dark,h.x-.12,.025),box(.09,.05,.5,dark,h.x+.36,.025),box(.09,.05,.5,dark,h.x-.62,.025),line(v(h.x-.05,.05,0),b.clone().lerp(t,.55),.022,dark))};
 /* leg curl and leg extension: seat, back pad and a roller that swings with the ankles */
 const legm=(g,P,s)=>{const h=P.p.Hips,b=box(.09,.75,.42,pad,h.x-.21,h.y+.30);b.rotation.z=.24;g.add(b,box(.50,.09,.44,pad,h.x+.13,h.y-.17),box(.12,h.y-.2,.3,dark,h.x,(h.y-.2)/2),box(.8,.05,.6,dark,h.x+.05,.025));for(const z of[-.30,.30])g.add(line(v(h.x-.1,h.y-.12,z),v(h.x+.2,h.y-.12,z),.015,steel));
  const ro=rod(.045,red),ar=rod(.02,steel);g.add(ro,ar);return P=>{const f=P.p.LeftFoot.clone().add(P.p.RightFoot).multiplyScalar(.5),k=P.p.LeftLeg.clone().add(P.p.RightLeg).multiplyScalar(.5),d=v().subVectors(f,k).normalize(),n=v(-d.y,d.x,0),c=f.clone().addScaledVector(d,-.05).addScaledVector(n,s*1.25);ro.set(c.clone().setZ(-.24),c.clone().setZ(.24));ar.set(c.clone().setZ(.27),k.clone().setZ(.27))}};
 const B={
  tread(g){g.add(box(1.75,.13,.72,dark,.05,-.075),box(1.62,.012,.52,belt,.03,-.004));const s=[];for(let i=0;i<8;i++){const q=box(.035,.004,.5,stripe,0,.004);q.castShadow=false;g.add(q);s.push(q)}
   for(const z of[-.40,.40])g.add(line(v(.72,-.1,z),v(.86,1.12,z),.03,dark),line(v(.86,1.0,z),v(.36,.94,z),.02,steel));g.add(box(.07,.30,.62,dark,.90,1.22,0),box(.01,.2,.42,red,.862,1.24,0));g.floor=-.14;
   return(P,ms)=>s.forEach((q,i)=>{q.position.x=.83-((i*.2+ms*.00098)%1.6)})},
  press_leg(g,P){const h=P.p.Hips,s=P.p.Spine2,a=v().subVectors(s,h).normalize(),n=v(a.y,-a.x,0).multiplyScalar(-1),b=h.clone().addScaledVector(n,.15).addScaledVector(a,-.12),t=b.clone().addScaledVector(a,.95);
   const bp=box(.95,.09,.46,pad,0,0);bp.position.addVectors(b,t).multiplyScalar(.5);bp.quaternion.setFromUnitVectors(v(1,0,0),a);g.add(bp,box(.42,.09,.46,pad,h.x+.08,h.y-.17),box(.5,.06,.6,dark,h.x-.1,.03),box(.09,h.y-.2,.3,dark,h.x-.02,(h.y-.2)/2));
   const d=v(.90,.43,0).normalize();for(const z of[-.36,.36])g.add(line(v(h.x+.1,h.y-.18,z),v(h.x+.1,h.y-.18,z).addScaledVector(d,1.5),.03,dark),line(v(h.x+1.42,0,z),v(h.x+1.42,h.y+.45,z),.03,dark));
   const pl=new T.Group();pl.add(box(.05,.62,.78,steel,.03,0),box(.25,.06,.06,dark,.18,0));for(const z of[-.46,.46])pl.add(mesh(new T.CylinderGeometry(.19,.19,.07,28).rotateX(Math.PI/2),dark,v(.2,0,z)),mesh(new T.CylinderGeometry(.07,.07,.075,20).rotateX(Math.PI/2),red,v(.2,0,z)));pl.quaternion.setFromUnitVectors(v(1,0,0),d);g.add(pl);
   return P=>pl.position.copy(P.pt('LeftFoot',v(0,-.085,.05)).add(P.pt('RightFoot',v(0,-.085,.05))).multiplyScalar(.5))},
  thrust(g,P){const s=P.p.LeftArm;bench(g,s.x-.24,s.x+.06,s.y-.095,1);const at=P=>P.pt('Hips',v(0,-.02,.135)),u=[barZ(g,at,1.35,.016),barZ(g,at,.42,.045)],pl=[-1,1].map(z=>{const q=mesh(new T.CylinderGeometry(.125,.125,.05,30).rotateX(Math.PI/2),red);g.add(q);return[q,z]});return P=>{u.forEach(f=>f(P));const c=at(P);pl.forEach(([q,z])=>q.position.set(c.x,c.y,z*.56))}},
  chest(g,P){bench(g,P.p.Head.x-.22,P.p.Hips.x+.12,P.p.Hips.y-.10)},
  kick(g,P){const x=P.p.LeftHand.x;tower(g,x+.10);g.add(line(v(x+.05,.85,0),v(x+.05,1.25,0),.018,steel));for(const y of[.86,1.24])g.add(line(v(x+.05,y,0),v(x+.18,y,0),.014,steel));return cable(g,foot('near'),v(x+.08,.12,.1))},
  abd(g,P){post(g,palm(P,'Left'));const z=-.95;g.add(box(.10,1.5,.10,dark,0,.75,z),box(.4,.05,.4,dark,0,.025,z));return cable(g,foot('near'),v(0,.12,z+.09))},
  abdm(g,P){const h=P.p.Hips;const b=box(.09,.75,.42,pad,h.x-.21,h.y+.30);b.rotation.z=.24;g.add(b,box(.46,.09,.44,pad,h.x+.10,h.y-.17),box(.12,h.y-.2,.3,dark,h.x,(h.y-.2)/2),box(.7,.05,.6,dark,h.x+.05,.025));
   for(const z of[-.30,.30])g.add(line(v(h.x-.1,h.y-.12,z),v(h.x+.2,h.y-.12,z),.015,steel));const p=['Left','Right'].map(s=>{const q=box(.17,.20,.05,red,0,0),r=rod(.02,dark);g.add(q,r);return[s,q,r]});
   return P=>p.forEach(([s,q,r])=>{const k=P.p[s+'Leg'],u=P.p[s+'UpLeg'],d=v().subVectors(k,u).normalize(),o=v(-d.z,0,d.x).multiplyScalar(s=='Left'?-1:1);q.position.copy(k).addScaledVector(d,-.04).addScaledVector(o,.085);q.rotation.y=Math.atan2(-d.z,d.x);r.set(q.position,v(h.x+.2,.1,0))})},
  pulldown(g,P){const h=P.p.Hips;g.add(box(.42,.08,.36,pad,h.x+.06,h.y-.155),box(.08,h.y-.19,.08,dark,h.x+.06,(h.y-.19)/2),line(v(h.x+.30,h.y+.12,-.25),v(h.x+.30,h.y+.12,.25),.055,red));g.add(box(.08,h.y+.1,.08,dark,h.x+.48,(h.y+.1)/2),line(v(h.x+.30,h.y+.12,0),v(h.x+.48,h.y+.08,0),.02,dark));
   tower(g,h.x+.72);g.add(box(.9,.07,.07,dark,h.x+.45,2.12));const c=cable(g,mid,v(h.x+.12,2.05,0)),b=barZ(g,mid,1.08,.016);return P=>{c(P);b(P)}},
  row(g,P){const h=P.p.Hips,f=P.p.LeftFoot;g.add(box(.85,.08,.32,pad,h.x+.16,h.y-.15),box(.08,h.y-.19,.26,dark,h.x-.05,(h.y-.19)/2),box(1.3,.05,.12,dark,h.x+.6,.03));const q=box(.04,.36,.62,steel,f.x+.12,f.y+.04);q.rotation.z=-.14;g.add(q,box(.06,f.y,.06,dark,f.x+.16,f.y/2));tower(g,f.x+.45);const to=v(f.x+.44,.92,0),c=cable(g,mid,to),b=barZ(g,mid,.2,.016);return P=>{c(P);b(P)}},
  pushdown(g,P){const x=mid(P).x;tower(g,x+.32);g.add(box(.42,.06,.06,dark,x+.22,2.12));const c=cable(g,mid,v(x+.08,2.05,0)),b=barZ(g,mid,.5,.016);return P=>{c(P);b(P)}},
  cable(g,P){const x=P.p.Hips.x+.95;tower(g,x);return cable(g,mid,v(x-.02,2.0,0))},
  hanging(g,P){const c=mid(P);g.add(line(v(c.x,c.y,-.75),v(c.x,c.y,.75),.018,steel));for(const z of[-.75,.75])g.add(box(.09,c.y+.05,.09,dark,c.x,(c.y+.05)/2,z),box(.9,.05,.12,dark,c.x,.025,z))},
  inccurl(g,P){incl(g,P)},inchest(g,P){incl(g,P)},
  cablecurl(g,P){const x=P.p.Hips.x+.72;tower(g,x);const c=cable(g,mid,v(x-.02,.14,0)),b=barZ(g,mid,.5,.016);return P=>{c(P);b(P)}},
  facepull(g,P){const x=P.p.Hips.x+1.02;tower(g,x);const to=v(x-.02,1.52,0),pu=[rod(.007,steel),rod(.007,steel),rod(.006,steel)];g.add(...pu,mesh(new T.CylinderGeometry(.05,.05,.03,20).rotateX(Math.PI/2),steel,to));return P=>{const l=palm(P,'Left'),q=palm(P,'Right'),k=l.clone().add(q).multiplyScalar(.5).lerp(to,.32);pu[0].set(l,k);pu[1].set(q,k);pu[2].set(k,to)}},
  ohext(g){const b=bell(1);g.add(b);return P=>{const d=palm(P,'Left').sub(P.p.LeftForeArm).add(palm(P,'Right').sub(P.p.RightForeArm)).normalize();b.quaternion.setFromUnitVectors(Y,d);b.position.copy(mid(P)).addScaledVector(d,.02)}},
  dips(g,P){const h=P.p.LeftHand;bench(g,h.x-.30,h.x+.06,h.y-.028,1)},onerow(g,P){const h=P.p.LeftHand;bench(g,h.x-.12,h.x+.85,h.y-.028,0,h.z);const b=bell();g.add(b);return P=>{b.position.copy(palm(P,'Right'));b.quaternion.setFromUnitVectors(Y,v(1,0,0))}},
  legcurl(g,P){return legm(g,P,-.075)},legext(g,P){return legm(g,P,.075)},
  seatcalf(g,P){const h=P.p.Hips;bench(g,h.x-.45,h.x+.14,h.y-.115,1);const q=['Left','Right'].map(s=>{const b=bell(.9);g.add(b);return[s,b]});return P=>q.forEach(([s,b])=>{b.position.copy(P.p[s+'Leg']).lerp(P.p[s+'UpLeg'],.18).add(v(0,.115,0));b.quaternion.setFromUnitVectors(Y,v(0,0,1))})},
  goblet(g){const b=bell(1);g.add(b);return P=>b.position.copy(mid(P)).add(v(.03,-.03,0))},sumo(g){const b=bell(1);g.add(b);return P=>b.position.copy(mid(P)).add(v(0,-.10,0))},
  pushup(g,P){crossBench(g,P,P.p.LeftHand.y-.028)},bclimb(g,P){crossBench(g,P,P.p.LeftHand.y-.028)},bplank(g,P){const e=P.p.LeftForeArm;bench(g,e.x-.34,e.x+.10,e.y-.036,1)},rtwist(g,P){bench(g,P.p.Hips.x-.62,P.p.Hips.x+.12,P.p.Hips.y-.115)},btuck(g,P){bench(g,P.p.Hips.x-.78,P.p.Hips.x+.10,P.p.Hips.y-.115)},
  sham(g,P){const f=P.p[P.near+'Foot'];bench(g,f.x-.10,f.x+.75,f.y-.075,0,f.z)},
  stepup(g,P){const f=P.p[P.near+'Foot'];g.add(box(.46,f.y-.082,.62,pad,f.x+.05,(f.y-.082)/2),box(.462,.03,.622,red,f.x+.05,f.y-.10))},
  chop(g,P){const x=.12,z=-1.25;tower(g,x,z);return cable(g,mid,v(x,1.98,z+.24))},pallof(g,P){const x=.15,z=-1.25;tower(g,x,z);return cable(g,mid,v(x,1.18,z+.24))}
 };
 for(const k of['wallpush','latstr','scalf','ankle'])B[k]=(g,P)=>{wall(g,P.p.LeftHand.x+.034)};
 for(const k of['swing','squad'])B[k]=(g,P)=>{post(g,palm(P,P.far))};B.stkick=(g,P)=>{const p=palm(P,'Left');for(const z of[-.45,.45])g.add(line(v(p.x,0,z),v(p.x,p.y,z),.022,steel));g.add(line(v(p.x,p.y,-.5),v(p.x,p.y,.5),.018,steel))};B.easy=B.incline=B.tread;B.closepush=B.pushup;B.chestfly=B.chest;
 const MAT=new Set(['crunch','reverse','bicycle','raise','flutter','deadbug','plank','side','climber','bird','cat','bridge','child','flexor','fold']);
 function make(id,e){const g=new T.Group(),P=e.J0,up=[];if(e.map)return{g,floor:0,update(){},free(){}};g.floor=0;const a=B[id]&&B[id](g,P);if(a)up.push(a);
  if(e.bells)for(const s of['Left','Right']){const b=bell();g.add(b);up.push(P=>{b.position.copy(palm(P,s));b.quaternion.setFromUnitVectors(Y,grip(P,s))})}
  if(MAT.has(id)){const x=['LeftFoot','RightFoot','Head','LeftHand'].map(n=>P.p[n].x);const c=(Math.min(...x)+Math.max(...x))/2;const q=box(1.95,.014,.72,mat,c,-.007);g.add(q);g.floor=-.014}
  return{g,floor:g.floor,update(P,ms){up.forEach(f=>f(P,ms||0))},free(){g.traverse(o=>o.geometry&&o.geometry!=unit&&o.geometry.dispose())}}}
 return{make,MAT};
})();
