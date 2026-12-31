import {cfg} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,getDoc,getDocs,setDoc,addDoc,updateDoc,deleteDoc,query,where,orderBy,limit,onSnapshot,getCountFromServer,Bytes} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const app=initializeApp(cfg),auth=getAuth(app),db=getFirestore(app),$=id=>document.getElementById(id),m=$('m');
let me,stop,urls=[],feedTab='all',muted=true;
const C=(...p)=>collection(db,...p),D=(...p)=>doc(db,...p),all=async q=>(await getDocs(q)).docs.map(d=>({id:d.id,...d.data()}));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const say=t=>{$('msg').textContent=t;setTimeout(()=>$('msg').textContent='',3000)};
const P=x=>x.mine?['users',x.uid,'private',x.id]:['videos',x.id];
const safe=f=>async(...a)=>{try{await f(...a)}catch(e){say('Failed: '+(e.code||e.message))}};
const people={};
async function who(id){if(!people[id]){const u=(await getDoc(D('users',id))).data()||{name:'Unknown'},b=await getDoc(D('badges',id));people[id]={id,...u,tick:b.data()?.on===true}}return people[id]}
const nm=u=>esc(u.name)+(u.tick?'<img class="tick" src="badge.png" alt="Verified">':'');
const btn=(box,html,fn,cls='')=>{const b=document.createElement('button');b.innerHTML=html;b.className=cls;b.onclick=safe(()=>fn(b));box.append(b);return b};
const el=(box,html,cls='')=>{const d=document.createElement('div');d.innerHTML=html;d.className=cls;box.append(d);return d};
const notify=(to,type,text='')=>to!==me&&addDoc(C('users',to,'inbox'),{from:me,type,text,t:Date.now()});
function screen(tab){stop?.();stop=null;urls.forEach(URL.revokeObjectURL);urls=[];io.disconnect();m.innerHTML='';m.className='';$('nav').hidden=false;$('top').innerHTML='';[...$('nav').children].forEach(b=>b.classList.toggle('on',b.dataset.k===tab))}
const trail=[];
function mark(key,f){const top=trail.at(-1);if(top&&(top.key===key||top.key==='compose')){trail[trail.length-1]={key,f};return}trail.push({key,f});if(trail.length>1)history.pushState(null,'')}
addEventListener('popstate',()=>{const w=document.querySelector('.preview');if(w){w.remove();history.pushState(null,'');return}if(trail.length>1){trail.pop();safe(trail.at(-1).f)()}});
const page=()=>el(m,'','page');

async function load(v){if(v.src||v.busy)return;v.busy=1;const x=v.item,a=[];
 for(let i=0;i<x.n;i++)a.push((await getDoc(D(...P(x),'parts',String(i)))).data().d.toUint8Array());
 v.src=URL.createObjectURL(new Blob(a,{type:x.type}));urls.push(v.src);v.busy=0;if(v.on)v.play().catch(()=>{})}
const io=new IntersectionObserver(l=>l.forEach(e=>{const v=e.target;v.on=e.isIntersecting;if(v.on){v.muted=muted;safe(load)(v);if(v.src)v.play().catch(()=>{})}else v.pause()}),{threshold:.6});

async function play(list){m.className='feed';m.innerHTML='';
 if(!list.length)el(m,'No videos yet. Tap ＋ to post.','page');
 for(const x of list){const u=await who(x.uid),s=document.createElement('section'),v=document.createElement('video');
  v.loop=v.playsInline=true;v.muted=muted;v.item=x;v.onclick=()=>v.paused?v.play():v.pause();s.append(v);m.append(s);
  const side=el(s,'','side'),cap=el(s,'','cap');btn(cap,'@'+nm(u),()=>profile(x.uid));el(cap,esc(x.note)+(x.place?'<br>📍 '+esc(x.place):'')+(x.link?.startsWith('https://')?'<br><a style="color:#38d9a9" target="_blank" rel="noopener" href="'+esc(x.link)+'">🔗 Link</a>':''));
  const L=D(...P(x),'likes',me),S=D('users',me,'saves',x.id),count=async k=>(await getCountFromServer(C(...P(x),k))).data().count;
  let liked=(await getDoc(L)).exists(),saved=(await getDoc(S)).exists(),n=await count('likes');
  const lt=()=>(liked?'❤️':'🤍')+'<br>'+n;
  btn(side,lt(),async b=>{if(liked)await deleteDoc(L);else{await setDoc(L,{t:Date.now()});notify(x.uid,'like')}liked=!liked;n+=liked?1:-1;b.innerHTML=lt()});
  if(x.comments!==false)btn(side,'💬<br>'+await count('comments'),()=>comments(x));
  btn(side,saved?'🔖✔':'🔖',async b=>{saved?await deleteDoc(S):await setDoc(S,{t:Date.now()});saved=!saved;b.innerHTML=saved?'🔖✔':'🔖'});
  btn(side,'↗️',async()=>{const url=location.href.split('#')[0]+'#'+x.id;if(navigator.share)await navigator.share({url}).catch(()=>{});else{await navigator.clipboard.writeText(url);say('Link copied')}});
  btn(side,'🔊',()=>{muted=!muted;m.querySelectorAll('video').forEach(q=>q.muted=muted)});
  if(x.uid===me)btn(side,'🗑️',async()=>{if(!confirm('Delete this video?'))return;for(let i=0;i<x.n;i++)await deleteDoc(D(...P(x),'parts',String(i)));await deleteDoc(D(...P(x)));home()});
  else btn(side,'🚩',async()=>{await addDoc(C('reports'),{from:me,video:x.id,t:Date.now()});say('Report sent')});
  io.observe(v)}}

const recent=async()=>(await all(query(C('videos'),orderBy('t','desc'),limit(30)))).filter(v=>v.ready);
async function home(){mark('home',home);screen('home');for(const [k,t] of [['all','For You'],['fol','Following']])btn($('top'),t,()=>{feedTab=k;home()},feedTab===k?'on':'');
 let l=await recent();if(feedTab==='fol'){const f=(await all(C('users',me,'following'))).map(d=>d.id);l=l.filter(v=>f.includes(v.uid))}
 const h=location.hash.slice(1);if(h){const d=await getDoc(D('videos',h));if(d.exists())l=[{id:h,...d.data()},...l.filter(v=>v.id!==h)];history.replaceState(null,'',location.pathname)}
 await play(l)}
async function comments(x){mark('comments'+x.id,()=>comments(x));screen();const p=page();btn(p,'← Back',home);
 for(const c of (await all(C(...P(x),'comments'))).sort((a,b)=>a.t-b.t)){const r=el(p,'<span><b>'+nm(await who(c.uid))+'</b><br>'+esc(c.text)+'</span>','row');if(c.uid===me||x.uid===me)btn(r,'🗑️',async()=>{await deleteDoc(D(...P(x),'comments',c.id));comments(x)})}
 form(p,'Add a comment',async t=>{await addDoc(C(...P(x),'comments'),{uid:me,text:t,t:Date.now()});notify(x.uid,'comment',t);comments(x)})}
function form(p,hint,fn){const i=document.createElement('input');i.placeholder=hint;i.maxLength=300;p.append(i);btn(p,'Send',async()=>{const t=i.value.trim();if(t){i.value='';await fn(t)}},'go')}

async function friends(){mark('friends',friends);screen('friends');const p=page(),i=document.createElement('input');i.placeholder='Search by name';p.append(i);const box=el(p,'','page');
 const list=(await all(query(C('users'),limit(200)))).filter(u=>u.id!==me);
 const show=async()=>{const q=i.value.toLowerCase(),rows=[];for(const u of list.filter(u=>u.name.toLowerCase().includes(q)).slice(0,30))rows.push(await who(u.id));if(q!==i.value.toLowerCase())return;box.innerHTML='';for(const u of rows)btn(box,nm(u),()=>profile(u.id),'row')};i.oninput=safe(show);await show()}
async function inbox(){mark('inbox',inbox);screen('inbox');const p=page();el(p,'<h3>Inbox</h3>');const l=(await all(C('users',me,'inbox'))).sort((a,b)=>b.t-a.t).slice(0,40);
 if(!l.length)el(p,'Nothing new.');const what={like:'liked your video',comment:'commented',follow:'followed you',msg:'sent a message',mention:'mentioned you'};
 for(const n of l){const u=await who(n.from);btn(p,nm(u)+' '+what[n.type]+(n.text?': '+esc(n.text):''),()=>n.type==='msg'?chat(n.from):profile(n.from),'row')}}
const pic=(src,c='av')=>/^(data:image\/|https:)/.test(src||'')?'<img class="'+c+'" alt="" src="'+esc(src)+'">':'<span class="'+c+'"></span>';
const shrink=(size)=>new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=safe(async()=>{const b=await createImageBitmap(i.files[0]),k=Math.min(1,size/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))});i.click()});
async function chat(o){mark('chat'+o,()=>chat(o));screen('inbox');$('nav').hidden=true;const u=await who(o),pair=[me,o].sort().join('_'),p=el(m,'','chat');
 const head=el(p,'','chead');btn(head,'‹',()=>history.back());btn(head,pic(u.photo,'av small')+' <b>'+nm(u)+'</b>',()=>profile(o));
 const box=el(p,'','msgs'),quick=el(p,'','chips'),bar=el(p,'','cbar'),i=document.createElement('input');i.placeholder='Message...';i.maxLength=500;
 const send=async(text,img)=>{await addDoc(C('chats',pair,'m'),{from:me,text,...(img&&{img}),t:Date.now()});await notify(o,'msg',text||'📷 Photo')};
 btn(quick,'❤️',()=>send('❤️'));for(const e of ['😂','😭','👍','🔥'])btn(quick,e,()=>{i.value+=e});
 btn(bar,'📷',async()=>send('',await shrink(600))).setAttribute('aria-label','Send photo');bar.append(i);
 const go=async()=>{const t=i.value.trim();if(t){i.value='';await send(t)}};btn(bar,'➤',go,'go').setAttribute('aria-label','Send');i.onkeydown=e=>{if(e.key==='Enter')safe(go)()};
 stop=onSnapshot(query(C('chats',pair,'m'),orderBy('t','desc'),limit(50)),snap=>{box.innerHTML='';let last=0;snap.docs.map(d=>d.data()).sort((a,b)=>a.t-b.t).forEach(x=>{if(x.t-last>600000)el(box,new Date(x.t).toLocaleString('en',{weekday:'long',hour:'numeric',minute:'2-digit'}),'time');last=x.t;el(box,x.img?pic(x.img,'photo'):esc(x.text),'bubble'+(x.from===me?' mine':''))});box.scrollTop=box.scrollHeight},e=>say(e.code))}
async function edit(){mark('edit',edit);screen('me');$('nav').hidden=true;delete people[me];const u=await who(me),p=el(m,'','edit');
 const save=async c=>{await setDoc(D('users',me),{name:u.name,bio:u.bio||'',photo:u.photo||'',cover:u.cover||'',username:u.username||'',...c});await edit()};
 const top=el(p,'','banner');if(u.cover)top.style.backgroundImage='url("'+u.cover.replace(/["\\\n]/g,'')+'")';btn(top,'‹',()=>history.back());btn(top,'Change background',async()=>save({cover:await shrink(720)}));
 btn(p,pic(u.photo,'av big')+'<br>Change photo',async()=>save({photo:await shrink(256)}),'photo-btn');
 const line=(label,val,fn)=>btn(p,'<span>'+label+'</span><b>'+esc(val||'Add')+'</b><span>›</span>',fn,'field');
 line('Name',u.name,async()=>{const v=prompt('Name',u.name)?.trim();if(v)await save({name:v.slice(0,30)})});
 line('Username',u.username,async()=>{const v=prompt('Username (a-z, 0-9, _ .)',u.username||'')?.trim().toLowerCase();if(!v||v===u.username)return;if(!/^[a-z0-9_.]{3,20}$/.test(v))return say('3-20 letters, numbers, _ or .');
  const R=D('usernames',v),old=await getDoc(R);if(old.exists()&&old.data().uid!==me)return say('Username taken');if(!old.exists())await setDoc(R,{uid:me});if(u.username)await deleteDoc(D('usernames',u.username));await save({username:v})});
 const link=location.origin+location.pathname+'?u='+(u.username||me);
 line('Profile link',link.replace('https://',''),async()=>{await navigator.clipboard.writeText(link);say('Link copied')});
 line('Bio',u.bio,async()=>{const v=prompt('Bio',u.bio||'');if(v!==null)await save({bio:v.slice(0,150)})})}
async function profile(id){mark('profile'+id,()=>profile(id));screen(id===me?'me':'');delete people[id];const u=await who(id),p=page(),n=async k=>(await getCountFromServer(C('users',id,k))).data().count;
 const vids=(await all(query(C('videos'),where('uid','==',id)))).filter(v=>v.ready).sort((a,b)=>b.t-a.t);
 let likes=0;for(const v of vids)likes+=(await getCountFromServer(C('videos',v.id,'likes'))).data().count;
 el(p,(u.cover?pic(u.cover,'cover'):'')+pic(u.photo,'av big')+'<h2>'+nm(u)+'</h2><p>'+(u.username?'@'+esc(u.username)+'<br>':'')+await n('following')+' Following · '+await n('followers')+' Followers · '+likes+' Likes</p><p>'+esc(u.bio)+'</p>');
 if(id===me){btn(p,'✏️ Edit profile',edit);btn(p,'📖 Guide',async()=>{const r=await fetch('README.md');if(!r.ok)return say('README.md is missing');const t=await r.text();screen('me');const g=page();btn(g,'← Profile',()=>profile(me));el(g,'<pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(t)+'</pre>')});btn(p,'Log out',()=>signOut(auth))}
 else{const F=D('users',me,'following',id),G=D('users',id,'followers',me),f=(await getDoc(F)).exists();
  btn(p,f?'Unfollow':'Follow',async()=>{if(f){await deleteDoc(F);await deleteDoc(G)}else{await setDoc(F,{t:Date.now()});await setDoc(G,{t:Date.now()});await notify(id,'follow')}profile(id)},'go');btn(p,'✉️ Message',()=>chat(id))}
 const tabs=el(p,'','tabs'),g=el(p,'','grid'),grid=l=>{g.innerHTML='';l.forEach(v=>{const one=async()=>{mark('video'+v.id,one);screen();btn($('top'),'← Profile',()=>profile(id));await play([v])};btn(g,(v.cover?.startsWith('data:image/')?'<img style="width:100%;height:100%;object-fit:cover" alt="video" src="'+esc(v.cover)+'">':'▶ '+esc(v.note.slice(0,30)))+(v.mine?' 🔒':''),one)})};
 btn(tabs,'Videos',()=>grid(vids));if(id===me){btn(tabs,'🔒 Private',async()=>grid((await all(C('users',me,'private'))).filter(v=>v.ready).map(v=>({...v,mine:true}))));
 btn(tabs,'📝 Drafts',async()=>{const l=(await idb('readonly',o=>o.getAll())).filter(d=>d.uid===me);g.innerHTML='';if(!l.length)say('No drafts');l.forEach(d=>btn(g,(d.cover?'<img style="width:100%" alt="draft" src="'+esc(d.cover)+'">':'')+'Draft',()=>compose(d.file,d)))})}if(id===me)btn(tabs,'🔖 Saved',async()=>{const l=[];for(const s of await all(C('users',me,'saves'))){const d=await getDoc(D('videos',s.id));if(d.exists())l.push({id:s.id,...d.data()})}grid(l)});grid(vids)}

const idb=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('vibzo-drafts',1);o.onupgradeneeded=()=>o.result.createObjectStore('d',{keyPath:'key'});o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('d',mode),q=fn(t.objectStore('d'));t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)}});
const frame=(v,at)=>new Promise(ok=>{v.onseeked=()=>{const c=document.createElement('canvas');c.width=180;c.height=240;const k=Math.max(180/v.videoWidth,240/v.videoHeight);c.getContext('2d').drawImage(v,(180-v.videoWidth*k)/2,(240-v.videoHeight*k)/2,v.videoWidth*k,v.videoHeight*k);ok(c.toDataURL('image/jpeg',.7))};v.currentTime=at});
async function compose(file,d={}){mark('compose',()=>compose(file,d));screen();$('nav').hidden=true;
 const o={key:d.key||me+Date.now(),uid:me,file,note:d.note||'',place:d.place||'',link:d.link||'',mine:!!d.mine,comments:d.comments!==false,cover:d.cover||'',tags:d.tags||[]};
 const p=el(m,'','compose'),url=URL.createObjectURL(file);urls.push(url);
 const top=el(p,'','bar');btn(top,'‹ Back',home);btn(top,'Preview',()=>{const w=el(document.body,'','preview'),v=document.createElement('video');v.src=url;v.controls=v.autoplay=v.playsInline=true;w.append(v);btn(w,'✕ Close',()=>w.remove())});
 const head=el(p,'','head'),note=document.createElement('textarea');note.placeholder='Add description...';note.maxLength=300;note.value=o.note;note.oninput=()=>o.note=note.value;head.append(note);
 const thumb=el(head,'<img alt="cover">','thumb'),img=thumb.querySelector('img'),probe=document.createElement('video');probe.muted=probe.playsInline=true;probe.preload='auto';
 probe.onloadeddata=safe(async()=>{probe.onloadeddata=null;if(!o.cover)o.cover=await frame(probe,.1);img.src=o.cover});probe.src=url;if(o.cover)img.src=o.cover;
 const range=document.createElement('input');range.type='range';range.max=100;range.hidden=true;range.onchange=safe(async()=>{o.cover=await frame(probe,(probe.duration||1)*range.value/101);img.src=o.cover});
 btn(thumb,'Edit cover',()=>{range.hidden=!range.hidden});p.append(range);
 const add=t=>{note.value=(note.value+' '+t).trim().slice(0,300);o.note=note.value;note.focus()};
 const chips=el(p,'','chips');btn(chips,'# Hashtags',()=>add('#'));const found=el(p,'','chips');
 btn(chips,'@ Mention',async()=>{found.innerHTML='';for(const u of (await all(query(C('users'),limit(50)))).filter(u=>u.id!==me))btn(found,esc(u.name),()=>{add('@'+u.name);o.tags.push(u.id);found.innerHTML=''})});
 const row=(label,fn)=>{const b=btn(p,label(),async()=>{await fn();b.innerHTML=label()},'line')};
 row(()=>'📍 '+(o.place?esc(o.place):'Location'),()=>{o.place=(prompt('Location',o.place)??o.place).slice(0,60)});
 row(()=>o.mine?'🔒 Only me can view this post':'🔓 Everyone can view this post',()=>{o.mine=!o.mine});
 row(()=>'🔗 '+(o.link?esc(o.link):'Link'),()=>{const t=prompt('Link (https://...)',o.link);if(t===null)return;if(t&&!t.startsWith('https://'))return say('Link must start with https://');o.link=t.slice(0,200)});
 row(()=>'••• More: comments '+(o.comments?'on':'off'),()=>{o.comments=!o.comments});
 const end=el(p,'','bar');btn(end,'🗂 Drafts',async()=>{await idb('readwrite',s=>s.put(o));say('Saved to drafts');await home()});
 const send=btn(end,'⬆ Post',async()=>{send.disabled=true;try{await publish(o)}finally{send.disabled=false}},'go')}
async function publish(o){const f=o.file,id=doc(C('videos')).id,x={id,uid:me,mine:o.mine},r=D(...P(x)),S=700000,n=Math.ceil(f.size/S);
 await setDoc(r,{uid:me,t:Date.now(),n,type:f.type||'video/mp4',note:o.note,place:o.place,link:o.link,comments:o.comments,cover:o.cover,ready:false});
 for(let i=0;i<n;i++){$('msg').textContent='Uploading '+Math.round(i/n*100)+'%';await setDoc(D(...P(x),'parts',String(i)),{d:Bytes.fromUint8Array(new Uint8Array(await f.slice(i*S,(i+1)*S).arrayBuffer()))})}
 await updateDoc(r,{ready:true});if(!o.mine)for(const t of new Set(o.tags))await notify(t,'mention');await idb('readwrite',s=>s.delete(o.key));say('Posted ✔');await home()}
$('file').onchange=safe(async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;if(f.size>15*1024*1024)return say('Choose a video under 15 MB');await compose(f)});
for(const [k,t,fn] of [['home','🏠<br>Home',home],['friends','👥<br>Friends',friends],['add','＋',()=>$('file').click()],['inbox','💬<br>Inbox',inbox],['me','👤<br>Profile',()=>profile(me)]])btn($('nav'),t,fn,k==='add'?'go':'').dataset.k=k;
$('login').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(e=>$('err').textContent='Login failed: '+e.code);
let newName='';
const fail=e=>$('err').textContent='Failed: '+e.code;
$('in').onclick=()=>signInWithEmailAndPassword(auth,$('em').value.trim(),$('pw').value).catch(fail);
$('up').onclick=()=>{newName=$('nm').value.trim();if(!newName)return $('err').textContent='Enter your name first';createUserWithEmailAndPassword(auth,$('em').value.trim(),$('pw').value).catch(fail)};
$('forgot').onclick=()=>sendPasswordResetEmail(auth,$('em').value.trim()).then(()=>$('err').textContent='If the account exists, a reset link is on its way').catch(fail);
onAuthStateChanged(auth,safe(async u=>{$('gate').hidden=!!u;if(!u){trail.length=0;screen();return}me=u.uid;
 if(!(await getDoc(D('users',me))).exists())await setDoc(D('users',me),{name:(u.displayName||newName||'User').slice(0,30),bio:'',photo:u.photoURL||''});const q=new URLSearchParams(location.search).get('u');await home();if(q){history.replaceState(null,'',location.pathname);const d=await getDoc(D('usernames',q));await profile(d.exists()?d.data().uid:q)}}));
if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(display-mode:fullscreen)').matches)addEventListener('click',()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
