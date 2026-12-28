/* The 3D person: mesh, clothes, lighting and skeleton. Rest pose faces +z, y up, her left is +x. */
const Human=(()=>{
 const T=THREE,M=window.HUMAN,dec=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
 const B=M.bones,ix=Object.fromEntries(B.map((b,i)=>[b,i])),heads=M.heads.map(h=>new T.Vector3(...h));
 const col=c=>{const k=new T.Color(c).convertSRGBToLinear();return`vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`};
 /* clothes, brows and lips are painted per pixel from the rest position, so edges stay sharp */
 const paint=`
 vec3 P=vRest;float ax=abs(P.x);vec3 c=SKIN;float rough=.62,hot=0.;
 if(vPart<.5){
  float lip=length(vec2(P.x/.0225,(P.y-LIPY)/.0098));
  if(P.z>.095&&P.y>1.39){
   c=mix(c,vec3(c.r*1.02,c.g*.80,c.b*.76),.45*smoothstep(.03,.0,length(vec2(ax-.036,(P.y-1.462)*1.1))));
   c=mix(c,LIP,.8*smoothstep(1.12,.85,lip));
   float by=BROWY+.0035*sin((ax-.012)*85.)-.0025*smoothstep(.035,.052,ax);float w=.0032*smoothstep(.054,.03,ax);
   c=mix(c,HAIR,.82*smoothstep(w+.0014,w-.0006,abs(P.y-by))*smoothstep(.011,.016,ax)*smoothstep(.054,.050,ax));
  }
  float sb=smoothstep(-.03,.05,P.z),scoop=length(vec2(P.x/.088,(P.y-mix(1.378,1.352,sb))/mix(.046,.085,sb)));
  float slv=(ax-.155)*.68-(P.y-1.255)*.73;bool top=P.y>=WAIST&&P.y<1.36&&scoop>1.&&(vArm<.5||slv<.085);
  bool leg=P.y<WAIST&&P.y>.115&&vArm<.5;
  if(leg){c=LEG;rough=.7;float e=smoothstep(.004,.0,abs(P.y-(WAIST-.05)));c*=1.-.25*e;float side=smoothstep(.006,.004,abs(P.z-.012-.03*sin(P.y*3.)));if(P.y<WAIST-.052&&P.x*sign(P.x)>.1)c=mix(c,TRIM,.0*side);}
  if(top&&P.y>=WAIST){c=TOP;rough=.85;c*=1.-.18*smoothstep(1.07,1.03,scoop);if(vArm>.5)c*=1.-.2*smoothstep(.079,.081,slv);}
  if(P.y<=.115&&P.y>.085)c=TOP*.9;
 }else if(vPart<1.5){float q=length(vec2(ax-EYEX,P.y-EYEY));c=mix(vec3(.01),mix(vec3(.10,.045,.02),vec3(.82),smoothstep(.0056,.0064,q)),smoothstep(.0024,.0030,q));if(P.z<.09)c=vec3(.8);rough=.15;}
 else if(vPart<2.5){c=vec3(.012,.008,.007);}
 else if(vPart<3.5){float a=atan(P.x,-(P.z-.02)),st=.5+.5*sin(a*70.+sin(P.y*60.)*1.2)*sin(a*31.+1.7);c=HAIR*(.55+.75*st);rough=.42;}
 else if(vPart<4.5){c=TRIM*.8;rough=.6;if(P.z>.075&&P.z<.13&&P.y>.045)c*=.72+.28*step(.45,fract(P.z*70.));}
 else if(vPart<5.5){c=vec3(.80);rough=.7;}
 else c=TRIM;
 /* muscle map: a plain suit with every muscle drawn on it; the chosen one glows */
 if(uMap>.5&&vPart<.5){
  float slv2=(ax-.155)*.68-(P.y-1.255)*.73;float suit=smoothstep(1.352,1.346,P.y)*(1.-step(.5,vArm)*smoothstep(.383,.389,slv2));
  float fib=.5+.5*sin((P.x*sign(P.x)*.75+P.z*.66)*620.+sin(P.y*38.)*1.1);
  vec3 b=mix(SUIT,MUSC*(.80+.34*fib),vMap.x);b*=1.-.55*vMap.y*vMap.x;
  c=mix(c,b,suit);rough=mix(rough,.62,suit);
 }
 if(vPart<.5){hot=clamp(vHot,0.,1.)*uHot;c=mix(c,GLOW,hot*.88);}
 diffuseColor.rgb=c;`;
 const C={SKIN:'#c98f6b',LIP:'#a04d45',HAIR:'#2b1712',LEG:'#3b4270',TOP:'#d9dcea',SHOE:'#dfe2ec',TRIM:'#ff3d62',GLOW:'#ff2f4e',SUIT:'#7f869c',MUSC:'#8d4a55'},N={LIPY:1.4193,BROWY:1.507,WAIST:.955,EYEX:.0288,EYEY:1.4835};
 function make(){
  const g=new T.BufferGeometry(),p=dec(M.pos,Int16Array),n=M.n,pos=new Float32Array(n*3);for(let i=0;i<n*3;i++)pos[i]=p[i]/20000;
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(dec(M.idx,Uint16Array),1));
  g.setAttribute('skinIndex',new T.BufferAttribute(dec(M.si,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(dec(M.sw,Uint8Array),4,true));
  g.setAttribute('part',new T.BufferAttribute(new Float32Array(dec(M.part,Uint8Array)),1));g.computeVertexNormals();
  const si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,arm=new Float32Array(n),isA=B.map(b=>/Arm|Hand/.test(b));
  for(let i=0;i<n;i++)for(let j=0;j<4;j++)if(isA[si[i*4+j]])arm[i]+=sw[i*4+j]/255;
  g.setAttribute('arm',new T.BufferAttribute(arm,1));g.setAttribute('hot',new T.BufferAttribute(new Float32Array(n),1));
  g.setAttribute('map2',new T.BufferAttribute(new Float32Array(n*2),2));const u={uHot:{value:0},uMap:{value:0}},defs=o=>{o.uniforms.uHot=u.uHot;o.uniforms.uMap=u.uMap;
   o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nattribute float part,arm,hot;attribute vec2 map2;varying vec2 vMap;varying float vPart,vArm,vHot;varying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPart=part;vArm=arm;vHot=hot;vMap=map2;vRest=position;');
   let f=paint;for(const k in C)f=f.replace(new RegExp('\\b'+k+'\\b','g'),col(C[k]));for(const k in N)f=f.replace(new RegExp('\\b'+k+'\\b','g'),N[k].toFixed(4));
   o.fragmentShader=o.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vMap;varying float vPart,vArm,vHot;varying vec3 vRest;uniform float uMap;uniform float uHot;float gHot;float gR;').replace('#include <color_fragment>',f+'gHot=hot;gR=rough;').replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=${col(C.GLOW)}*gHot*.38;`)};
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide});mat.onBeforeCompile=defs;
  const mesh=new T.SkinnedMesh(g,mat),bones=B.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;return b});
  mesh.bind(new T.Skeleton(bones,heads.map(h=>new T.Matrix4().makeTranslation(-h.x,-h.y,-h.z))),new T.Matrix4());mesh.bindMode='detached';mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
  return{mesh,bones,ix,heads,u,geo:g,rest(){bones.forEach((b,i)=>b.matrixWorld.makeTranslation(heads[i].x,heads[i].y,heads[i].z))}};
 }
 function lights(s){
  s.add(new T.HemisphereLight('#dfe6ff','#3a3038',.42));
  const k=new T.DirectionalLight('#fff1e2',1.05);k.position.set(1.6,3.4,2.8);s.add(k);
  const r=new T.DirectionalLight('#8fb0ff',.75);r.position.set(-3,2.2,-2.5);s.add(r);
  const q=new T.DirectionalLight('#ff7d92',.45);q.position.set(3,1.2,-2.2);s.add(q);return k}
 return{make,lights,ix,heads,B,C}
})();
