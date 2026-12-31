import {cfg} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,getDoc,getDocs,setDoc,addDoc,updateDoc,deleteDoc,query,where,orderBy,limit,onSnapshot,getCountFromServer,Bytes} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const app=initializeApp(cfg),auth=getAuth(app),db=getFirestore(app),$=id=>document.getElementById(id),m=$('m');
let gen=0,me,stop,urls=[],feedTab='all',muted=true;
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
function screen(tab){gen++;document.querySelector('.sheetwrap')?.remove();stop?.();stop=null;urls.forEach(URL.revokeObjectURL);urls=[];io.disconnect();m.innerHTML='';m.className='';playing.forEach(hush);$('nav').hidden=false;$('top').innerHTML='';[...$('nav').children].forEach(b=>b.classList.toggle('on',b.dataset.k===tab))}
const trail=[];
function mark(key,f){const top=trail.at(-1);if(top&&(top.key===key||top.key==='compose')){trail[trail.length-1]={key,f};return}trail.push({key,f});if(trail.length>1)history.pushState(null,'')}
addEventListener('popstate',()=>{const sh=document.querySelector('.sheetwrap');if(sh){sh.remove();return}const w=document.querySelector('.preview');if(w){w.remove();history.pushState(null,'');return}if(trail.length>1){trail.pop();safe(trail.at(-1).f)()}});
const PATH={home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',friends:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-9 14-9 14 0M16 4a4 4 0 010 7M18 14c3 1 4 3 4 7',plus:'M12 5v14M5 12h14',chat:'M4 4h16v12H9l-5 4z',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-10 16-10 16 0',heart:'M12 21C-4 11 5-1 12 7c7-8 16 4 0 14z',save:'M6 3h12v18l-6-5-6 5z',share:'M13 5l8 7-8 7v-4c-6 0-8 2-10 5 0-7 3-11 10-11z',sound:'M4 9v6h4l6 5V4L8 9zM18 8c2 2 2 6 0 8',trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',flag:'M5 21V4h13l-3 5 3 5H5',lock:'M6 11h12v10H6zM9 11V7a3 3 0 016 0v4',pin:'M12 22c-10-11-6-19 0-19s10 8 0 19zM12 8v4',link:'M10 14l4-4M9 8l3-3a4 4 0 016 6l-3 3M15 16l-3 3a4 4 0 01-6-6l3-3',send:'M3 3l18 9-18 9 3-9zM6 12h8',image:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4',edit:'M4 20l1-5L16 4l4 4L9 19z',dots:'M5 12h.1M12 12h.1M19 12h.1',draft:'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5',up:'M12 19V5M6 11l6-6 6 6',down:'M7 3h11v10l-5 8c-3 0-2-4-2-6H4zM18 3h3v10h-3'};
const ic=(n,fill)=>'<svg class="ic'+(fill?' fill':'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PATH[n]+'"/></svg>';
const FILTERS={none:'none',Warm:'sepia(.35) saturate(1.3)',Cool:'hue-rotate(15deg) saturate(1.1) brightness(1.05)',Mono:'grayscale(1)',Vivid:'saturate(1.7) contrast(1.1)',Fade:'contrast(.85) brightness(1.15)'};
const playing=new Set(),hush=a=>{if(a){a.pause();playing.delete(a)}},sing=a=>{if(a){a.muted=muted;playing.add(a);a.play().catch(()=>{})}};
function tune(notes,step){const R=8000,n=R*8,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');b.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,R,true);b.setUint32(28,R*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const t=i/R,f=notes[Math.floor(t/step)%notes.length],d=t%step;b.setInt16(44+i*2,9000*Math.sin(2*Math.PI*f*t)*Math.exp(-5*d)+(t%.5<.06?7000*Math.sin(2*Math.PI*70*t):0),true)}return new Blob([b],{type:'audio/wav'})}
const TUNES={'Morning Walk':[[392,494,587,494],.5],'Night Ride':[[220,262,330,294],.25],'River Calm':[[330,392,440,523,440,392],1]};
let queued=null;
async function getSound(x){const q=[];for(let i=0;i<x.sn;i++)q.push((await getDoc(D(...P(x),'parts','s'+i))).data().d.toUint8Array());return new Blob(q,{type:x.stype})}
const layer=(box,x)=>{if(x.text){const d=el(box,esc(x.text),'otext');d.style.top=Math.min(85,Math.max(5,+x.ty||40))+'%';return d}};
const page=()=>el(m,'','page');

async function load(v){if(v.src||v.busy)return;v.busy=1;const x=v.item,a=[];
 for(let i=0;i<x.n;i++)a.push((await getDoc(D(...P(x),'parts',String(i)))).data().d.toUint8Array());
 v.src=URL.createObjectURL(new Blob(a,{type:x.type}));urls.push(v.src);if(x.sn){const q=[];for(let i=0;i<x.sn;i++)q.push((await getDoc(D(...P(x),'parts','s'+i))).data().d.toUint8Array());const u=URL.createObjectURL(new Blob(q,{type:x.stype}));urls.push(u);v.snd=new Audio(u);v.snd.loop=true;if(v.on&&v.isConnected)sing(v.snd)}v.busy=0;if(v.on)v.play?.().catch(()=>{})}
const io=new IntersectionObserver(l=>l.forEach(e=>{const v=e.target;v.on=e.isIntersecting;if(v.on){v.muted=muted||v.item.vol===0;v.volume=v.item.vol??1;safe(load)(v);if(v.src)v.play?.().catch(()=>{});sing(v.snd)}else{v.pause?.();hush(v.snd)}}),{threshold:.6});

async function play(list){const g=gen;m.className='feed';m.innerHTML='';
 if(!list.length)el(m,'No videos yet. Tap the plus button to post.','page');
 for(const x of list){const u=await who(x.uid);if(g!==gen)return;const s=document.createElement('section'),v=document.createElement(x.type?.startsWith('image/')?'img':'video');v.alt='';
  v.loop=v.playsInline=true;v.muted=muted;v.item=x;v.onclick=()=>v.play&&(v.paused?v.play():v.pause());s.append(v);m.append(s);v.style.filter=FILTERS[x.filter]||'none';layer(s,x);if(x.sname&&x.sn&&!x.mine)btn(s,ic('sound')+' '+esc(x.sname)+' · Use sound',async()=>{say('Loading sound');queued={name:x.sname,blob:await getSound(x)};$('file').click()},'sname');
  const side=el(s,'','side'),cap=el(s,'','cap');btn(cap,'@'+nm(u),()=>profile(x.uid));el(cap,esc(x.note)+(x.place?'<br>'+ic('pin')+' '+esc(x.place):'')+(x.link?.startsWith('https://')?'<br><a style="color:#38d9a9" target="_blank" rel="noopener" href="'+esc(x.link)+'">'+ic('link')+' Link</a>':''));
  const L=D(...P(x),'likes',me),S=D('users',me,'saves',x.id),count=async k=>(await getCountFromServer(C(...P(x),k))).data().count;
  let liked=(await getDoc(L)).exists(),saved=(await getDoc(S)).exists(),n=await count('likes');
  const lt=()=>ic('heart',liked)+'<br>'+n;
  btn(side,lt(),async b=>{if(liked)await deleteDoc(L);else{await setDoc(L,{t:Date.now()});notify(x.uid,'like')}liked=!liked;n+=liked?1:-1;b.innerHTML=lt()});
  if(x.comments!==false)btn(side,ic('chat')+'<br>'+await count('comments'),b=>comments(x,b));
  btn(side,ic('save',saved),async b=>{saved?await deleteDoc(S):await setDoc(S,{t:Date.now()});saved=!saved;b.innerHTML=ic('save',saved)});
  btn(side,ic('share'),async()=>{const url=location.href.split('#')[0]+'#'+x.id;if(navigator.share)await navigator.share({url}).catch(()=>{});else{await navigator.clipboard.writeText(url);say('Link copied')}});
  btn(side,ic('sound'),()=>{muted=!muted;m.querySelectorAll('video').forEach(q=>q.muted=muted||q.item.vol===0);playing.forEach(a=>a.muted=muted)});
  if(v.tagName!=='VIDEO'&&!x.sn)side.children[side.children.length-1].hidden=true;
  if(x.uid===me)btn(side,ic('trash'),async()=>{if(!confirm('Delete this video?'))return;for(let i=0;i<x.n;i++)await deleteDoc(D(...P(x),'parts',String(i)));for(let i=0;i<(x.sn||0);i++)await deleteDoc(D(...P(x),'parts','s'+i));await deleteDoc(D(...P(x)));home()});
  else btn(side,ic('flag'),async()=>{await addDoc(C('reports'),{from:me,video:x.id,t:Date.now()});say('Report sent')});
  io.observe(v)}}

const recent=async()=>(await all(query(C('videos'),orderBy('t','desc'),limit(30)))).filter(v=>v.ready);
async function home(){mark('home',home);screen('home');const g=gen;for(const [k,t] of [['all','For You'],['fol','Following']])btn($('top'),t,()=>{feedTab=k;home()},feedTab===k?'on':'');
 let l=await recent();if(feedTab==='fol'){const f=(await all(C('users',me,'following'))).map(d=>d.id);l=l.filter(v=>f.includes(v.uid))}
 const h=location.hash.slice(1);if(h){const d=await getDoc(D('videos',h));if(d.exists())l=[{id:h,...d.data()},...l.filter(v=>v.id!==h)];history.replaceState(null,'',location.pathname)}
 if(g===gen)await play(l)}
const ago=t=>{const m=Math.floor((Date.now()-t)/60000);return m<1?'now':m<60?m+'m':m<1440?Math.floor(m/60)+'h':Math.floor(m/1440)+'d'};
async function comments(x,badge){const wrap=el(document.body,'','sheetwrap'),sheet=el(wrap,'','sheet');history.pushState(null,'');wrap.onclick=e=>{if(e.target===wrap)history.back()};
 const head=el(sheet,'','shead');let top=false;btn(head,'Sort',b=>{top=!top;b.textContent=top?'Top':'Sort';return draw()},'plain');const title=el(head,'Comments');btn(head,'✕',()=>history.back(),'xbtn').setAttribute('aria-label','Close');const list=el(sheet,'','clist'),note=el(sheet,'','replying'),bar=el(sheet,'','cbar'),i=document.createElement('input');i.placeholder='Add comment...';i.maxLength=300;let reply=null;
 const draw=async()=>{const l=(await all(C(...P(x),'comments'))).sort((a,b)=>a.t-b.t);if(top)for(const c of l)c.n=(await getCountFromServer(C(...P(x),'comments',c.id,'likes'))).data().count;if(top)l.sort((a,b)=>b.n-a.n);title.textContent=l.length+(l.length===1?' comment':' comments');if(badge)badge.innerHTML=ic('chat')+'<br>'+l.length;list.innerHTML='';if(!l.length)el(list,'Be the first to comment.','time');
  for(const c of l){const u=await who(c.uid),row=el(list,'','cm');btn(row,pic(u.photo,'av small'),()=>{wrap.remove();return profile(c.uid)},'plain');const body=el(row,'<small>'+nm(u)+'</small><div>'+esc(c.text)+'</div>'+(c.img?pic(c.img,'cimg'):''),'cbody'),acts=el(body,'<span>'+ago(c.t)+'</span>','acts');
   btn(acts,'Reply',()=>{reply=c.uid;note.textContent='Replying to '+u.name;i.value='@'+u.name+' ';i.focus()},'plain');
   if(c.uid===me||x.uid===me)btn(acts,'Delete',async()=>{await deleteDoc(D(...P(x),'comments',c.id));await draw()},'plain');
   const L=D(...P(x),'comments',c.id,'likes',me);let on=(await getDoc(L)).exists(),n=(await getCountFromServer(C(...P(x),'comments',c.id,'likes'))).data().count;
   const face=()=>ic('heart',on)+' '+n;btn(acts,face(),async b=>{on?await deleteDoc(L):await setDoc(L,{t:Date.now()});on=!on;n+=on?1:-1;b.innerHTML=face()},'plain like').setAttribute('aria-label','Like comment');const K='no'+me+c.id;let no=false;try{no=!!localStorage.getItem(K)}catch(e){}const down=btn(acts,ic('down'),b=>{no=!no;try{no?localStorage.setItem(K,1):localStorage.removeItem(K)}catch(e){}b.classList.toggle('on',no)},no?'plain on':'plain');down.setAttribute('aria-label','Dislike')}};
 const post=async img=>{const t=i.value.trim();if(!t&&!img)return;i.value='';note.textContent='';await addDoc(C(...P(x),'comments'),{uid:me,text:t,...(img&&{img}),t:Date.now()});await notify(x.uid,'comment',t);if(reply&&reply!==x.uid)await notify(reply,'mention');reply=null;await draw()};
 const u=await who(me);el(bar,pic(u.photo,'av small'));bar.append(i);btn(bar,ic('image'),async()=>post(await shrink(600)),'plain').setAttribute('aria-label','Add photo');btn(bar,ic('send'),()=>post(),'go').setAttribute('aria-label','Send');i.onkeydown=e=>{if(e.key==='Enter')safe(post)()};await draw()}
function form(p,hint,fn){const i=document.createElement('input');i.placeholder=hint;i.maxLength=300;p.append(i);btn(p,'Send',async()=>{const t=i.value.trim();if(t){i.value='';await fn(t)}},'go')}

async function friends(){mark('friends',friends);screen('friends');const p=page();el(p,'<h2>Friends</h2>');const i=document.createElement('input');i.placeholder='Search by name';p.append(i);const box=el(p,'','page');
 const list=(await all(query(C('users'),limit(200)))).filter(u=>u.id!==me);
 const show=async()=>{const q=i.value.toLowerCase(),rows=[];for(const u of list.filter(u=>u.name.toLowerCase().includes(q)).slice(0,30))rows.push(await who(u.id));if(q!==i.value.toLowerCase())return;box.innerHTML='';for(const u of rows)btn(box,pic(u.photo,'av small')+'<span><b>'+nm(u)+'</b><small>'+esc(u.username?'@'+u.username:u.bio||'On Vibzo')+'</small></span>',()=>profile(u.id),'row person')};i.oninput=safe(show);await show()}
const seen=o=>{try{return +localStorage.getItem('seen'+me+o)||0}catch(e){return 0}};
async function activity(){mark('activity',activity);screen('inbox');const p=page();btn(p,'‹ Inbox',()=>history.back());el(p,'<h3>Activity</h3>');
 const what={like:'liked your post',comment:'commented',follow:'followed you',mention:'mentioned you'},l=(await all(C('users',me,'inbox'))).filter(n=>what[n.type]).sort((a,b)=>b.t-a.t).slice(0,40);
 if(!l.length)el(p,'Nothing new.');for(const n of l){const u=await who(n.from);btn(p,pic(u.photo,'av small')+' '+nm(u)+' '+what[n.type],()=>profile(n.from),'row')}}
async function inbox(){mark('inbox',inbox);screen('inbox');const p=el(m,'','inbox');el(p,'<h2>Inbox</h2>','ihead');
 const ids=new Set();for(const n of await all(C('users',me,'inbox')))if(n.type==='msg'||n.type==='sent')ids.add(n.type==='sent'?n.to:n.from);
 for(const k of ['following','followers'])for(const d of await all(C('users',me,k)))ids.add(d.id);
 const list=[];for(const id of [...ids].slice(0,30)){const last=(await all(query(C('chats',[me,id].sort().join('_'),'m'),orderBy('t','desc'),limit(1))))[0];list.push({u:await who(id),last})}
 list.sort((a,b)=>(b.last?.t||0)-(a.last?.t||0));
 const top=el(p,'','people');for(const {u} of list.slice(0,10))btn(top,pic(u.photo,'av ring')+'<small>'+esc(u.name)+'</small>',()=>chat(u.id));
 btn(p,'<span class="av round">'+ic('heart')+'</span><span><b>Activity</b><small>Likes, comments and new followers</small></span><i></i>',activity,'conv');
 for(const {u,last} of list){const fresh=last&&last.from!==me&&last.t>seen(u.id);btn(p,pic(u.photo)+'<span><b>'+nm(u)+'</b><small>'+(last?(last.from===me?'You: ':'')+esc(last.img?'Photo':last.text)+' · '+new Date(last.t).toLocaleString('en',{weekday:'short',hour:'numeric',minute:'2-digit'}):'Say hello')+'</small></span><i class="'+(fresh?'dot':'')+'"></i>',()=>chat(u.id),'conv')}
 if(!list.length)el(p,'Follow someone to start chatting.','page')}
const pic=(src,c='av')=>/^(data:image\/|https:)/.test(src||'')?'<img class="'+c+'" alt="" src="'+esc(src)+'">':'<span class="'+c+'"></span>';
const shrink=(size)=>new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=safe(async()=>{const b=await createImageBitmap(i.files[0]),k=Math.min(1,size/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))});i.click()});
async function chat(o){mark('chat'+o,()=>chat(o));screen('inbox');$('nav').hidden=true;const u=await who(o),pair=[me,o].sort().join('_'),p=el(m,'','chat');
 const head=el(p,'','chead');btn(head,'‹',()=>history.back(),'plain back');btn(head,pic(u.photo,'av small')+'<span><b>'+nm(u)+'</b><small>'+esc(u.username?'@'+u.username:'View profile')+'</small></span>',()=>profile(o),'plain who');
 const box=el(p,'','msgs'),quick=el(p,'','chips'),bar=el(p,'','cbar'),i=document.createElement('input');i.placeholder='Message...';i.maxLength=500;
 const send=async(text,img)=>{await addDoc(C('chats',pair,'m'),{from:me,text,...(img&&{img}),t:Date.now()});await addDoc(C('users',me,'inbox'),{from:me,to:o,type:'sent',t:Date.now()});await notify(o,'msg')};
 btn(quick,ic('heart',1)+' Love',()=>send('Love'));btn(quick,'Share profile',()=>send(location.origin+location.pathname+'?u='+me));for(const t of ['Hello','Miss you'])btn(quick,t,()=>send(t));
 bar.append(i);btn(bar,ic('image'),async()=>send('',await shrink(600)),'plain').setAttribute('aria-label','Send photo');
 const go=async()=>{const t=i.value.trim();if(t){i.value='';await send(t)}};btn(bar,ic('send'),go,'go').setAttribute('aria-label','Send');i.onkeydown=e=>{if(e.key==='Enter')safe(go)()};
 stop=onSnapshot(query(C('chats',pair,'m'),orderBy('t','desc'),limit(50)),snap=>{box.innerHTML='';let last=0;snap.docs.map(d=>d.data()).sort((a,b)=>a.t-b.t).forEach(x=>{if(x.t-last>600000)el(box,new Date(x.t).toLocaleString('en',{weekday:'long',hour:'numeric',minute:'2-digit'}),'time');last=x.t;const mine=x.from===me,row=el(box,mine?'':pic(u.photo,'av tiny'),'line'+(mine?' mine':''));el(row,x.img?pic(x.img,'photo'):esc(x.text),'bubble')});box.scrollTop=box.scrollHeight;try{localStorage.setItem('seen'+me+o,Date.now())}catch(e){}},e=>say(e.code))}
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
 if(id===me){btn(p,ic('edit')+' Edit profile',edit);btn(p,ic('draft')+' Guide',async()=>{const r=await fetch('README.md');if(!r.ok)return say('README.md is missing');const t=await r.text();screen('me');const g=page();btn(g,'← Profile',()=>profile(me));el(g,'<pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(t)+'</pre>')});btn(p,'Log out',()=>signOut(auth))}
 else{const F=D('users',me,'following',id),G=D('users',id,'followers',me),f=(await getDoc(F)).exists();
  btn(p,f?'Unfollow':'Follow',async()=>{if(f){await deleteDoc(F);await deleteDoc(G)}else{await setDoc(F,{t:Date.now()});await setDoc(G,{t:Date.now()});await notify(id,'follow')}profile(id)},'go');btn(p,ic('chat')+' Message',()=>chat(id))}
 const tabs=el(p,'','tabs'),g=el(p,'','grid'),grid=l=>{g.innerHTML='';l.forEach(v=>{const one=async()=>{mark('video'+v.id,one);screen();btn($('top'),'← Profile',()=>profile(id));await play([v])};btn(g,(v.cover?.startsWith('data:image/')?'<img style="width:100%;height:100%;object-fit:cover" alt="video" src="'+esc(v.cover)+'">':esc(v.note.slice(0,30)||'Post'))+(v.mine?ic('lock'):''),one)})};
 btn(tabs,'Videos',()=>grid(vids));if(id===me){btn(tabs,ic('lock')+' Private',async()=>grid((await all(C('users',me,'private'))).filter(v=>v.ready).map(v=>({...v,mine:true}))));
 btn(tabs,ic('draft')+' Drafts',async()=>{const l=(await idb('readonly',o=>o.getAll())).filter(d=>d.uid===me);g.innerHTML='';if(!l.length)say('No drafts');l.forEach(d=>btn(g,(d.cover?'<img style="width:100%" alt="draft" src="'+esc(d.cover)+'">':'')+'Draft',()=>compose(d.file,d)))})}if(id===me)btn(tabs,ic('save')+' Saved',async()=>{const l=[];for(const s of await all(C('users',me,'saves'))){const d=await getDoc(D('videos',s.id));if(d.exists())l.push({id:s.id,...d.data()})}grid(l)});grid(vids)}

const small=async(file,size,q)=>{const b=await createImageBitmap(file),k=Math.min(1,size/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)};
const idb=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('vibzo-drafts',1);o.onupgradeneeded=()=>o.result.createObjectStore('d',{keyPath:'key'});o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('d',mode),q=fn(t.objectStore('d'));t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)}});
const frame=(v,at)=>new Promise(ok=>{v.onseeked=()=>{const c=document.createElement('canvas');c.width=180;c.height=240;const k=Math.max(180/v.videoWidth,240/v.videoHeight);c.getContext('2d').drawImage(v,(180-v.videoWidth*k)/2,(240-v.videoHeight*k)/2,v.videoWidth*k,v.videoHeight*k);ok(c.toDataURL('image/jpeg',.7))};v.currentTime=at});
async function editor(file){mark('compose',()=>editor(file));screen();$('nav').hidden=true;
 const e={text:'',ty:40,filter:'none',vol:1,sound:null},photo=file.type.startsWith('image/'),url=URL.createObjectURL(file);urls.push(url);let audio=null;
 const p=el(m,'','editor'),stage=el(p,'','stage'),v=document.createElement(photo?'img':'video');v.src=url;v.alt='';v.loop=v.autoplay=v.playsInline=true;stage.append(v);v.play?.().catch(()=>{});
 btn(p,'‹',()=>history.back(),'eback');const pill=btn(p,'Add sound',()=>sounds(),'pill'),tools=el(p,'','tools'),panel=el(p,'','panel');let label;
 const use=(name,blob)=>{e.sound=blob&&{name,blob};pill.textContent=name||'Add sound';hush(audio);audio=null;if(blob){const u=URL.createObjectURL(blob);urls.push(u);audio=new Audio(u);audio.loop=true;const was=muted;muted=false;sing(audio);muted=was}};
 const drawText=()=>{label?.remove();label=layer(stage,e);if(label)label.onpointermove=ev=>{if(!ev.buttons&&ev.pointerType==='mouse')return;const b=stage.getBoundingClientRect();e.ty=Math.round((ev.clientY-b.top)/b.height*100);label.style.top=Math.min(85,Math.max(5,e.ty))+'%'}};
 btn(tools,'<b>Aa</b><small>Text</small>',()=>{const t=prompt('Your text (drag it to move)',e.text);if(t!==null){e.text=t.slice(0,80);drawText()}});
 btn(tools,ic('image')+'<small>Filters</small>',()=>{panel.innerHTML='';for(const [n,css] of Object.entries(FILTERS))btn(panel,n==='none'?'Original':n,()=>{e.filter=n;v.style.filter=css})});
 btn(tools,ic('sound')+'<small>Volume</small>',()=>{panel.innerHTML='';for(const [t,set,val] of [['Original',x=>{e.vol=x;v.volume=x},e.vol],['Added sound',x=>{if(audio)audio.volume=x},audio?.volume??1]]){const l=el(panel,t,'vol'),i=document.createElement('input');i.type='range';i.max=1;i.step=.1;i.value=val;i.oninput=()=>set(+i.value);l.append(i)}});
 const end=el(p,'','ebar');if(queued){use(queued.name,queued.blob);queued=null}
 btn(end,'Next',()=>{hush(audio);return compose(file,{edit:e})},'go');
 let fav=[];try{fav=JSON.parse(localStorage.getItem('fav')||'[]')}catch(x){}
 const mine=[];function sounds(){panel.innerHTML='';const sh=el(panel,'','sounds'),tabs=el(sh,'','tabs'),find=document.createElement('input'),list=el(sh,'','slist');find.placeholder='Search sounds';sh.insertBefore(find,list);let tab='For You';
  let shared=null;const show=()=>{list.innerHTML='';if(tab==='Community'){if(!shared)return el(list,'Loading...','time');for(const t of shared.filter(t=>t.sname.toLowerCase().includes(find.value.toLowerCase())))btn(list,'<b>'+esc(t.sname)+'</b><small>Shared by '+esc(t.by)+'</small>',async()=>use(t.sname,await getSound(t)),'pick wide');if(!shared.length)el(list,'No shared sounds yet. Post a video with your sound.','time');return}const items=tab==='My Sounds'?mine:Object.keys(TUNES).filter(n=>tab==='For You'||fav.includes(n)).map(n=>({n}));for(const t of items.filter(t=>t.n.toLowerCase().includes(find.value.toLowerCase()))){const row=el(list,'','srow');btn(row,'<b>'+esc(t.n)+'</b><small>'+(t.blob?'From your phone':'Vibzo original · 0:08')+'</small>',()=>use(t.n,t.blob||tune(...TUNES[t.n])),'pick');if(!t.blob)btn(row,ic('save',fav.includes(t.n)),()=>{fav=fav.includes(t.n)?fav.filter(a=>a!==t.n):[...fav,t.n];try{localStorage.setItem('fav',JSON.stringify(fav))}catch(x){}show()}).setAttribute('aria-label','Favorite')}
   if(tab==='My Sounds')btn(list,'Add music from phone',()=>{const i=document.createElement('input');i.type='file';i.accept='audio/*';i.onchange=()=>{const f=i.files[0];if(!f)return;if(f.size>3*1024*1024)return say('Choose audio under 3 MB');const n=f.name.slice(0,40);mine.push({n,blob:f});use(n,f);show()};i.click()})};
  for(const t of ['For You','Community','Favorites','My Sounds'])btn(tabs,t,async()=>{tab=t;show();if(t==='Community'&&!shared){const seen=new Set(),l=[];for(const x of (await recent()).filter(v=>v.sn&&v.sname)){if(!seen.has(x.sname)){seen.add(x.sname);l.push({...x,by:(await who(x.uid)).name})}}shared=l;if(tab===t)show()}});find.oninput=show;const f=el(sh,'','tabs');btn(f,'No sound',()=>use('',null));btn(f,'Done',()=>{panel.innerHTML=''});show()}}
async function compose(file,d={}){mark('compose',()=>compose(file,d));screen();$('nav').hidden=true;
 const o={key:d.key||me+Date.now(),uid:me,file,note:d.note||'',place:d.place||'',link:d.link||'',mine:!!d.mine,comments:d.comments!==false,cover:d.cover||'',tags:d.tags||[],edit:d.edit||{}};
 const p=el(m,'','compose'),url=URL.createObjectURL(file),photo=file.type.startsWith('image/');urls.push(url);
 const top=el(p,'','bar');btn(top,'‹ Back',home);btn(top,'Preview',()=>{const w=el(document.body,'','preview'),v=document.createElement(photo?'img':'video');v.src=url;v.controls=v.autoplay=v.playsInline=true;w.append(v);btn(w,'Close',()=>w.remove())});
 const head=el(p,'','head'),note=document.createElement('textarea');note.placeholder='Add description...';note.maxLength=300;note.value=o.note;note.oninput=()=>o.note=note.value;head.append(note);
 const thumb=el(head,'<img alt="cover">','thumb'),img=thumb.querySelector('img'),probe=document.createElement('video');probe.muted=probe.playsInline=true;probe.preload='auto';
 probe.onloadeddata=safe(async()=>{probe.onloadeddata=null;if(!o.cover)o.cover=await frame(probe,.1);img.src=o.cover});if(photo){if(!o.cover)o.cover=await small(file,240,.7);img.src=o.cover}else probe.src=url;if(o.cover)img.src=o.cover;
 const range=document.createElement('input');range.type='range';range.max=100;range.hidden=true;range.onchange=safe(async()=>{o.cover=await frame(probe,(probe.duration||1)*range.value/101);img.src=o.cover});
 if(!photo)btn(thumb,'Edit cover',()=>{range.hidden=!range.hidden});p.append(range);
 const add=t=>{note.value=(note.value+' '+t).trim().slice(0,300);o.note=note.value;note.focus()};
 const chips=el(p,'','chips');btn(chips,'# Hashtags',()=>add('#'));const found=el(p,'','chips');
 btn(chips,'@ Mention',async()=>{found.innerHTML='';for(const u of (await all(query(C('users'),limit(50)))).filter(u=>u.id!==me))btn(found,esc(u.name),()=>{add('@'+u.name);o.tags.push(u.id);found.innerHTML=''})});
 const row=(label,fn)=>{const b=btn(p,label(),async()=>{await fn();b.innerHTML=label()},'line')};
 row(()=>ic('pin')+' '+(o.place?esc(o.place):'Location'),()=>{o.place=(prompt('Location',o.place)??o.place).slice(0,60)});
 row(()=>ic('lock')+(o.mine?' Only me can view this post':' Everyone can view this post'),()=>{o.mine=!o.mine});
 row(()=>ic('link')+' '+(o.link?esc(o.link):'Link'),()=>{const t=prompt('Link (https://...)',o.link);if(t===null)return;if(t&&!t.startsWith('https://'))return say('Link must start with https://');o.link=t.slice(0,200)});
 row(()=>ic('dots')+' More: comments '+(o.comments?'on':'off'),()=>{o.comments=!o.comments});
 const end=el(p,'','bar');btn(end,ic('draft')+' Drafts',async()=>{await idb('readwrite',s=>s.put(o));say('Saved to drafts');await home()});
 const send=btn(end,ic('up')+' Post',async()=>{send.disabled=true;try{await publish(o)}finally{send.disabled=false}},'go')}
async function publish(o){const f=o.file,id=doc(C('videos')).id,x={id,uid:me,mine:o.mine},r=D(...P(x)),S=700000,n=Math.ceil(f.size/S);
 await setDoc(r,{uid:me,t:Date.now(),n,type:f.type||'video/mp4',note:o.note,place:o.place,link:o.link,comments:o.comments,cover:o.cover,ready:false,text:o.edit.text||'',ty:o.edit.ty||40,filter:o.edit.filter||'none',vol:o.edit.vol??1,sname:o.edit.sound?.name||'',stype:o.edit.sound?.blob.type||'',sn:Math.ceil((o.edit.sound?.blob.size||0)/S)});
 const a=o.edit.sound?.blob;for(let i=0;a&&i<Math.ceil(a.size/S);i++)await setDoc(D(...P(x),'parts','s'+i),{d:Bytes.fromUint8Array(new Uint8Array(await a.slice(i*S,(i+1)*S).arrayBuffer()))});
 for(let i=0;i<n;i++){$('msg').textContent='Uploading '+Math.round(i/n*100)+'%';await setDoc(D(...P(x),'parts',String(i)),{d:Bytes.fromUint8Array(new Uint8Array(await f.slice(i*S,(i+1)*S).arrayBuffer()))})}
 await updateDoc(r,{ready:true});if(!o.mine)for(const t of new Set(o.tags))await notify(t,'mention');await idb('readwrite',s=>s.delete(o.key));say('Posted');await home()}
$('file').onchange=safe(async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;if(f.type.startsWith('image/'))return editor(await(await fetch(await small(f,1280,.8))).blob());if(f.size>15*1024*1024)return say('Choose a video under 15 MB');await editor(f)});
for(const [k,t,fn] of [['home','Home',home],['friends','Friends',friends],['add','',()=>$('file').click()],['inbox','Inbox',inbox],['me','Profile',()=>profile(me)]]){const b=btn($('nav'),ic(k==='me'?'user':k==='add'?'plus':k==='inbox'?'chat':k)+(t&&'<br>'+t),fn,k==='add'?'go':'');b.dataset.k=k;if(!t)b.setAttribute('aria-label','Create post')}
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
