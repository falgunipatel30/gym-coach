/* The muscle map. Every shape is a soft capsule or ellipsoid in the rest pose (x out to the side, y up, z forward),
   drawn per pixel by the shader and used again to find what was tapped. fd: direction across the fibres. */
const Anatomy=(()=>{
 const S=[],add=(k,sh)=>S.push({k,...sh}),E=(c,r,fd)=>({c,r,fd:fd||[1,0,.5]}),C=(a,b,w,fd)=>({a,b,w,fd:fd||[1,0,.7]});
 /* upper arm: s along the bone, o to the outside, z forward */
 const arm=(s,o,z)=>[.155+.68*s+.73*o,1.255-.73*s+.68*o,.018+z],across=[.73,.68,.9];
 add('bil',C(arm(.072,.017,.040),arm(.188,.012,.042),.0315,across));add('bis',C(arm(.080,-.021,.038),arm(.188,-.016,.040),.0315,across));add('brach',C(arm(.125,.036,.012),arm(.212,.030,.022),.0215,across));
 add('tia',C(arm(.055,.027,-.036),arm(.158,.025,-.030),.0320,across));add('til',C(arm(.045,-.024,-.038),arm(.168,-.022,-.030),.0330,across));add('tim',C(arm(.188,.002,-.036),arm(.214,.002,-.033),.0240,across));
 add('fob',C(arm(.215,.023,.026),arm(.335,.013,.085),.0370,[.6,.7,.3]));add('fof',C(arm(.240,-.027,.022),arm(.345,-.016,.085),.0370,[.6,.7,.3]));
 add('df',E([.163,1.240,.066],[.042,.062,.042],[1,.45,.1]));add('ds',E([.202,1.244,.020],[.042,.068,.036],[.15,.2,1]));add('dr',E([.166,1.245,-.036],[.046,.058,.038],[1,-.45,.1]));
 add('chu',E([.074,1.264,.088],[.086,.034,.055],[.45,1,0]));add('chm',E([.082,1.198,.112],[.088,.054,.062],[.10,1,0]));
 add('tru',E([.062,1.322,-.030],[.084,.052,.070],[.55,1,0]));add('trm',E([.040,1.215,-.062],[.050,.086,.045],[.30,1,0]));add('trm',E([.108,1.232,-.056],[.044,.046,.045],[.5,1,0]));add('lat',E([.096,1.105,-.030],[.066,.112,.062],[.75,.65,0]));
 add('low_b',C([.031,1.075,-.032],[.031,.948,-.046],.0310,[1,0,0]));
 for(const y of[1.150,1.092,1.034])add('up',E([.034,y,.136],[.036,.0315,.045],[1,0,0]));for(const[y,h,z]of[[.976,.0300,.132],[.900,.0480,.124]])add('low',E([.033,y,z],[.035,h,.045],[1,0,0]));
 add('obl',E([.106,1.088,.088],[.042,.054,.075],[.6,.8,0]));add('obl',E([.112,1.004,.072],[.050,.050,.085],[.6,.8,0]));add('obl',E([.106,.932,.092],[.044,.036,.060],[.6,.8,0]));
 add('gmx',E([.080,.792,-.068],[.092,.082,.066],[.6,.8,0]));add('gup',E([.086,.898,-.056],[.084,.044,.060],[.6,.8,0]));add('hip',E([.152,.838,.030],[.056,.090,.066],[0,.3,1]));
 add('qrf',C([.112,.772,.110],[.120,.565,.126],.0340));add('qvl',C([.162,.735,.078],[.162,.535,.090],.0410));add('qvm',C([.076,.640,.104],[.086,.520,.102],.0330));
 add('add',C([.045,.765,.062],[.050,.610,.046],.0380));add('hbf',C([.132,.712,-.028],[.156,.505,.002],.0370));add('hsm',C([.080,.712,-.044],[.100,.505,-.004],.0370));
 add('gas',C([.172,.425,-.018],[.172,.318,-.028],.0320));add('gas',C([.122,.425,-.022],[.129,.305,-.034],.0320));add('sol',C([.150,.262,-.028],[.158,.172,-.018],.0290));
 add('',C([.166,.395,.070],[.160,.215,.058],.0270));
 const isArm=k=>/^(bi|ti|br|fo)/.test(k),mixd=k=>/^d/.test(k);
 const dist=(s,x,y,z)=>{if(s.c)return Math.hypot((x-s.c[0])/s.r[0],(y-s.c[1])/s.r[1],(z-s.c[2])/s.r[2]);const{a,b}=s,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2,k=Math.max(0,Math.min(1,((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/l));return Math.hypot(x-a[0]-d[0]*k,y-a[1]-d[1]*k,z-a[2]-d[2]*k)/s.w};
 const near=(x,y,z,arm)=>{let a=9,k='';x=Math.abs(x);for(const s of S){if(!s.k||!mixd(s.k)&&isArm(s.k)!=arm)continue;const q=dist(s,x,y,z);if(q<a){a=q;k=s.k}}return[k,a]};
 const parts=[...new Set(S.map(s=>s.k).filter(Boolean))],f=v=>v.toFixed(4),v3=a=>`vec3(${a.map(f).join(',')})`;
 const glsl=S.map(s=>{const g=s.k?`uG[${parts.indexOf(s.k)}]`:'0.',e=s.c?`length((Q-${v3(s.c)})/${v3(s.r)})`:`cp(Q,${v3(s.a)},${v3(s.b)})/${f(s.w)}`,l=Math.hypot(...s.fd);return`${!s.k||!isArm(s.k)&&!mixd(s.k)?'if(!am)':mixd(s.k)?'':'if(am)'}{d=${e};if(d<a1){a2=a1;a1=d;g=${g};fd=${v3(s.fd.map(q=>q/l))};}else if(d<a2)a2=d;}`}).join('\n');
 return{S,parts,near,dist,glsl};
})();
