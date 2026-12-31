/* Her training log. Saved on this phone straight away; inside Claude it is also saved to her private
   space in the page's database, so it follows her to other devices.
   Items: x-<date>-<exercise> {t:'x',d,ex,sets:[{kg,r}|{s}|{min}], w:1 marks a warm-up or stretch}   m-<date> {t:'m',d,waist,hips,weight} */
const Log=(()=>{
 const items=new Map(),pend=new Set(),subs=[];let col=null,state='phone';
 const num=(v,hi)=>{v=Number(v);return v>0&&v<=hi?Math.round(v*10)/10:undefined};
 const clean=(id,o)=>{if(!o||!/^\d{4}-\d\d-\d\d$/.test(o.d))return null;
  if(o.t=='x'&&X[o.ex]&&Array.isArray(o.sets)&&id==`x-${o.d}-${o.ex}`)return{t:'x',d:o.d,ex:o.ex,sets:o.sets.slice(0,40).map(s=>{const q={};for(const[k,h]of[['kg',500],['r',500],['s',3600],['min',600]]){const n=num(s&&s[k],h);if(n)q[k]=n}if(s&&s.w)q.w=1;return q}).filter(s=>s.r||s.s||s.min)};
  if(o.t=='m'&&id=='m-'+o.d){const q={t:'m',d:o.d};for(const[k,h]of[['waist',300],['hips',300],['weight',400]]){const n=num(o[k],h);if(n)q[k]=n}return q}return null};
 const keep=()=>{try{localStorage.gymlog=JSON.stringify({items:Object.fromEntries(items),pend:[...pend]});return true}catch{return false}},tell=()=>subs.forEach(f=>f());
 try{const s=JSON.parse(localStorage.gymlog||'{}');for(const[k,o]of Object.entries(s.items||{})){const c=clean(k,o);if(c)items.set(k,c)}for(const k of s.pend||[])pend.add(String(k))}catch{}
 let busy=false;async function push(){if(!col||busy)return;busy=true;try{for(const id of[...pend]){const o=items.get(id),was=JSON.stringify(o);if(o)await col.doc(id).set(JSON.parse(was));else await col.doc(id).delete();if(JSON.stringify(items.get(id))==was)pend.delete(id)}state='cloud'}catch(e){state='retry'}busy=false;keep();tell();if(state=='cloud'&&pend.size)push()}
 async function connect(){try{const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);const id=await user?.id();if(!db||!id)return;const c=db.collection('data/users/'+id);
   c.onSnapshot(s=>{if(s.metadata.fromCache)return;const got=new Set();s.docs.forEach(d=>{got.add(d.id);if(!pend.has(d.id)){const c=clean(d.id,d.data());if(c)items.set(d.id,c)}});
    /* anything here but not there was deleted on another device, unless it is still waiting to be sent */
    for(const k of[...items.keys()])if(!got.has(k)&&!pend.has(k)){if(col)items.delete(k);else pend.add(k)}
    col=c;state='cloud';keep();tell();push()},()=>{state='retry';tell()})}catch{}}
 if(window.claude?.use)connect();addEventListener('online',push);
 return{all:()=>[...items.values()],get:id=>items.get(id),on:f=>subs.push(f),state:()=>state,
  put(id,o){const c=clean(id,o);if(!c)return false;if(c.t=='x'?!c.sets.length:!(c.waist||c.hips||c.weight))return this.del(id);items.set(id,c);pend.add(id);const ok=keep();tell();push();return ok||!!col},
  del(id){items.delete(id);pend.add(id);keep();tell();push();return true},
  dump:()=>JSON.stringify(Object.fromEntries(items)),
  load(t){let n=0;const s=JSON.parse(t);for(const[k,o]of Object.entries(s)){const c=clean(k,o);if(!c)continue;const old=items.get(k);if(c.t=='x'&&old&&old.sets.length>=c.sets.length)continue;items.set(k,c.t=='m'?{...old,...c}:c);pend.add(k);n++}keep();tell();push();return n}}
})();
