{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,$=i=>document.getElementById(i),IDS=Object.keys(X);
const pic=id=>{const i=IDS.indexOf(id),R=Math.ceil(IDS.length/10);return`background-position:${(i%10)/9*100}% ${Math.floor(i/10)/(R-1)*100}%`};
/* ---------- The two must-do lists. The first four lifts in each are the key ones */
const S=(n,kind,m,x={})=>({n,kind,m,...x}),WALK=S('Treadmill','cardio',['tread'],{s:600,d:'10 minutes to warm up'}),
 warm=m=>S('Warm-up','timed',m,{s:30,r:8,d:m.length+' standing moves, 30 seconds each'}),
 belly=m=>S('Belly','timed',m,{s:30,r:15,x:2,must:1,d:'30 seconds each, twice through'}),fin=S('Fat-burn finish','cardio',['incline'],{s:480,d:'8 minutes of incline walking'}),stretch=m=>S('Stretch','timed',m,{s:40,r:8,d:'40 seconds each, all standing'});
const W={
lower:{t:'Lower body',s:'Hips, glutes and legs',p:[WALK,warm(['march','jack','hug','swing','hinge','bwsquat','sidestep','sidel','stkick','sqreach','ankle','butt']),
 S('Must-do lower body','lift',['thrust','sumo','rdl','abdm','kick','lunge','press_leg'],{must:1,d:'Tap one and press Start. Your sets are counted and saved for you'}),belly(['cable','hanging','sidecr','bplank']),fin,stretch(['squad','sham','scalf'])]},
upper:{t:'Upper body',s:'Back, chest and arms',p:[WALK,warm(['march','jack','arms','raise2','stcat','punch','wallpush','hinge','yraise','reach','hug','knees']),
 S('Must-do upper body','lift',['pulldown','chest','row','ohp','curl','pushdown'],{must:1,d:'Tap one and press Start. Your sets are counted and saved for you'}),belly(['chop','btuck','bclimb','pallof']),S('Quick hip block','timed',['stkick','sidestep','sidel'],{s:40,r:10,d:'40 seconds each, no weights'}),fin,stretch(['latstr','tristr','scalf'])]},
belly:{t:'Belly fat burner',s:'No machines',p:[warm(['march','raise2','stcat','hug','hinge','bwsquat']),
 S('Fat-burning cardio','timed',['jack','knees','sqknee','skater','punch'],{s:40,r:20,x:2,must:1,d:'Gets your heart rate up. 40 seconds each, twice through'}),
 S('Standing belly','timed',['stcrunch','sidecr','sttwist'],{s:40,r:20,x:2,must:1,d:'No equipment. 40 seconds each, twice through'}),
 S('Bench belly','timed',['btuck','rtwist','bclimb','bplank'],{s:40,r:20,x:2,must:1,d:'Just a bench. 40 seconds each, twice through'}),
 S('Add if you have a mat','lib',['crunch','reverse','bicycle','raise','flutter','deadbug','plank','side','climber','bird'],{must:1,d:'Optional floor moves. Tap one to do it'}),
 S('Add if a machine is free','lib',['cable','hanging','chop','pallof','incline'],{must:1,d:'Optional. Tap one to do it'}),
 stretch(['latstr','scalf','stcat'])]}};
const EASY=[S('Easy walk','cardio',['easy'],{s:1200}),S('Loosen up','timed',['arms','stcat','hug','swing'],{s:30,r:8}),stretch(['squad','sham','scalf','latstr','tristr'])];
const AB={stand:{n:'Bench belly circuit',s:40,r:20,x:3,m:['stcrunch','bclimb','btuck','sidecr','bplank'],d:'No mat, just a bench'},gym:{n:'Machine belly circuit',s:40,r:30,x:3,m:['hanging','cable','chop','pallof','bplank'],d:'Bar and cable machine'},easy:{n:'Easy day',m:['easy'],d:'Walk and stretch'},
 start:{n:'Beginner circuit',s:30,r:20,x:2,m:['knees','deadbug','crunch','bird','plank'],d:'Needs a mat'},mat:{n:'Cardio belly circuit',s:40,r:20,x:3,m:['knees','climber','bicycle','reverse','side','plank'],d:'Needs a mat'}};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),today=()=>iso(new Date()),dt=s=>new Date(s+'T12:00:00'),nice=(s,o={weekday:'short',day:'numeric',month:'short'})=>s==today()?'Today':dt(s).toLocaleDateString(undefined,o);
let sel='lower',ab='',sets=3,short=false,sound=true,kg={},cat='Hips';
const save=()=>{try{localStorage.abs=JSON.stringify({v:4,sets,short,sound,kg})}catch{}};
const list=k=>{const P=W[k].p;return short?P.filter(g=>g.n!='Quick hip block'&&g!=fin).map(g=>g.kind=='lift'?{...g,m:g.m.slice(0,4)}:g.x==2?{...g,x:1,d:g.d.replace('twice','once')}:g):P};
const circ=k=>k=='easy'?EASY:[S(AB[k].n,'timed',AB[k].m,AB[k])];
let solo=null;const parts=()=>solo?[solo]:ab?circ(ab):list(sel);
/* ---------- Reading the log */
const LOW=new Set(['legcurl','legext','seatcalf','heel','bridge',...W.lower.p[2].m,'goblet','curtsy','abd','stepup']),UP=new Set([...W.upper.p[2].m,'pushup','hammer','inccurl','cablecurl','revcurl','farmer','ohext','trikick','dips','closepush','latraise','frontraise','revfly','facepull','shrug','chestfly','inchest','onerow']),BF=W.belly.p.slice(1,6).flatMap(g=>g.m),BEL=new Set([...W.lower.p[3].m,...W.upper.p[3].m,...BF.filter(x=>x!='incline')]),BELLY=new Set([...BEL].filter(x=>!/^(jack|knees|sqknee|skater|punch)$/.test(x)));
const unit=id=>/walk|minutes/i.test(X[id].reps+X[id].name)&&X[id].walk&&!X[id].carry?'min':/second/.test(X[id].reps)?'s':'r',UN={min:'Minutes',s:'Seconds',r:'Reps'};
const on=(d,id)=>Log.get(`x-${d}-${id}`),fmt=s=>s.min?s.min+' min':s.s?(s.kg?s.kg+' kg × ':'')+s.s+' s':s.kg?`${s.kg} kg × ${s.r}`:`${s.r} reps`;
/* warm-up and stretch moves are kept but marked w, so they never count as training sets */
const real=o=>o?o.sets.filter(s=>!s.w):[],hist4=id=>Log.all().filter(o=>o.t=='x'&&o.ex==id&&real(o).length).map(o=>({...o,sets:real(o)})).sort((a,b)=>a.d<b.d?-1:1);
const kind=d=>{let l=0,u=0,n=0,b=0;for(const o of Log.all())if(o.t=='x'&&o.d==d){const c=real(o).length;n++;if(LOW.has(o.ex))l+=c;if(UP.has(o.ex))u+=c;if(c&&BELLY.has(o.ex))b++}return l||u?(l>=u?'l':'u'):b?'b':n?'o':''};
const addSet=(d,id,s)=>{const o=on(d,id);return Log.put(`x-${d}-${id}`,{t:'x',d,ex:id,sets:[...(o?o.sets:[]),s]})},rmSet=(d,id,i)=>{const o=on(d,id);if(o)Log.put(`x-${d}-${id}`,{...o,sets:o.sets.filter((_,j)=>j!=i)})};
try{const s=JSON.parse(localStorage.abs||'{}');if(s.sets>1&&s.sets<5)sets=s.sets|0;short=!!s.short;sound=s.sound!==false;if(s.kg&&typeof s.kg=='object')for(const k in s.kg)if(X[k]&&+s.kg[k]>0)kg[k]=+s.kg[k]}catch{}
/* open on the list she did not do last */
const lastOf=()=>{const ds=[...new Set(Log.all().filter(o=>o.t=='x').map(o=>o.d))].sort().reverse();for(const d of ds){const k=kind(d);if(k=='l'||k=='u')return[d,k]}return null};
const suggest=()=>{const l=lastOf();return !l||l[1]=='u'?'lower':'upper'};{const k=kind(today());sel=k=='l'?'lower':k=='u'?'upper':k=='b'?'belly':suggest()}
function build(P=parts()){const out=[];
 P.forEach((g,sec)=>{const put=(k,id,s,x={})=>out.push({k,id,s,sec,...x});
  if(g.kind=='cardio'){put('ready',g.m[0],5);put('cardio',g.m[0],g.s)}
  if(g.kind=='timed')for(let r=1;r<=(g.x||1);r++)g.m.forEach((id,i)=>{put(i+r==1?'ready':'rest',id,i+r==1?10:g.r);put('work',id,g.s,{r,of:g.x||1})});
  if(g.kind=='lift')g.m.forEach((id,i)=>{for(let n=1;n<=sets;n++){put(n==1?'setup':'rest',id,n>1?60:solo?10:i?45:30,{n});if(unit(id)=='s')put('work',id,30,{n});else put('set',id,0,{n})}put('rest',id,15,{n:0,last:1})})});return out}
const firstN=id=>+X[id].reps.match(/\d+/)[0],setSecs=id=>firstN(id)*(X[id].len||3500)*(X[id].half?2:1)/1000,mins=q=>Math.round(q.reduce((a,s)=>a+(s.k=='set'?setSecs(s.id):s.s),0)/60);
const amount=id=>{const e=X[id];return e.kind=='lift'?`${sets} sets of ${e.reps}`:e.reps};
const card=id=>`<button class="ex" data-ex="${id}"><i style="${pic(id)}"></i><span><b>${X[id].name}</b><small>${amount(id)}</small></span></button>`;
let hist=0;
const row=(id,key)=>{const t=on(today(),id),h=hist4(id).filter(o=>o.d<today()),l=h[h.length-1],n=real(t).length;return`<button class="mv${n?' ok':''}" data-ex="${id}"><i style="${pic(id)}"></i><span><b>${X[id].name}</b><small>${key?'<span class="key">Key lift</span>, ':''}${amount(id)}</small>${l?`<small>Last: ${fmt(l.sets[l.sets.length-1])}</small>`:''}</span><em>${n?`${n} ${n>1?'sets':'set'} done`:'Start'}</em></button>`};
function home(){const P=list(sel),l=lastOf();
 $('pick').innerHTML=Object.entries(W).map(([k,w])=>`<button data-w="${k}" aria-pressed="${k==sel}">${w.t}<small>${w.s}</small></button>`).join('');
 $('lt').textContent=W[sel].t+(sel=='belly'?'':' and belly');$('sets').hidden=sel=='belly';$('ld').textContent=`About ${mins(build(P))} minutes`+(l&&l[0]!=today()&&l[1]==sel[0]&&(dt(today())-dt(l[0]))/864e5<1.5?`. You did ${sel} body yesterday, so ${sel=='lower'?'upper':'lower'} is better today`:'');
 $('start').textContent='Start workout';$('rn').textContent=sets+' sets';$('short').checked=short;
 const ord=[...P.keys()].sort((a,b)=>(P[b].must||0)-(P[a].must||0));
 $('plan').innerHTML=ord.map(i=>{const g=P[i];return`<section class="part"><div class="ph"><div><h2>${g.n}</h2><p>${g.d}</p></div>${g.kind=='lib'?'':`<button data-from="${i}" aria-label="Start from ${g.n}">Start here</button>`}</div>${g.must?`<div class="must">${g.m.map((id,k)=>row(id,g.kind=='lift'&&k<4)).join('')}</div>`:`<div class="rail">${g.m.map(card).join('')}</div>`}</section>`}).join('')}
const has=(...z)=>e=>e.mz.some(m=>z.includes(m)),MAT=Gear.MAT,CAT={Hips:id=>!MAT.has(id)&&has('hip','glute','inner')(X[id]),Belly:id=>!MAT.has(id)&&has('all','low','up','side')(X[id])&&!/stcat|jack|march|knees$|swing/.test(id),Legs:id=>!MAT.has(id)&&has('quad','ham','calf')(X[id]),'Upper body':id=>!MAT.has(id)&&has('back','chest','delt','bi','tri')(X[id]),'Warm-up':id=>W.lower.p[1].m.concat(W.upper.p[1].m,['toy','heel']).includes(id),Stretch:id=>['squad','sham','scalf','latstr','tristr','stcat','child','flexor','fold','cat'].includes(id),'With a mat':id=>MAT.has(id)};
function lib(){$('chips').innerHTML=Object.keys(CAT).map(c=>`<button data-cat="${c}" aria-pressed="${c==cat}">${c}</button>`).join('');$('lib').innerHTML=IDS.filter(CAT[cat]).map(card).join('');
 $('cir').innerHTML=Object.entries(AB).map(([k,a])=>`<button data-ab="${k}"><i style="${pic(a.m[k=='gym'?1:k=='start'?2:0])}"></i><span>${a.n}<small>${a.d}, ${mins(build(circ(k)))} min</small></span></button>`).join('')}
/* ---------- Muscle map. Each muscle: key, name, note, view angle, camera distance, parts [key, name, note, exercises] */
const BODY=[
 ['glute','Glutes and hips','Shapes your bottom and hips. Powers squats, stairs and walking uphill.',-62,0.98,[['gmx','Main glute','The big lower part. Heavy hip lifts build it best.',['thrust','rdl','sumo','lunge','kick','press_leg']],['gup','Upper glute','The top shelf of your bottom.',['abd','abdm','stepup','curtsy']],['hip','Outer hip','The side of your hip. Keeps your hips level.',['abdm','abd','sidestep','skater']]]],
 ['abs','Belly','Your front ab muscle. It is one long muscle, but different moves work one end harder.',84,0.86,[['up','Upper belly','Works when your ribs curl down.',['cable','stcrunch','crunch','bicycle','bplank']],['low','Lower belly','Works when your hips and knees curl up.',['hanging','btuck','reverse','raise','flutter','knees']]]],
 ['obl','Waist sides','Your obliques. They turn, bend and brace your waist.',42,0.86,[['obl','Obliques','Turning and side bending.',['chop','pallof','sidecr','rtwist','sttwist','side']]]],
 ['bi','Biceps','Front of your upper arm. Bends your elbow.',52,0.66,[['bil','Long head (outer)','Gives the arm its peak. Works most with your elbows behind your body.',['inccurl','curl']],['bis','Short head (inner)','Adds width. Works most with your elbows in front of your body.',['cablecurl','curl']],['brach','Brachialis (underneath)','Sits under the biceps and pushes it up. A thumbs-up or palms-down grip works it more.',['hammer','revcurl']]]],
 ['tri','Triceps','Back of your upper arm. It makes up most of your arm, so it matters most for a firm look.',-42,0.66,[['til','Long head (inner back)','The largest head. Works most with your arms overhead.',['ohext','trikick']],['tia','Lateral head (outer back)','The outside of your arm.',['pushdown','closepush','dips']],['tim','Medial head (near the elbow)','Works in every elbow-straightening move.',['pushdown','trikick','closepush']]]],
 ['delt','Shoulders','Lifts your arms. Rounder shoulders also make your waist look smaller.',38,0.74,[['df','Front','Works in every press.',['ohp','frontraise','inchest']],['ds','Side','Gives the round shape.',['latraise','ohp']],['dr','Rear','The back of your shoulder. Helps your posture.',['revfly','facepull','yraise']]]],
 ['chest','Chest','Pushes things away from you.',72,0.78,[['chu','Upper chest','Works most on an incline bench.',['inchest','closepush']],['chm','Middle and lower chest','The main part.',['chest','chestfly','pushup','wallpush']]]],
 ['back','Back','Pulls things towards you and holds you upright.',-74,0.86,[['lat','Lats (sides)','The wide part that gives a V shape.',['pulldown','onerow','row']],['trm','Middle back','Between your shoulder blades. Stops rounded shoulders.',['row','facepull','revfly','yraise']],['tru','Upper traps','From your neck to your shoulders.',['shrug','farmer']],['low_b','Lower back','Keeps your back straight when you lift.',['rdl','hinge','bird','bridge']]]],
 ['quad','Front thighs','Your quads. They straighten your knees.',70,0.96,[['qrf','Middle','Runs from your hip to your knee.',['legext','goblet','lunge']],['qvl','Outer','The outer curve of your thigh.',['press_leg','goblet','lunge']],['qvm','Inner, above the knee','The teardrop. Helps keep your knee steady.',['legext','stepup','press_leg']]]],
 ['ham','Back thighs','Your hamstrings. They bend your knees and push your hips forward.',-74,0.96,[['hbf','Outer','Strongest in hip hinges and curls.',['rdl','legcurl','thrust']],['hsm','Inner','Works most in leg curls.',['legcurl','rdl','bridge']]]],
 ['add','Inner thighs','Pulls your legs together and helps you out of a wide squat.',84,0.92,[['add','Adductors','Wide stances work these most.',['sumo','sidel','goblet']]]],
 ['calf','Calves','Lifts your heels when you walk, run and jump.',-66,0.86,[['gas','Upper calf','The round part. Works most with straight knees.',['heel','incline','jack']],['sol','Lower calf','Under the round part. Works most with bent knees.',['seatcalf']]]],
 ['fore','Forearms','Your grip and wrist muscles.',36,0.7,[['fob','Top side','Works with palms down.',['revcurl','hammer']],['fof','Palm side','Closes your hand. Grows from holding heavy weights.',['farmer','hanging','rdl']]]]];
Object.defineProperty(X,'body',{enumerable:false,value:{name:'Body',map:1,side:1,mz:[],cam:62,reps:'',how:[],bad:[],easy:'',fz:.12,to:12,base:{h:[200,118],t:-90,u:-89.5,n:-89,L:[90,90,0],R:[90,90,0],A:null,B:null,AO:30,BO:30},f:[['','',1800,0,1,{}],['','',1800,0,1,{u:-88.6,AO:31.5,BO:31.5}]]}});
const exOf=b=>[...new Set(b[5].flatMap(p=>p[3]))],BODYEX=new Set(BODY.flatMap(exOf)),grp=k=>BODY.find(b=>b[0]==k),owner=p=>BODY.find(b=>b[5].some(q=>q[0]==p));let mus='',part='';
const wkSets=ids=>{const m=dt(today());m.setDate(m.getDate()-(m.getDay()+6)%7);const f=iso(m);return Log.all().reduce((n,o)=>n+(o.t=='x'&&o.d>=f&&o.d<=today()&&ids.includes(o.ex)&&!(X[o.ex].walk&&!X[o.ex].carry)?real(o).length:0),0)};
$('mus').innerHTML=BODY.map(b=>`<button data-m="${b[0]}">${b[1]}</button>`).join('');
function sheet(){if(!mus)return;const b=grp(mus),ps=b[5].filter(p=>!part||p[0]==part),n=wkSets(exOf(b));$('shn').textContent=b[1];$('shd').textContent=b[2];$('pinb').textContent=part&&b[5].length>1?b[5].find(p=>p[0]==part)[1]:b[1];
 $('pts').hidden=b[5].length<2;$('pts').innerHTML=`<button data-p="" aria-pressed="${!part}">All</button>`+b[5].map(p=>`<button data-p="${p[0]}" aria-pressed="${p[0]==part}">${p[1]}</button>`).join('');
 $('shl').innerHTML=ps.map(p=>`${b[5].length>1?`<h3>${p[1]}</h3>`:'<h3>Exercises</h3>'}<p>${p[2]}</p><div class="must">${p[3].map(id=>row(id)).join('')}</div>`).join('')+`<div class="goal"><div><i style="width:${Math.min(100,n*10)}%"></i></div><span>${n} ${n==1?'set':'sets'} this week. ${n>=10?'You have reached 10.':'Aim for about 10.'}</span></div>`;
 $('shl').querySelectorAll('.mv').forEach((q,i)=>q.style.animationDelay=Math.min(i,6)*.045+'s')}
const aim=()=>{const b=grp(mus);if(b)Stage.focus(part?[part]:b[5].map(p=>p[0]),b[3],part?b[4]*.88:b[4]);else Stage.focus(null)};
function muscle(k,p=''){mus=k;part=p;$('body').classList.toggle('open',!!k);$('sheet').classList.remove('full');if(k){sheet();$('shl').scrollTop=0;$('pts').scrollLeft=0}aim()}
const shut=()=>{const k=mus;muscle('');if(k)$('mus').querySelector(`[data-m=${k}]`)?.focus({preventScroll:true})};
$('mus').onclick=e=>{const b=e.target.closest('[data-m]');if(b){muscle(b.dataset.m);$('shx').focus({preventScroll:true})}};$('shx').onclick=shut;$('exp').onclick=()=>$('sheet').classList.toggle('full');
$('pts').onclick=e=>{const b=e.target.closest('[data-p]');if(b){part=b.dataset.p;sheet();$('shl').scrollTop=0;aim();$('pts').querySelector(`[data-p="${part}"]`).focus({preventScroll:true})}};
/* first tap opens the whole muscle; a second tap on it picks the exact part */
Stage.onTap(p=>{if(!p)return mus&&shut();const b=owner(p);if(b)muscle(b[0],b[0]==mus&&b[5].length>1&&p!=part?p:'')});
addEventListener('keydown',e=>{if(e.key=='Escape'&&page=='body'&&!mode&&mus)shut()});
{let y=null;const g=$('grab');g.onpointerdown=e=>{if(!e.target.closest('#shx'))y=e.clientY};g.onpointerup=e=>{if(y==null)return;const d=e.clientY-y;y=null;if(d>50)$('sheet').classList.contains('full')?$('sheet').classList.remove('full'):shut();else if(d<-40)$('sheet').classList.add('full')};g.onpointercancel=()=>y=null}
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>Stage.turn(+b.dataset.t));
$('fit').onclick=()=>Stage.whole();$('bstage').ondblclick=()=>Stage.whole();let scanned=false;function drawBody(now){const w=innerWidth>=820,l=innerHeight<=480,H=$('body').clientHeight,Wd=$('body').clientWidth,sh=$('sheet'),full=sh.classList.contains('full'),side=w||l,free=mus?side?{l:0,t:14,r:Wd-sh.offsetLeft,b:14}:{l:0,t:14,r:0,b:full?H*.56:H-sh.offsetTop+4}:{l:0,t:w?18:l?10:78,r:l?70:0,b:H-$('mus').offsetTop+8};/* roomy screens keep her whole body and face in view */free.whole=!mus||side&&H>=520;const q=Stage.body(now,free);$('fit').hidden=!Stage.zoomed();if(!q)return;const p=$('pin'),r=q.x<$('pinb').offsetWidth+46;p.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`;p.classList.toggle('r',r)}
const home3d=()=>{if(page=='body'){Stage.mount($('bstage'));aim();if(!scanned){scanned=true;Stage.scan()}}else Stage.mount($('hero'))};
let mode='',cur='thrust',play=true,anim=0,slow=false,other=false,ids=[],steps=[],si=0,left=0,lastS=0,half=false,pace='';
let page='body';
const go=(p,push)=>{page=['body','today','exercises','tracker','guide'].includes(p)?p:'body';for(const k of['body','today','exercises','tracker','guide'])$(k).hidden=k!=page;document.querySelectorAll('[data-go]').forEach(b=>b.dataset.go==page?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(page=='tracker')track();if(page=='body')sheet();if(!mode)home3d();if(push){try{location.hash=page}catch{}scrollTo(0,0)}};
addEventListener('hashchange',()=>go(location.hash.slice(1)));
$('pick').onclick=e=>{const b=e.target.closest('[data-w]');if(b){sel=b.dataset.w;hist=0;home();$('pick').querySelector(`[data-w=${sel}]`).focus()}};$('short').onchange=e=>{short=e.target.checked;save();home()};
const bump=d=>{sets=Math.min(4,Math.max(2,sets+d));save();home();lib()};$('rm').onclick=()=>bump(-1);$('rp').onclick=()=>bump(1);
/* ---------- Sound */
let ac;const arm=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}};
const beep=(f,l=.12)=>{if(!sound||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.25,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+l);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+l)}catch{}};
const say=t=>{if(!sound)return;try{speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(t))}catch{}},hush=()=>{try{speechSynthesis.cancel()}catch{}};
let lock;const wake=async on=>{try{if(on)lock=await navigator.wakeLock.request('screen');else{await lock?.release();lock=null}}catch{}};
/* ---------- Player: learn (one move), work (whole session or one exercise), done */
const put=(n,t)=>{if($(n).textContent!=t)$(n).textContent=t};
const mm=s=>s>59?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):''+s,li=a=>a.map(x=>`<li>${x}</li>`).join('');
const text=e=>`<h3>How to do it</h3><ol>${li(e.how)}</ol><h3>Avoid</h3><ul>${li(e.bad)}</ul><h3>Make it easier</h3><p>${e.easy}</p>`;
const walk=(id,t)=>id=='easy'?'Easy pace, able to chat':id=='incline'?(t<420?'5 km/h, about 5% incline':'Slow down, bring it flat'):t<120?'Easy: 4 km/h, flat':t<480?'Brisk: 5 to 5.5 km/h, 3 to 5% incline':'Slow down: 3.5 km/h, flat';
function show(){if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0;Stage.mount($('big'))}
const turn=v=>{other=v;Stage.side(v);$('other').setAttribute('aria-pressed',v)};
function set3d(id){cur=id;anim=0;const e=X[id];Stage.draw(id,0);turn(false);$('other').hidden=!e.half;$('other').textContent=/arm|tristr/.test(id)?'Other arm':/chop|pallof|sidecr/.test(id)?'Other side':'Other leg'}
/* ---------- Logging inside the player */
let restEnd=0,saved=null,sess=null,goal={},reps=0,said=0;const val=(n,hi)=>{const v=parseFloat(String($(n).value).replace(',','.'));return v>0&&v<=hi?Math.round(v*10)/10:0};
const LIM={min:600,s:3600,r:500},cap=()=>LIM[unit(cur)],warmG=g=>/Warm|Stretch|Loosen/.test(g.n);
/* the set just saved can be corrected while resting */
const fixing=()=>mode=='work'&&steps[si].k=='rest'&&steps[si].n!=null&&saved&&saved.ex==cur;
function panel(fresh){const e=X[cur],s=mode=='work'?steps[si]:null,ok=mode=='learn'?(e.kind=='lift'||BEL.has(cur)||BODYEX.has(cur)||e.walk):s&&s.n!=null;$('lg').hidden=!ok;if(!ok)return;const u=unit(cur),t=on(today(),cur),h=hist4(cur).filter(o=>o.d<today()),l=h[h.length-1],now=real(t),p=now.length?now[now.length-1]:l&&l.sets[l.sets.length-1],fx=fixing();
 $('kl').hidden=u=='min'||/push$|pushup|closepush/.test(cur)||!(e.kind=='lift'||/cable|chop|pallof/.test(cur));$('two').style.gridTemplateColumns=$('kl').hidden?'1fr':'';$('rl').textContent=fx?UN[u]+' done':mode=='work'?UN[u]+' to do':UN[u];
 if(fresh){const q=fx&&on(today(),cur)?.sets[saved.i];$('kv').value=q?q.kg||'':kg[cur]||(p&&p.kg)||'';$('qv').value=q?q[u]||'':goal[cur]||(mode=='work'&&u=='s'?30:p&&p[u]&&p[u]>=firstN(cur)?p[u]:firstN(cur))}
 $('sv').hidden=mode=='work';$('sv').textContent=u=='min'?'Save a walk by hand':'Save a set by hand';$('ss').innerHTML=t?t.sets.map((q,i)=>q.w?'':`<button data-rm="${i}" aria-label="Remove set ${i+1}, ${fmt(q)}">${fmt(q)}</button>`).join(''):'';
 $('last').textContent=fx?'Saved. Change the numbers above if you did something different.':l?`Last time, ${nice(l.d)}: ${l.sets.map(fmt).join(', ')}`:now.length?'':'Nothing logged yet. Start light and set your weight above.'}
const weightNow=()=>{const w=$('kl').hidden?0:val('kv',500);if(w){kg[cur]=w;save()}return w};
const logNow=()=>{const u=unit(cur),q=val('qv',cap());if(!q){$('qv').focus();return false}const w=weightNow();addSet(today(),cur,w?{[u]:q,kg:w}:{[u]:q});return true};
/* automatic saving during a workout */
function keepSet(o){const id=cur,s=steps[si];if(s.n!=null){const w=weightNow();if(w)o.kg=w}const t=on(today(),id),i=t?t.sets.length:0;if(addSet(today(),id,o)){saved={ex:id,i};if(!o.w&&!o.min)sess.sets++;sess.ex.add(id)}}
function changed(which){const u=unit(cur);if(fixing()){const t=on(today(),cur),q=val('qv',cap()),w=$('kl').hidden?0:val('kv',500);if(t&&t.sets[saved.i]&&q){const n={[u]:q};if(w){n.kg=w;kg[cur]=w;save()}Log.put(`x-${today()}-${cur}`,{...t,sets:t.sets.map((s,i)=>i==saved.i?n:s)})}}else if(which=='k'){const w=val('kv',500);if(w)kg[cur]=w;else delete kg[cur];save()}else if(val('qv',cap())){goal[cur]=val('qv',cap());if(mode=='work'&&steps[si].k=='set')counter()}}
$('kv').oninput=()=>changed('k');$('qv').oninput=()=>changed('q');
$('sv').onclick=()=>{arm();if(!logNow())return;beep(880,.2);if(unit(cur)!='min')restEnd=performance.now()+60000;panel()};$('rx').onclick=()=>{restEnd=0;$('rest').hidden=true};
$('ss').onclick=e=>{const b=e.target.closest('[data-rm]');if(b){rmSet(today(),cur,+b.dataset.rm);saved=null;panel()}};
const nud=(n,d,hi)=>{$(n).value=Math.min(hi,Math.max(0,(val(n,hi)||0)+d))||'';changed(n=='kv'?'k':'q')};$('km').onclick=()=>nud('kv',-1,500);$('kp').onclick=()=>nud('kv',1,500);const qs=()=>unit(cur)=='s'?5:1;$('qm').onclick=()=>nud('qv',-qs(),3600);$('qp').onclick=()=>nud('qv',qs(),3600);
function learn(id){mode='learn';show();set3d(id);const e=X[id],i=ids.indexOf(id);$('nm').textContent=e.name;$('st').textContent=amount(id);$('time').textContent='';$('txt').innerHTML=text(e);$('pos').textContent=`${i+1} of ${ids.length}`;$('pb').style.width=(i+1)/ids.length*100+'%';restEnd=0;labels();panel(1)}
/* one exercise on its own: get ready, then every set counted, saved and rested */
function alone(id){const e=X[id],u=unit(id),tr=e.kind=='lift'||BEL.has(id)||BODYEX.has(id),nm=e.name;if(u=='min')return S(nm,'cardio',[id],{s:firstN(id)*60});if(tr)return S(nm,'lift',[id]);const m=e.reps.match(/(\d+)( to (\d+))?/),s=u!='s'?30:m[3]?30:+m[1]*(/each/.test(e.reps)&&e.half?2:1);return S(nm,'timed',[id],{s,r:20,x:1,soft:1})}
function begin(sec=0){arm();steps=build();saved=null;sess={t:Date.now(),sets:0,ex:new Set()};mode='work';restEnd=0;play=true;slow=false;wake(true);show();step(steps.findIndex(s=>s.sec==sec))}
function step(i){si=i;const s=steps[i],P=parts();
 if(!s){mode='done';play=true;set3d('jack');wake(false);$('time').textContent='';$('st').textContent=solo?solo.n:'Workout complete';$('nm').textContent='Well done!';$('pos').textContent='';$('pb').style.width='100%';
  $('txt').innerHTML=`<p style="margin-top:10px;font-weight:600;color:#fff">${sess.ex.size?`${sess.sets?`${sess.sets} ${sess.sets==1?'set':'sets'} and `:''}${sess.ex.size} ${sess.ex.size==1?'exercise':'exercises'} saved in ${Math.max(1,Math.round((Date.now()-sess.t)/6e4))} min. You can see and change them in the Tracker tab.`:'Nothing was saved this time.'}</p>`+'<p style="margin-top:10px">Drink some water and have protein with your next meal. '+(solo||ab||sel=='belly'?'':`Next time, do ${sel=='lower'?'upper':'lower'} body.`)+'</p>';say(solo?'All done. Saved.':'Workout complete. Well done.');labels();return}
 if(cur!=s.id||!Stage.ok||si==0)set3d(s.id);else turn(false);if(s.k=='work'&&s.n)s.s=goal[s.id]||30;left=s.s;lastS=s.s;half=false;play=true;pace='';reps=said=0;anim=0;const e=X[cur],g=P[s.sec];$('nm').textContent=e.name;
 $('st').textContent={ready:'Get ready',cardio:'Treadmill',work:s.n?`Set ${s.n} of ${sets}`:'Go',rest:s.last?`All ${sets} sets saved`:s.n?`Set ${s.n-1} saved. Rest, then set ${s.n}`:'Up next',setup:'Set up your weight. Up next',set:`Set ${s.n} of ${sets}`}[s.k];
 $('time').textContent=s.k=='set'?'0':mm(s.s);$('pos').textContent=g.n+(s.of>1?`, ${s.r} of ${s.of}`:'');$('txt').innerHTML=text(e);
 if(s.k=='work'||s.k=='set'||s.k=='cardio'){beep(880,.4);if(s.k!='cardio')say(s.n?`Set ${s.n}. ${s.n==1?e.name:'Go'}`:e.name)}
 else say({ready:'Get ready. ',rest:s.last?'All sets saved. Well done.':s.n?'Saved. Rest.':'Next. ',setup:'Set up your weight. '}[s.k]+(s.k=='rest'&&s.n!=null?'':e.name));labels();panel(1);if(s.k=='set')counter();$('dlg').scrollTop=0}
/* rep counter: one full loop of her movement is one rep */
const side2=id=>/onerow|arm|tristr/.test(id)?'arm':/chop|pallof|sidecr|rtwist|side$/.test(id)?'side':'leg',perSide=()=>X[cur].half||/each/.test(X[cur].reps);
function counter(){const n=val('qv',500)||firstN(cur),h=X[cur].half;put('time',String(h&&reps>=n?reps-n:reps));put('unit',`of ${n} reps${h?(reps>=n?', other ':', first ')+side2(cur):perSide()?' each '+side2(cur):''}`)}
function count(){const n=val('qv',500)||firstN(cur),h=X[cur].half,all=h?n*2:n;reps=Math.min(all,Math.floor(anim/X[cur].len));if(reps!=said){said=reps;counter();if(reps>=all){keepSet({r:n});beep(980,.35);return step(si+1)}if(h&&reps==n){turn(true);beep(700,.3);say('Switch '+side2(cur)+'s')}else{beep(620,.06);say(String(h&&reps>n?reps-n:reps))}}$('pb').style.width=(si+Math.min(1,anim/X[cur].len/all))/steps.length*100+'%'}
/* ending early still saves what was done */
function early(){const s=steps[si];if(s.k=='set'){const n=val('qv',500)||firstN(cur);if(reps)keepSet({r:Math.min(reps,n)})}else if(s.k=='work'||s.k=='cardio'){const d=Math.round(s.s-left);if(s.k=='cardio'?d>=60:d>=10)keepSet(s.k=='cardio'?{min:Math.floor(d/60)}:doneOf(s,d))}}
const doneOf=(s,d)=>{const g=parts()[s.sec];return warmG(g)||g.soft?{s:d,w:1}:{s:d}};
function startText(){const g=alone(cur);return g.kind=='cardio'?`Start ${g.s/60} min`:g.kind=='lift'||g.x>1?`Start ${sets} sets`:`Start ${g.s} seconds`}
function labels(){const w=mode=='work',k=w?steps[si].k:'';if(k!='set')$('unit').textContent='';$('pl').textContent=mode=='done'?'Finish':mode=='learn'?startText():play?'Pause':'Resume';
 $('opt').textContent=sound?'Sound on':'Sound off';$('opt').style.visibility=w?'':'hidden';$('slow').textContent=slow?'Normal':w?'Slower':'Slow';$('pz').hidden=mode!='learn';$('pz').textContent=play?'Pause':'Play';$('nx').textContent=w?(k=='set'||k=='work'||k=='cardio'?'End early':k=='rest'||k=='setup'||k=='ready'?'Skip':'Next'):'Next';$('pv').hidden=$('nx').hidden=mode=='done';$('pl').style.gridColumn=mode=='done'?'1/-1':'';panel()}
const move=d=>{if(mode=='learn')return learn(ids[(ids.indexOf(cur)+d+ids.length)%ids.length]);if(d>0){early();step(si+1)}else step((steps[si].k=='set'?anim>4000:steps[si].s-left>3)?si:Math.max(0,si-1))};
$('nx').onclick=()=>move(1);$('pv').onclick=()=>move(-1);$('pl').onclick=()=>{if(mode=='done')return $('dlg').close();if(mode=='learn'){solo=alone(cur);return begin(0)}play=!play;labels()};$('pz').onclick=()=>{play=!play;labels()};
$('opt').onclick=()=>{sound=!sound;save();if(!sound)hush();labels()};$('slow').onclick=()=>{slow=!slow;labels()};$('other').onclick=()=>turn(!other);
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>Stage.view(+b.dataset.v));
$('x').onclick=()=>$('dlg').close();$('dlg').addEventListener('close',()=>{mode='';ab='';solo=null;goal={};play=true;restEnd=0;Stage.side(false);wake(false);hush();home3d()});
$('start').onclick=()=>{ab='';begin(0)};
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;if(b=q('[data-go]'))return go(b.dataset.go,1);if(b=q('[data-from]')){ab='';return begin(+b.dataset.from)}if(b=q('[data-ab]')){ab=b.dataset.ab;return begin(0)}if(b=q('[data-cat]')){cat=b.dataset.cat;return lib()}
 if(b=q('[data-ex]')){ids=[...new Set([...b.closest('main').querySelectorAll('[data-ex]')].map(n=>n.dataset.ex))];play=!still;slow=false;solo=null;learn(b.dataset.ex)}});
/* a locked phone pauses short timers; treadmill time keeps counting */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!mode)home();if(mode!='work')return;if(document.hidden){if(steps[si].k!='cardio'){play=false;labels()}}else wake(true)});
/* ---------- Tracker */
let mo=today().slice(0,7),pickd=today();
function track(){const T=today(),all=Log.all(),mon=dt(T);mon.setDate(mon.getDate()-(mon.getDay()+6)%7);const wk=[];for(let i=0;i<7;i++){wk.push(iso(mon));mon.setDate(mon.getDate()+1)}
 const k=wk.map(kind),mc=[...new Set(all.filter(o=>o.t=='x'&&o.d.startsWith(T.slice(0,7))).map(o=>o.d))].length;
 $('stats').innerHTML=[[k.filter(x=>x=='l').length,'Lower this week'],[k.filter(x=>x=='u').length,'Upper this week'],[wk.filter(d=>[...BELLY].some(id=>real(on(d,id)).length)).length,'Days with belly work this week'],[mc,mc==1?'Day this month':'Days this month']].map(([n,t])=>`<div><b>${n}</b><span>${t}</span></div>`).join('');
 const l=lastOf(),sg=suggest();$('next').textContent=!l?'Start with lower body, your main goal. Log your first set and it shows up here.':l[0]==T?`${l[1]=='l'?'Lower':'Upper'} body logged today. Next time, do ${sg} body.`:`Last: ${l[1]=='l'?'lower':'upper'} body, ${nice(l[0])}. Next, do ${sg} body.`;
 /* month */
 const f=dt(mo+'-01'),off=(f.getDay()+6)%7,n=new Date(f.getFullYear(),f.getMonth()+1,0).getDate();$('mt').textContent=f.toLocaleDateString(undefined,{month:'long',year:'numeric'});$('mn').disabled=mo>=T.slice(0,7);$('mn').style.opacity=$('mn').disabled?.3:1;
 $('cal').innerHTML=['M','T','W','T','F','S','S'].map(d=>`<span>${d}</span>`).join('')+'<i></i>'.repeat(off)+Array.from({length:n},(_,i)=>{const d=mo+'-'+String(i+1).padStart(2,'0'),c=kind(d);return`<button data-d="${d}" class="${c}" aria-pressed="${d==pickd}" ${d>T?'disabled':''} aria-label="${nice(d)}${c?', '+{l:'lower body',u:'upper body',b:'belly',o:'other exercise'}[c]:''}">${i+1}<small>${{l:'Low',u:'Up',b:'Belly',o:'•'}[c]||''}</small></button>`}).join('');
 /* one day */
 $('dt').textContent=nice(pickd,{weekday:'long',day:'numeric',month:'long'});const ds=all.filter(o=>o.t=='x'&&o.d==pickd).sort((a,b)=>IDS.indexOf(a.ex)-IDS.indexOf(b.ex));
 const wu=ds.filter(o=>!real(o).length);$('de').innerHTML=ds.length?ds.filter(o=>real(o).length).map(o=>`<div class="ent"><b>${X[o.ex].name}</b><div class="sets">${o.sets.map((s,i)=>s.w?'':`<button data-del="${o.ex}" data-i="${i}" aria-label="Remove ${fmt(s)}">${fmt(s)}</button>`).join('')}</div></div>`).join('')+(wu.length?`<div class="ent"><b>Warm-up and stretch</b><p class="mute">${wu.map(o=>X[o.ex].name).join(', ')}</p></div>`:''):'<p class="mute">Nothing logged on this day.</p>';
 /* measurements: one small chart each, because they sit at different levels */
 const M=all.filter(o=>o.t=='m').sort((a,b)=>a.d<b.d?-1:1);$('ms').innerHTML=[['waist','Waist','cm'],['hips','Hips','cm'],['weight','Weight','kg']].map(([k,t,u])=>{const p=M.filter(o=>o[k]);if(!p.length)return`<div><p>${t}</p><p>No entry yet</p></div>`;const a=p[0][k],z=p[p.length-1][k],c=Math.round((z-a)*10)/10;return`<div><p>${t}</p><b>${z} ${u}</b><span>${p.length<2?'':c==0?'no change':(c<0?'down ':'up ')+Math.abs(c)+' '+u}</span>${p.length>1?`<svg data-k="${k}" role="img" aria-label="${t} from ${a} to ${z} ${u}"></svg><p data-tip="${k}">Since ${nice(p[0].d)}</p>`:'<p>Add another in two weeks to see the change</p>'}</div>`}).join('');
 document.querySelectorAll('#ms svg').forEach(s=>line(s,M.filter(o=>o[s.dataset.k]),s.dataset.k));
 $('ml').innerHTML=M.length?`<table class="pr" style="margin-top:12px"><tr><th>Date</th><th>Waist</th><th>Hips</th><th>Weight</th><th></th></tr>${[...M].reverse().map(o=>`<tr><td>${nice(o.d,{day:'numeric',month:'short'})}</td><td>${o.waist||'–'}</td><td>${o.hips||'–'}</td><td>${o.weight||'–'}</td><td><button data-md="${o.d}" aria-label="Remove ${nice(o.d)}" style="width:44px;color:#ffb3c1;font-size:20px">×</button></td></tr>`).join('')}</table>`:'';
 /* strength: best set on the first day against the latest */
 const R=IDS.map(id=>[id,hist4(id).map(o=>Math.max(...o.sets.map(s=>s.kg||0))).filter(Boolean)]).filter(q=>q[1].length);
 $('prs').innerHTML=R.length?`<table class="pr"><tr><th>Exercise</th><th>First</th><th>Latest</th><th>Best</th></tr>${R.map(([id,v])=>`<tr><td>${X[id].name}</td><td>${v[0]} kg</td><td>${v[v.length-1]} kg</td><td>${Math.max(...v)} kg</td></tr>`).join('')}</table>`:'<p class="mute">Log a set with a weight and your progress shows here.</p>';
 $('where').textContent={cloud:'Saved to your Claude account and on this phone.',retry:'Saved on this phone. It will copy to your Claude account when the connection is back.',phone:'Saved in this browser on this phone. Copy your data now and then, because clearing the browser deletes it.'}[Log.state()]}
function line(s,p,k){const w=s.clientWidth||240,h=120,x0=6,x1=w-6,t=p.map(o=>+dt(o.d)),v=p.map(o=>o[k]);let lo=Math.min(...v),hi=Math.max(...v);const g=Math.max(1,(hi-lo)*.15);lo-=g;hi+=g;const X1=i=>x0+(x1-x0)*(t[i]-t[0])/(t[t.length-1]-t[0]),Y=q=>20+(h-32)*(1-(q-lo)/(hi-lo)),n=p.length-1;s.setAttribute('viewBox',`0 0 ${w} ${h}`);
 s.innerHTML=`<path d="M0 ${h-6}H${w}" stroke="#2c3040"/><path d="M${v.map((q,i)=>X1(i).toFixed(1)+' '+Y(q).toFixed(1)).join('L')}" fill="none" stroke="#ff4467" stroke-width="2" stroke-linejoin="round"/><path class="cx" d="" stroke="#a7acc0"/>${v.map((q,i)=>`<circle cx="${X1(i).toFixed(1)}" cy="${Y(q).toFixed(1)}" r="${i==n||i==0?4.5:3}" fill="#ff4467" stroke="#1a1c25" stroke-width="2"/>`).join('')}<text x="${x0}" y="${(Y(v[0])-10).toFixed(1)}">${v[0]}</text>`;
 const tip=document.querySelector(`[data-tip=${k}]`),base=tip.textContent,u=k=='weight'?'kg':'cm';s.onpointermove=s.onpointerdown=e=>{const b=s.getBoundingClientRect(),q=(e.clientX-b.left)/b.width*w;let i=0;v.forEach((_,j)=>{if(Math.abs(X1(j)-q)<Math.abs(X1(i)-q))i=j});s.querySelector('.cx').setAttribute('d',`M${X1(i)} 8V${h-6}`);tip.textContent=`${nice(p[i].d)}: ${v[i]} ${u}`};s.onpointerleave=()=>{s.querySelector('.cx').setAttribute('d','');tip.textContent=base}}
const step1=d=>{const f=dt(mo+'-01');f.setMonth(f.getMonth()+d);mo=iso(f).slice(0,7);track()};$('mp').onclick=()=>step1(-1);$('mn').onclick=()=>step1(1);
$('cal').onclick=e=>{const b=e.target.closest('[data-d]');if(b){pickd=b.dataset.d;track();$('cal').querySelector(`[data-d="${pickd}"]`).focus({preventScroll:true})}};
$('de').onclick=e=>{const b=e.target.closest('[data-del]');if(b)rmSet(pickd,b.dataset.del,+b.dataset.i)};
$('ax').innerHTML=[['Lower body',W.lower.p[2].m],['Upper body',W.upper.p[2].m],['Belly fat burner',[...BEL]],['Walking',['tread','incline','easy']],['More for legs and hips',['goblet','curtsy','abd','stepup','legcurl','legext','heel','seatcalf','sidel']],['More for upper body',['hammer','inccurl','cablecurl','revcurl','ohext','trikick','dips','closepush','latraise','frontraise','revfly','facepull','shrug','chestfly','inchest','onerow','pushup','farmer']]].map(([n,m])=>`<optgroup label="${n}">${m.map(id=>`<option value="${id}">${X[id].name}</option>`).join('')}</optgroup>`).join('');
const axs=()=>{const u=unit($('ax').value);$('arl').textContent=UN[u];$('akl').hidden=u!='r'};$('ax').onchange=axs;axs();
$('addf').onsubmit=e=>{e.preventDefault();const id=$('ax').value,u=unit(id),q=val('ar',3600),w=u=='r'?val('ak',500):0;if(!q){$('ar').focus();return}addSet(pickd,id,w?{[u]:q,kg:w}:{[u]:q})};
$('md').value=$('md').max=today();$('mf').onsubmit=e=>{e.preventDefault();const d=$('md').value,o={t:'m',d};if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>today()){$('mm').textContent='Choose today or an earlier date.';return}for(const[i,k,h]of[['mw','waist',300],['mh','hips',300],['mk','weight',400]]){const q=val(i,h);if(q)o[k]=q}if(!(o.waist||o.hips||o.weight)){$('mm').textContent='Enter at least one number.';return}const old=Log.get('m-'+d);$('mm').textContent=Log.put('m-'+d,{...old,...o})?'Saved.':'Could not save on this phone. Copy your data below.';for(const i of['mw','mh','mk'])$(i).value=''};
$('ml').onclick=e=>{const b=e.target.closest('[data-md]');if(b)Log.del('m-'+b.dataset.md)};
$('cp').onclick=async()=>{const t=Log.dump();try{await navigator.clipboard.writeText(t);$('bm').textContent='Copied. Paste it into your notes or a message to yourself.'}catch{$('bk').hidden=false;$('bt').value=t;$('bt').select();$('bm').textContent='Copy the text in the box.'}};
$('rs').onclick=()=>{$('bk').hidden=false;$('bt').value='';$('bt').focus()};$('bg').onclick=()=>{try{const n=Log.load($('bt').value);$('bm').textContent=n?`Loaded ${n} ${n>1?'entries':'entry'}.`:'Nothing new to add.'}catch{$('bm').textContent='That does not look like copied tracker data.'}};
/* ---------- Loop */
let prev=performance.now(),tour='';
function tick(now){requestAnimationFrame(tick);const real=Math.max(0,now-prev),dt=Math.min(100,real);prev=now;
 if(mode){if(restEnd){const c=Math.ceil((restEnd-now)/1000),t=c>0?`Rest ${c} s`:'Ready for the next set';if($('rt').textContent!=t){$('rt').textContent=t;if(c>0&&c<4)beep(520);if(c==0){beep(880,.4);say('Next set')}}$('rest').hidden=false;$('rx').textContent=c>0?'Skip rest':'Hide'}else if(!$('rest').hidden)$('rest').hidden=true;if(play)anim+=dt*(slow?mode=='work'?.65:.4:1);const q=Stage.draw(cur,anim,{lift:.004,pad:1.17})||X[cur].f[0],s=mode=='work'?steps[si]:null,cd=s&&s.k=='cardio',cue=cd?walk(s.id,s.s-left):q[0];
  put('cue',cue);put('br',cd?'':q[1]);if(cd&&pace!=cue){pace=cue;say(cue.replace('km/h','kilometres per hour').replace('%',' percent'));beep(700,.3)}
  if(s&&s.k=='set'){if(play)count()}else if(s&&play){left-=real/1000;const c=Math.max(0,Math.ceil(left));if(c!=lastS){lastS=c;$('time').textContent=mm(c);if(c<4&&c>0)beep(520)}
   if(X[cur].half&&s.k=='work'&&!half&&left<=s.s/2){half=true;turn(true);beep(700,.3);say('Switch sides');$('st').textContent='Switch sides'}
   $('pb').style.width=(si+1-Math.max(0,left)/s.s)/steps.length*100+'%';if(left<=0){if(s.k=='cardio')keepSet({min:Math.round(s.s/60)});if(s.k=='work')keepSet(doneOf(s,s.s));step(si+1)}}
 }else if(page=='body'&&!document.hidden){drawBody(now)}else if(page=='today'&&scrollY<innerHeight*.8&&!document.hidden){const P=list(sel),m=sel=='belly'?['sqknee','stcrunch','skater','btuck','rtwist','sidecr']:P.find(g=>g.kind=='lift').m,T=7000;if(!still)hist+=dt;const id=m[Math.floor(hist/T)%m.length];if(id!=tour)$('now').textContent=X[tour=id].name;Stage.draw(id,still?X[id].f[0][2]:hist%T,{pad:1.06})}}
document.documentElement.style.setProperty('--th',`url(${window.THUMBS||'thumbs.webp'})`);
if(!Stage.ok){for(const n of['hero','big'])$(n).innerHTML='<p style="padding:90px 20px;text-align:center">This browser can’t show the 3D demo. The written steps and timer still work.</p>'}
home();lib();Log.on(()=>{home();if(page=='body')sheet();if(page=='tracker')track();if(mode)panel()});go(location.hash.slice(1));requestAnimationFrame(tick);
/* keep a running session through a page update */
try{const h=window.claude?.hot;h?.snapshot?.(()=>mode=='work'?{si,left,sel,ab,sets,short,solo}:{});const back=d=>{if(d&&d.si>=0){({sel,ab,sets,short}=d);solo=d.solo||null;sess={t:Date.now(),sets:0,ex:new Set()};if(!W[sel])sel='lower';home();steps=build();if(steps[d.si]){mode='work';show();step(d.si);if(d.left>0)left=d.left;play=false;labels()}}};h?.ready?h.ready(back):back(h?.data)}catch{}
/*T*/
}
