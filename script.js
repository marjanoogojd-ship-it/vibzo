import {cfg} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,getDoc,getDocs,setDoc,addDoc,updateDoc,deleteDoc,query,where,orderBy,limit,onSnapshot,getCountFromServer,Bytes} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const app=initializeApp(cfg),auth=getAuth(app),db=getFirestore(app),$=id=>document.getElementById(id),m=$('m');
let me,stop,urls=[],feedTab='all',muted=true;
const C=(...p)=>collection(db,...p),D=(...p)=>doc(db,...p),all=async q=>(await getDocs(q)).docs.map(d=>({id:d.id,...d.data()}));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const say=t=>{$('msg').textContent=t;setTimeout(()=>$('msg').textContent='',3000)};
const safe=f=>async(...a)=>{try{await f(...a)}catch(e){say('হয়নি: '+(e.code||e.message))}};
const people={};
async function who(id){if(!people[id]){const u=(await getDoc(D('users',id))).data()||{name:'অজানা'},b=await getDoc(D('badges',id));people[id]={id,...u,tick:b.data()?.on===true}}return people[id]}
const nm=u=>esc(u.name)+(u.tick?'<img class="tick" src="badge.png" alt="ভেরিফাইড">':'');
const btn=(box,html,fn,cls='')=>{const b=document.createElement('button');b.innerHTML=html;b.className=cls;b.onclick=safe(()=>fn(b));box.append(b);return b};
const el=(box,html,cls='')=>{const d=document.createElement('div');d.innerHTML=html;d.className=cls;box.append(d);return d};
const notify=(to,type,text='')=>to!==me&&addDoc(C('users',to,'inbox'),{from:me,type,text,t:Date.now()});
function screen(tab){stop?.();stop=null;urls.forEach(URL.revokeObjectURL);urls=[];io.disconnect();m.innerHTML='';m.className='';$('top').innerHTML='';[...$('nav').children].forEach(b=>b.classList.toggle('on',b.dataset.k===tab))}
const page=()=>el(m,'','page');

async function load(v){if(v.src||v.busy)return;v.busy=1;const x=v.item,a=[];
 for(let i=0;i<x.n;i++)a.push((await getDoc(D('videos',x.id,'parts',String(i)))).data().d.toUint8Array());
 v.src=URL.createObjectURL(new Blob(a,{type:x.type}));urls.push(v.src);v.busy=0;if(v.on)v.play().catch(()=>{})}
const io=new IntersectionObserver(l=>l.forEach(e=>{const v=e.target;v.on=e.isIntersecting;if(v.on){v.muted=muted;safe(load)(v);if(v.src)v.play().catch(()=>{})}else v.pause()}),{threshold:.6});

async function play(list){m.className='feed';m.innerHTML='';
 if(!list.length)el(m,'এখনও কোনো ভিডিও নেই। ＋ চেপে দিন।','page');
 for(const x of list){const u=await who(x.uid),s=document.createElement('section'),v=document.createElement('video');
  v.loop=v.playsInline=true;v.muted=muted;v.item=x;v.onclick=()=>v.paused?v.play():v.pause();s.append(v);m.append(s);
  const side=el(s,'','side'),cap=el(s,'','cap');btn(cap,'@'+nm(u),()=>profile(x.uid));el(cap,esc(x.note));
  const L=D('videos',x.id,'likes',me),S=D('users',me,'saves',x.id),count=async k=>(await getCountFromServer(C('videos',x.id,k))).data().count;
  let liked=(await getDoc(L)).exists(),saved=(await getDoc(S)).exists(),n=await count('likes');
  const lt=()=>(liked?'❤️':'🤍')+'<br>'+n;
  btn(side,lt(),async b=>{if(liked)await deleteDoc(L);else{await setDoc(L,{t:Date.now()});notify(x.uid,'like')}liked=!liked;n+=liked?1:-1;b.innerHTML=lt()});
  btn(side,'💬<br>'+await count('comments'),()=>comments(x));
  btn(side,saved?'🔖✔':'🔖',async b=>{saved?await deleteDoc(S):await setDoc(S,{t:Date.now()});saved=!saved;b.innerHTML=saved?'🔖✔':'🔖'});
  btn(side,'↗️',async()=>{const url=location.href.split('#')[0]+'#'+x.id;if(navigator.share)await navigator.share({url}).catch(()=>{});else{await navigator.clipboard.writeText(url);say('লিংক কপি হয়েছে')}});
  btn(side,'🔊',()=>{muted=!muted;m.querySelectorAll('video').forEach(q=>q.muted=muted)});
  if(x.uid===me)btn(side,'🗑️',async()=>{if(!confirm('মুছবেন?'))return;for(let i=0;i<x.n;i++)await deleteDoc(D('videos',x.id,'parts',String(i)));await deleteDoc(D('videos',x.id));home()});
  else btn(side,'🚩',async()=>{await addDoc(C('reports'),{from:me,video:x.id,t:Date.now()});say('রিপোর্ট পাঠানো হয়েছে')});
  io.observe(v)}}

const recent=async()=>(await all(query(C('videos'),orderBy('t','desc'),limit(30)))).filter(v=>v.ready);
async function home(){screen('home');for(const [k,t] of [['all','আপনার জন্য'],['fol','ফলোয়িং']])btn($('top'),t,()=>{feedTab=k;home()},feedTab===k?'on':'');
 let l=await recent();if(feedTab==='fol'){const f=(await all(C('users',me,'following'))).map(d=>d.id);l=l.filter(v=>f.includes(v.uid))}
 const h=location.hash.slice(1);if(h){const d=await getDoc(D('videos',h));if(d.exists())l=[{id:h,...d.data()},...l.filter(v=>v.id!==h)];history.replaceState(null,'',location.pathname)}
 await play(l)}
async function comments(x){screen();const p=page();btn(p,'← ফিরে যান',home);
 for(const c of (await all(C('videos',x.id,'comments'))).sort((a,b)=>a.t-b.t)){const r=el(p,'<span><b>'+nm(await who(c.uid))+'</b><br>'+esc(c.text)+'</span>','row');if(c.uid===me||x.uid===me)btn(r,'🗑️',async()=>{await deleteDoc(D('videos',x.id,'comments',c.id));comments(x)})}
 form(p,'কমেন্ট লিখুন',async t=>{await addDoc(C('videos',x.id,'comments'),{uid:me,text:t,t:Date.now()});notify(x.uid,'comment',t);comments(x)})}
function form(p,hint,fn){const i=document.createElement('input');i.placeholder=hint;i.maxLength=300;p.append(i);btn(p,'পাঠান',async()=>{const t=i.value.trim();if(t){i.value='';await fn(t)}},'go')}

async function friends(){screen('friends');const p=page(),i=document.createElement('input');i.placeholder='নাম দিয়ে খুঁজুন';p.append(i);const box=el(p,'','page');
 const list=(await all(query(C('users'),limit(200)))).filter(u=>u.id!==me);
 const show=async()=>{const q=i.value.toLowerCase(),rows=[];for(const u of list.filter(u=>u.name.toLowerCase().includes(q)).slice(0,30))rows.push(await who(u.id));if(q!==i.value.toLowerCase())return;box.innerHTML='';for(const u of rows)btn(box,nm(u),()=>profile(u.id),'row')};i.oninput=safe(show);await show()}
async function inbox(){screen('inbox');const p=page();el(p,'<h3>ইনবক্স</h3>');const l=(await all(C('users',me,'inbox'))).sort((a,b)=>b.t-a.t).slice(0,40);
 if(!l.length)el(p,'নতুন কিছু নেই।');const what={like:'লাইক দিয়েছে',comment:'কমেন্ট করেছে',follow:'ফলো করেছে',msg:'মেসেজ দিয়েছে'};
 for(const n of l){const u=await who(n.from);btn(p,nm(u)+' '+what[n.type]+(n.text?': '+esc(n.text):''),()=>n.type==='msg'?chat(n.from):profile(n.from),'row')}}
async function chat(o){screen('inbox');const u=await who(o),p=page(),pair=[me,o].sort().join('_');el(p,'<h3>'+nm(u)+'</h3>');const box=el(p,'','page');
 stop=onSnapshot(query(C('chats',pair,'m'),orderBy('t','desc'),limit(50)),s=>{box.innerHTML='';s.docs.map(d=>d.data()).reverse().forEach(x=>el(box,(x.from===me?'আপনি: ':'')+esc(x.text),'row'));m.scrollTop=m.scrollHeight},e=>say(e.code));
 form(p,'মেসেজ লিখুন',async t=>{await addDoc(C('chats',pair,'m'),{from:me,text:t,t:Date.now()});await notify(o,'msg',t)})}

async function profile(id){screen(id===me?'me':'');delete people[id];const u=await who(id),p=page(),n=async k=>(await getCountFromServer(C('users',id,k))).data().count;
 const vids=(await all(query(C('videos'),where('uid','==',id)))).filter(v=>v.ready).sort((a,b)=>b.t-a.t);
 let likes=0;for(const v of vids)likes+=(await getCountFromServer(C('videos',v.id,'likes'))).data().count;
 el(p,(u.photo?'<img class="av" src="'+esc(u.photo)+'" alt="">':'')+'<h2>'+nm(u)+'</h2><p>'+await n('following')+' ফলোয়িং · '+await n('followers')+' ফলোয়ার · '+likes+' লাইক</p><p>'+esc(u.bio)+'</p>');
 if(id===me){btn(p,'✏️ প্রোফাইল বদলান',async()=>{const name=prompt('নাম',u.name)?.trim();if(!name)return;const bio=prompt('বায়ো',u.bio||'')??'';await setDoc(D('users',me),{name:name.slice(0,30),bio:bio.slice(0,150),photo:u.photo||''});profile(me)});btn(p,'বের হোন',()=>signOut(auth))}
 else{const F=D('users',me,'following',id),G=D('users',id,'followers',me),f=(await getDoc(F)).exists();
  btn(p,f?'আনফলো':'ফলো',async()=>{if(f){await deleteDoc(F);await deleteDoc(G)}else{await setDoc(F,{t:Date.now()});await setDoc(G,{t:Date.now()});await notify(id,'follow')}profile(id)},'go');btn(p,'✉️ মেসেজ',()=>chat(id))}
 const tabs=el(p,'','tabs'),g=el(p,'','grid'),grid=l=>{g.innerHTML='';l.forEach(v=>btn(g,'▶ '+esc(v.note.slice(0,30)),async()=>{screen();btn($('top'),'← প্রোফাইল',()=>profile(id));await play([v])}))};
 btn(tabs,'ভিডিও',()=>grid(vids));if(id===me)btn(tabs,'🔖 সেভ করা',async()=>{const l=[];for(const s of await all(C('users',me,'saves'))){const d=await getDoc(D('videos',s.id));if(d.exists())l.push({id:s.id,...d.data()})}grid(l)});grid(vids)}

$('file').onchange=safe(async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;if(f.size>15*1024*1024)return say('১৫ MB-এর ছোট ভিডিও দিন');
 const note=(prompt('ক্যাপশন লিখুন')||'').slice(0,200),r=doc(C('videos')),S=700000,n=Math.ceil(f.size/S);
 await setDoc(r,{uid:me,t:Date.now(),n,type:f.type||'video/mp4',note,ready:false});
 for(let i=0;i<n;i++){$('msg').textContent='আপলোড '+Math.round(i/n*100)+'%';await setDoc(D('videos',r.id,'parts',String(i)),{d:Bytes.fromUint8Array(new Uint8Array(await f.slice(i*S,(i+1)*S).arrayBuffer()))})}
 await updateDoc(r,{ready:true});say('পোস্ট হয়েছে ✔');await home()});
for(const [k,t,fn] of [['home','🏠<br>হোম',home],['friends','👥<br>বন্ধু',friends],['add','＋',()=>$('file').click()],['inbox','💬<br>ইনবক্স',inbox],['me','👤<br>প্রোফাইল',()=>profile(me)]])btn($('nav'),t,fn,k==='add'?'go':'').dataset.k=k;
$('login').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(e=>$('err').textContent='লগইন হয়নি: '+e.code);
let newName='';
const fail=e=>$('err').textContent='হয়নি: '+e.code;
$('in').onclick=()=>signInWithEmailAndPassword(auth,$('em').value.trim(),$('pw').value).catch(fail);
$('up').onclick=()=>{newName=$('nm').value.trim();if(!newName)return $('err').textContent='আগে নাম লিখুন';createUserWithEmailAndPassword(auth,$('em').value.trim(),$('pw').value).catch(fail)};
$('forgot').onclick=()=>sendPasswordResetEmail(auth,$('em').value.trim()).then(()=>$('err').textContent='অ্যাকাউন্ট থাকলে ইমেইলে লিংক যাবে').catch(fail);
onAuthStateChanged(auth,safe(async u=>{$('gate').hidden=!!u;if(!u){screen();return}me=u.uid;
 if(!(await getDoc(D('users',me))).exists())await setDoc(D('users',me),{name:(u.displayName||newName||'ব্যবহারকারী').slice(0,30),bio:'',photo:u.photoURL||''});await home()}));
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
