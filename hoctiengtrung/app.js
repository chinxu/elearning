{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const main=$('#main'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const han=c=>/[\u4e00-\u9fff〇]/.test(c);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IC={say:'<svg class="ic" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>',pen:'<svg class="ic" viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>'};
const LV=[['Sơ cấp 1','Chào hỏi, số đếm, gia đình, giờ giấc, mua bán. Tầm HSK 1.'],['Sơ cấp 2','Kể việc đã làm, hỏi đường, so sánh, gọi món. Tầm HSK 2.'],['Trung cấp','Câu chữ 把, chữ 被, các cặp liên từ, bài đọc ngắn. Tầm HSK 3.']];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuf(a).slice(0,n);
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const d10=x=>(Math.round(x*10)/10).toString().replace('.',',');
let DATA=[],ALL=[],ST=null,STP=null,clean=[];
const toast=(t,ms=3800)=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,ms)};

/* ---------- tiến độ: máy này + tài khoản ---------- */
const KEY='hoc-tieng-trung',OPT='hoc-tieng-trung-opt';
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const blank=()=>({v:1,ep:0,L:{},T:{},W:{},C:{},D:{}});
let S={...blank(),...ls.get(KEY)};
const opt={py:1,vi:1,me:1,anim:calm?0:1,bw:1,paint:0,rate:.8,voice:'',...ls.get(OPT)};
const newer=(a,b,t)=>{for(const k in b)if(!a[k]||t(b[k])>t(a[k]))a[k]=b[k]};
function merge(o){
  if(!o||o.v!==1)return;o={...blank(),...JSON.parse(JSON.stringify(o))};
  if(o.ep>S.ep){S=o;return}if(o.ep<S.ep)return;
  for(const k in o.L){const a=S.L[k]??={b:0,s:{}},b=o.L[k];a.b=Math.max(a.b||0,b.b||0);a.s={...b.s,...a.s};a.d=a.d||b.d}
  for(const k in o.T)S.T[k]=Math.max(S.T[k]||0,o.T[k]);
  newer(S.W,o.W,x=>x);newer(S.C,o.C,x=>x[2]);Object.assign(S.D,o.D);
}
let ref=null,ready=false,busy=false,sent='',tm=0;
function save(){S.D[day()]=1;ls.set(KEY,S);clearTimeout(tm);tm=setTimeout(push,1200)}
async function push(){
  if(!ref||!ready)return;if(busy){tm=setTimeout(push,1200);return}
  const j=JSON.stringify(S);if(j===sent)return;busy=true;
  try{await ref.set(JSON.parse(j));sent=j;$('#sync').textContent='Tiến độ đã lưu vào tài khoản, mở máy khác vẫn học tiếp được.'}
  catch{$('#sync').textContent='Chưa lưu được lên tài khoản. Tiến độ vẫn giữ trên máy này.'}
  busy=false;
}
$('#sync').textContent='Tiến độ đang lưu trên máy này.';
async function online(){
  try{const[db,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!u)return;
    const id=await u.id();if(!id)return;ref=db.doc('data/users/'+id+'/progress');
    ref.onSnapshot(s=>{const b=JSON.stringify(S);if(s.exists)merge(s.data());ls.set(KEY,S);
      if(!s.metadata?.fromCache&&!ready){ready=true;push()}
      if(JSON.stringify(S)!==b&&DATA.length&&/^(|#lo-trinh)$/.test(location.hash))route()},()=>{})}catch{}
}
/* ---------- đọc tiếng ---------- */
const syn=window.speechSynthesis;let VO=[],tts=null;
const loadV=()=>{try{VO=syn.getVoices().filter(v=>/^(zh|cmn)/i.test(v.lang)&&!/HK|yue|Hant-HK/i.test(v.lang)).sort((a,b)=>/CN|Hans/i.test(b.lang)-/CN|Hans/i.test(a.lang))}catch{VO=[]}drawV()};
function drawV(){const s=$('#voice');s.replaceChildren(...VO.map(v=>new Option(v.name,v.voiceURI)),...(tts?[new Option('Giọng Claude','claude')]:[]));
  if(!s.length)s.add(new Option('Chưa có giọng tiếng Trung',''));
  if([...s.options].some(o=>o.value===opt.voice))s.value=opt.voice;
  $('#vnote').textContent=VO.length?'':'Máy chưa cài giọng tiếng Trung. Trên Windows: Cài đặt > Thời gian và ngôn ngữ > Giọng nói > Thêm giọng nói > Tiếng Trung (Giản thể), rồi mở lại trang.'}
if(syn){loadV();syn.addEventListener?.('voiceschanged',loadV)}else drawV();
(async()=>{try{tts=await claude.use('tts');drawV()}catch{}})();
const canSay=()=>VO.length>0||!!tts;
const hush=()=>{try{syn?.cancel()}catch{}try{tts?.stop()}catch{}};
function say1(t,rate){return new Promise(ok=>{
  const id=opt.voice||(VO[0]?.voiceURI??'claude'),v=VO.find(x=>x.voiceURI===id)||(id==='claude'&&tts?null:VO[0]);
  if(v){const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=rate;u.onend=()=>ok(1);u.onerror=()=>ok(0);say1.u=u;syn.speak(u)}
  else if(tts)tts.speak(t,{language:'zh',rate:Math.max(.7,rate)}).then(()=>ok(1),e=>{if(e?.code!=='viewer_stopped')toast('Chưa đọc được. Thử bấm lại sau vài giây.');ok(0)});
  else{toast('Máy chưa có giọng đọc tiếng Trung. Bấm nút cài đặt ở góc phải để xem cách thêm.',6000);ok(0)}})}
let run=0;
async function say(t,rate=opt.rate){hush();run++;return say1(t,rate)}
async function sayAll(a){hush();const r=++run;for(const t of a){if(r!==run)return;if(!await say1(t,opt.rate))return}}

/* ---------- hiển thị câu ---------- */
const txt=t=>t.map(x=>x[0]).join('');
const tok=t=>t.map(x=>x.length<2?`<span class="tk pu"><b>${esc(x[0])}</b></span>`:`<span class="tk" data-say="${esc(x[0])}"><b lang="zh-CN">${x[0]}</b><i>${x[1]}</i><u>${x[2]}</u></span>`).join('');
const sayB=(t,l='Nghe')=>`<button class="say" data-say="${esc(t)}" aria-label="${l}">${IC.say}</button>`;
const exH=e=>`<div class="ex">${sayB(txt(e.t),'Nghe cả câu')}<div>${tok(e.t)}<span class="me">${e.v}</span></div></div>`;
const tog=()=>`<div class="tog" aria-label="Ẩn hiện">${[['py','Pinyin'],['vi','Cách đọc kiểu Việt'],['me','Nghĩa']].map(([k,l])=>`<button data-tog="${k}" aria-pressed="${!!opt[k]}">${l}</button>`).join('')}</div>`;
const look=()=>{for(const[k,c]of[['py','nopy'],['vi','novi'],['me','nome']])document.body.classList.toggle(c,!opt[k])};look();
document.addEventListener('click',e=>{
  const s=e.target.closest('[data-say]');if(s){say(s.dataset.say);return}
  const t=e.target.closest('[data-tog]');if(t){opt[t.dataset.tog]=opt[t.dataset.tog]?0:1;ls.set(OPT,opt);look();$$(`[data-tog=${t.dataset.tog}]`).forEach(b=>b.setAttribute('aria-pressed',!!opt[t.dataset.tog]))}
});
/* ---------- nét chữ ---------- */
const GRID='<svg class="g" viewBox="0 0 100 100"><path d="M0 50H100M50 0V100M0 0L100 100M100 0L0 100" fill="none" stroke="#f0a79d" stroke-width=".5" stroke-dasharray="2 1.6"/></svg>';
function strokes(){return STP??=fetch('strokes.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>ST=Object.fromEntries(a.map(x=>[x.c,x]))).catch(e=>{STP=null;throw e})}
const thumb=(c,upto,hot)=>`<svg viewBox="-60 -60 1144 1144" aria-hidden="true"><g transform="scale(1,-1) translate(0,-900)">${ST[c].strokes.map((d,i)=>`<path d="${d}" fill="${i===hot?'#d32a17':i<upto?'#121a3d':'#d9dff5'}"/>`).join('')}</g></svg>`;
function dir(m){const a=m[0],b=m.at(-1),x=b[0]-a[0],y=b[1]-a[1],ch=Math.hypot(x,y);let L=0;for(let i=1;i<m.length;i++)L+=Math.hypot(m[i][0]-m[i-1][0],m[i][1]-m[i-1][1]);
  if(L>ch*1.22)return'nét gập hoặc có móc, nhìn kỹ chữ mẫu';
  if(Math.abs(y)<Math.abs(x)*.38)return x>0?'nét ngang, kéo từ trái sang phải':'kéo từ phải sang trái';
  if(y<0&&Math.abs(x)<-y*.28)return'nét sổ, kéo thẳng từ trên xuống';
  if(y<0)return x<0?'nét phẩy, kéo chéo xuống bên trái':ch<330?'nét chấm, ấn xuống bên phải':'nét mác, kéo chéo xuống bên phải';
  return'nét hất, đưa chéo lên bên phải'}
function writer(el,c,o={}){const w=el.clientWidth||300;return HanziWriter.create(el,c,{width:w,height:w,padding:w*.06,charDataLoader:(x,ok)=>ok(ST[x]),strokeColor:'#121a3d',outlineColor:'#d3daf3',drawingColor:'#1f3fc4',highlightColor:'#d32a17',radicalColor:null,drawingWidth:Math.max(16,w*.05)*(w>300?1:1),strokeAnimationSpeed:calm?6:1,delayBetweenStrokes:calm?0:260,...o})}
const fit=(el,ws)=>{let w=el.clientWidth;const ro=new ResizeObserver(()=>{const n=el.clientWidth;if(!n||Math.abs(n-w)<3)return;w=n;ws().forEach(x=>x?.updateDimensions({width:n,height:n,padding:n*.06}))});ro.observe(el);clean.push(()=>ro.disconnect())};

/* ---------- bút vẽ kiểu paint ---------- */
const TOOL=`<div class="tool" aria-label="Dụng cụ vẽ">${['Nét mảnh','Nét vừa','Nét đậm'].map((l,k)=>`<button data-bw="${k}" aria-label="${l}"><i style="width:${8+k*7}px;height:${8+k*7}px"></i></button>`).join('')}<button class="un">Xóa nét cuối</button><button class="cl">Xóa hết</button><button class="mo">Nét mờ</button></div>`;
function brush(cv,bar){
  const g=cv.getContext('2d'),W=[.018,.034,.056];let ink=[],cur=null;
  const seg=(s,k)=>{const a=s.p[Math.max(0,k-1)],b=s.p[k],z=s.p[Math.max(0,k-2)];g.strokeStyle='#1f3fc4';g.lineCap=g.lineJoin='round';g.lineWidth=W[s.w]*(.45+b[2]);g.beginPath();g.moveTo((z[0]+a[0])/2,(z[1]+a[1])/2);g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);g.stroke()};
  const tail=s=>{const a=s.p.at(-2)||s.p[0],b=s.p.at(-1);g.lineWidth=W[s.w]*(.45+b[2]);g.beginPath();g.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);g.lineTo(b[0],b[1]);g.stroke()};
  const all=()=>{g.clearRect(0,0,1,1);for(const s of ink){s.p.forEach((_,k)=>seg(s,k));tail(s)}};
  const size=()=>{const w=cv.parentNode.clientWidth,r=Math.min(3,devicePixelRatio||1);if(!w)return;cv.width=cv.height=Math.round(w*r);g.setTransform(cv.width,0,0,cv.width,0,0);all()};
  const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,e.pointerType==='pen'?e.pressure||.5:.6]};
  cv.onpointerdown=e=>{if(e.button)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}cur={w:opt.bw,p:[pt(e)]};ink.push(cur);seg(cur,0);tail(cur)};
  cv.onpointermove=e=>{if(!cur)return;const l=e.getCoalescedEvents?.();for(const c of l?.length?l:[e]){cur.p.push(pt(c));seg(cur,cur.p.length-1)}};
  cv.onpointerup=cv.onpointercancel=()=>{if(cur)tail(cur);cur=null};
  const mark=()=>$$('[data-bw]',bar).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.bw===opt.bw));
  $$('[data-bw]',bar).forEach(b=>b.onclick=()=>{opt.bw=+b.dataset.bw;ls.set(OPT,opt);mark()});
  $('.un',bar).onclick=()=>{ink.pop();all()};const clear=()=>{ink=[];all()};$('.cl',bar).onclick=clear;
  const ro=new ResizeObserver(size);ro.observe(cv.parentNode);clean.push(()=>ro.disconnect());mark();size();
  return{clear,size,used:()=>ink.length>0}
}
/* hình động viết lặp lại, live() trả false thì dừng */
async function loop(w,live){while(live()){await w.animateCharacter();await new Promise(r=>setTimeout(r,1100))}}
const anT=()=>opt.anim?'Tắt hình động':'Bật hình động';
const setAn=()=>{opt.anim=opt.anim?0:1;ls.set(OPT,opt)};

/* ---------- bảng luyện viết ---------- */
async function pad(el,list,{after,ready}={}){
  el.innerHTML='<p class="mute">Đang tải nét chữ…</p>';
  try{await strokes()}catch{el.innerHTML='<p>Chưa tải được nét chữ. <button>Tải lại</button></p>';$('button',el).onclick=()=>pad(el,list,{after,ready});return}
  if(!el.isConnected)return;
  el.innerHTML=`<div class="pad"><div class="strip" aria-label="Chọn chữ">${list.map((x,i)=>`<button lang="zh-CN" data-i="${i}">${x.c}</button>`).join('')}</div>
  <div class="seg"><button data-m="xem">1. Xem mẫu</button><button data-m="to">2. Tô theo nét mờ</button><button data-m="viet">3. Tự viết, chấm từng nét</button><button data-m="tudo">${IC.pen}Viết kiểu paint</button></div>
  <div class="two"><div class="smp"><div class="hd"><h3>Chữ mẫu</h3><button class="an" hidden></button></div><div class="mi">${GRID}<div class="w"></div><div class="cov" hidden>Đang ẩn mẫu để bạn tự nhớ</div></div><div class="inf"></div><div class="th"></div></div>
  <div class="mine"><h3>Bạn viết ở đây</h3><div class="mi">${GRID}<div class="w"></div><canvas hidden></canvas></div>${TOOL}<p class="msg" role="status"></p><div class="row"><button class="re">Viết lại</button><button class="nx pri">Chữ tiếp theo</button></div></div></div></div>`;
  const q=s=>$(s,el),msg=(t,k='')=>{q('.msg').textContent=t;q('.msg').className='msg '+k};
  const sEl=q('.smp .w'),mEl=q('.mine .w'),cv=q('canvas'),cov=q('.cov');let i=0,mode='xem',smp,me,turn=0,mo=true;const pen=brush(cv,q('.tool'));
  const C=()=>list[i],n=()=>ST[C().c].strokes.length;
  fit(sEl,()=>[smp]);fit(mEl,()=>[me]);
  const marks=()=>{$$('.strip button',el).forEach((b,k)=>{b.setAttribute('aria-pressed',k===i);b.classList.toggle('ok',!!S.W[list[k].c])});$$('.seg button',el).forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode))};
  function open(k){i=k;const x=C();
    q('.inf').innerHTML=`<b>${x.p} <span style="color:var(--red)">${x.r}</span></b>${x.hv?`<span>Hán Việt: ${esc(x.hv)}</span>`:''}${x.w&&x.w!==x.c?`<span>Trong từ <span class="hz" lang="zh-CN" style="font-size:20px">${x.w}</span></span>`:''}<span class="mute">${esc(x.m||'')}</span><span class="mute">${n()} nét</span><div style="margin-top:6px">${sayB(x.w||x.c)}</div>`;
    q('.th').innerHTML=ST[x.c].strokes.map((_,k)=>thumb(x.c,k,k)).join('');
    if(!smp){smp=writer(sEl,x.c,{showOutline:true});me=writer(mEl,x.c,{showCharacter:false,showOutline:true});go(mode)}
    else Promise.all([smp.setCharacter(x.c),me.setCharacter(x.c)]).then(()=>go(mode==='tudo'?'tudo':'xem'));
  }
  function go(m){mode=m;turn++;const t=turn;me.cancelQuiz();me.hideCharacter({duration:0});pen.clear();cv.hidden=q('.tool').hidden=q('.an').hidden=m!=='tudo';q('.re').hidden=m==='tudo';cov.hidden=m!=='viet';marks();
    const N=n(),M=ST[C().c].medians;
    if(m==='xem'){me.showOutline({duration:0});msg('Nhìn thứ tự từng nét của chữ mẫu.');smp.hideCharacter({duration:0});
      smp.animateCharacter({onComplete:()=>{if(t===turn)go('to')}});return}
    if(m!=='viet')smp.showCharacter({duration:0});
    if(m==='tudo'){pen.size();faint();anim();msg('Quẹt thoải mái, không chấm. Nhìn chữ mẫu bên cạnh để đối chiếu.');return}
    m==='to'?me.showOutline({duration:0}):me.hideOutline({duration:0});
    const tell=k=>m==='to'?`Nét ${k+1} trên ${N}: ${dir(M[k])}.`:`Nét ${k+1} trên ${N}.`;
    msg((m==='viet'?'Viết lại chữ này theo trí nhớ. ':'Đến lượt bạn. ')+tell(0));
    me.quiz({leniency:m==='to'?1.25:1.15,showHintAfterMisses:m==='to'?1:3,highlightOnComplete:true,
      onCorrectStroke:d=>{if(t===turn&&d.strokesRemaining)msg('Đúng. '+tell(d.strokeNum+1),'yes')},
      onMistake:d=>{if(t===turn)msg(`Chưa đúng nét ${d.strokeNum+1}: ${dir(M[d.strokeNum])}.`,'no')},
      onComplete:d=>{if(t!==turn)return;
        if(m==='to'){msg('Tô xong. Giờ thử tự viết, không có nét mờ.','yes');setTimeout(()=>{if(t===turn&&el.isConnected)go('viet')},1300);return}
        S.W[C().c]=Date.now();save();marks();cov.hidden=true;smp.showCharacter({duration:0});
        msg(d.totalMistakes?`Xong, sai ${d.totalMistakes} lần. Viết lại một lượt nữa cho chắc tay.`:'Đúng hết, không sai nét nào.','yes');
        if(list.every(x=>S.W[x.c]))after?.()}});
  }
  const faint=()=>{mo?me.showOutline({duration:0}):me.hideOutline({duration:0});q('.mo').setAttribute('aria-pressed',mo)};
  function anim(){const t=++turn;q('.an').textContent=anT();smp.showCharacter({duration:0});if(opt.anim)loop(smp,()=>t===turn&&el.isConnected)}
  q('.mo').onclick=()=>{mo=!mo;faint()};q('.an').onclick=()=>{setAn();anim()};
  q('.re').onclick=()=>go(mode==='xem'?'to':mode);
  q('.nx').onclick=()=>open((i+1)%list.length);if(list.length<2)q('.nx').hidden=true;
  q('.seg').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.m)};
  q('.strip').onclick=e=>{const b=e.target.closest('button');if(b)open(+b.dataset.i)};
  clean.push(()=>{turn++;try{me?.cancelQuiz();smp?.pauseAnimation()}catch{}});
  open(0);ready?.();
}

/* ---------- tạo câu hỏi ---------- */
const TIME=/^(今天|明天|昨天|晚上|早上|中午|下午|上午|现在|每天|星期.)$/;
const gist=m=>m.split(/[,(]/)[0].trim();
const opts=(a,bad)=>shuf([a,...bad]);
function others(w,pool,bad=()=>false){const out=[],g=new Set([gist(w.m)]);for(const x of [...shuf(pool),...shuf(ALL)]){if(out.length===3)break;if(x.h===w.h||g.has(gist(x.m))||bad(x)||out.some(y=>y.p===x.p))continue;g.add(gist(x.m));out.push(x)}return out}
const hzS=h=>`<span class="hz" lang="zh-CN">${h}</span>`;
const word=w=>`<div>${tok([[w.h,w.p,w.r]])}<span>${esc(w.m)}. Hán Việt: ${esc(w.hv)}.</span></div>`;
const Q={
  mean:(w,p)=>({k:'Nghĩa từ',w,say:w.h,ask:'Từ này nghĩa là gì?',stem:hzS(w.h),o:opts(w,others(w,p)).map(x=>[esc(x.m),x.h===w.h]),ex:word(w)}),
  rev:(w,p)=>({k:'Nghĩa từ',w,ask:'Chọn chữ Hán đúng nghĩa',stem:esc(w.m),o:opts(w,others(w,p)).map(x=>[hzS(x.h),x.h===w.h]),ex:word(w)}),
  read:(w,p)=>({k:'Cách đọc',w,ask:'Chữ này đọc thế nào?',stem:hzS(w.h),o:opts(w,others(w,p,x=>x.p===w.p||x.h.length!==w.h.length&&Math.random()<.8)).map(x=>[`<b style="color:var(--blue)">${x.p}</b><span style="color:var(--red)">${x.r}</span>`,x.h===w.h]),ex:word(w)}),
  hear:(w,p)=>canSay()?({k:'Nghe',w,say:w.h,auto:1,ask:'Nghe rồi chọn từ đúng',stem:sayB(w.h,'Nghe lại'),o:opts(w,others(w,p,x=>x.p===w.p)).map(x=>[hzS(x.h),x.h===w.h]),ex:word(w)}):Q.read(w,p),
  cloze:c=>{let s='';c.t.forEach((t,i)=>{if(i===c.i)s+=`<span class="gap">?</span>`;if(!(i>=c.i&&i<c.i+1))s+=t[0]});
    return{k:'Điền từ',ask:'Điền từ còn thiếu',stem:`<span class="cl" lang="zh-CN">${s}</span><span class="mute" style="display:block;font-size:16px;font-weight:500">${c.v}</span>`,o:opts([c.a,1],c.b.map(x=>[x,0])).map(x=>[hzS(x[0]),!!x[1]]),ex:`<div>${tok(c.t)}</div>`,say2:txt(c.t)}},
  order:e=>({k:'Sắp xếp câu',ask:'Sắp xếp thành câu đúng',stem:esc(e.v),parts:e.t.filter(x=>x.length>1).map(x=>x[0]),end:e.t.at(-1)[0],ex:`<div><p>Câu mẫu:</p>${tok(e.t)}</div>`,say2:txt(e.t)}),
  write:x=>({k:'Viết chữ',ask:'Viết chữ này',stem:`<b style="color:var(--blue)">${x.p}</b> <b style="color:var(--red)">${x.r}</b><span style="display:block;font-size:17px;font-weight:500">${x.w&&x.w!==x.c?`Chữ trong từ ${[...x.w].map(c=>c===x.c?'＿':c).join('')}, nghĩa là “${esc(x.m)}”`:`Nghĩa là “${esc(x.m)}”`}${x.hv?`. Hán Việt: ${esc(x.hv)}`:''}</span>`,pen:x.c,ex:`<div>${hzS(x.c)}</div>`}),
  text:(l,q)=>({k:'Đọc hiểu',ask:'Đọc đoạn văn rồi trả lời',stem:`<div style="font-weight:400;max-height:320px;overflow:auto">${tok(l.r.t)}</div><span style="display:block;margin-top:14px">${q.q}</span>`,o:opts([q.a,1],q.b.map(x=>[x,0])).map(x=>[han(x[0][0])?hzS(x[0]):x[0],!!x[1]]),ex:`<p>${l.r.v}</p>`})
};
const sortable=l=>[...l.v.map(v=>v.e),...l.g.flatMap(g=>g.e)].filter(e=>{const n=e.t.filter(x=>x.length>1);return n.length>3&&n.length<9&&/^[。？！]$/.test(e.t.at(-1)[0])&&e.t.slice(0,-1).every(x=>x.length>1)});
function makeEx(l){const v=shuf(l.v),p=l.v;return[...v.slice(0,3).map(w=>Q.mean(w,p)),...v.slice(3,5).map(w=>Q.hear(w,p)),...v.slice(5,7).map(w=>Q.read(w,p)),...v.slice(7,9).map(w=>Q.rev(w,p)),Q.hear(v[9]||v[0],p),...shuf(l.c).map(Q.cloze),...pick(sortable(l),3).map(Q.order),...(l.r?l.q.map(q=>Q.text(l,q)):[]),...pick(l.w,2).map(Q.write)]}
function makeTest(k){const ls=DATA.slice(k*5-5,k*5),p=ls.flatMap(l=>l.v),v=shuf(p);let i=0;const t=n=>v.slice(i,i+=n);
  return[...t(5).map(w=>Q.hear(w,p)),...t(4).map(w=>Q.mean(w,p)),...t(3).map(w=>Q.rev(w,p)),...t(3).map(w=>Q.read(w,p)),...pick(ls.flatMap(l=>l.c),6).map(Q.cloze),...pick(ls.flatMap(sortable),4).map(Q.order),...(ls[0].r?pick(ls,2).map(l=>Q.text(l,pick(l.q,1)[0])):[]),...pick(ls.flatMap(l=>l.w),5).map(Q.write)]}

/* ---------- làm bài ---------- */
function quiz(el,qs,{test,done}){
  let i=0,key=null;const tot=qs.length,out=[];
  clean.push(()=>{key=null});
  const onk=e=>{if(!key||e.ctrlKey||e.metaKey||/INPUT|SELECT/.test(e.target.tagName))return;key(e)};document.addEventListener('keydown',onk);clean.push(()=>document.removeEventListener('keydown',onk));
  function show(){
    if(i>=qs.length){key=null;return finish()}
    const q=qs[i];
    el.innerHTML=`<div class="qz"><div class="row" style="justify-content:space-between"><b>${i<tot?`Câu ${i+1} / ${tot}`:'Làm lại câu sai'}</b><span class="mute">${q.k}</span></div><div class="bar"><i style="width:${i/qs.length*100}%"></i></div><p class="ask">${q.ask}</p><div class="stem">${q.stem}</div><div class="bd"></div><div class="nx"></div></div>`;
    const bd=$('.bd',el),nx=$('.nx',el);let fin=false;
    if(q.auto)say(q.say);
    function end(ok,val){if(fin)return;fin=true;
      if(i<tot)out.push({q,ok});
      if(q.w&&i<tot)card(q.w.h,ok);
      if(test){nx.innerHTML='';i++;setTimeout(show,q.pen?500:120);return}
      if(!ok&&i<tot&&!q.again)qs.push({...q,again:1});
      nx.innerHTML=`<div class="fb ${ok?'yes':'no'}" role="status"><b>${ok?'Đúng rồi':q.pen?'Chữ này cần luyện thêm':'Chưa đúng'}</b><div class="row" style="align-items:flex-start;flex-wrap:nowrap">${q.say2||q.w?sayB(q.say2||q.w.h):''}${q.ex}</div></div><p style="margin-top:16px"><button class="pri go">${i+1<qs.length?'Câu tiếp theo':'Xem kết quả'}</button></p>`;
      const go=()=>{i++;show()};$('.go',nx).onclick=go;key=e=>{if(e.key==='Enter'){e.preventDefault();go()}};$('.go',nx).focus({preventScroll:true});nx.scrollIntoView({block:'nearest'});
      if(ok&&!q.pen&&(q.say2||q.say)&&!q.auto&&canSay())say(q.say2||q.say)}
    if(q.o){bd.className='op';bd.innerHTML=q.o.map(x=>`<button>${x[0]}</button>`).join('');const B=$$('button',bd);
      const ch=k=>{if(fin||!B[k])return;B.forEach((b,j)=>{b.disabled=true;if(!test){if(q.o[j][1])b.classList.add('yes');else if(j===k)b.classList.add('no')}else if(j===k)b.classList.add('sel')});end(q.o[k][1])};
      B.forEach((b,k)=>b.onclick=()=>ch(k));key=e=>{if(/^[1-4]$/.test(e.key))ch(e.key-1)}}
    else if(q.parts){let a=[];let pool=shuf(q.parts.map((t,k)=>({t,k})));if(pool.every((x,k)=>x.k===k))pool.reverse();
      const draw=()=>{bd.innerHTML=`<div class="chips ans" aria-label="Câu của bạn">${a.map(k=>`<button lang="zh-CN" data-r="${k}">${q.parts[k]}</button>`).join('')}</div><div class="chips">${pool.filter(x=>!a.includes(x.k)).map(x=>`<button lang="zh-CN" data-a="${x.k}">${x.t}</button>`).join('')}</div><p><button class="pri ck" ${a.length<q.parts.length?'disabled':''}>${test?'Xong câu này':'Kiểm tra'}</button></p>`;
        $('.ck',bd).onclick=chk};
      const chk=()=>{if(a.length<q.parts.length||fin)return;const r=a.map(k=>q.parts[k]),w=r.join(''),P=q.parts,ok=[P.join('')];if(TIME.test(P[0])||TIME.test(P[1]))ok.push([P[1],P[0],...P.slice(2)].join(''));$$('button',bd).forEach(b=>b.disabled=true);end(ok.includes(w))};
      bd.onclick=e=>{if(fin)return;const b=e.target.closest('[data-a],[data-r]');if(!b)return;b.dataset.a?a.push(+b.dataset.a):a=a.filter(k=>k!=b.dataset.r);draw()};
      key=e=>{if(e.key==='Enter'){e.preventDefault();chk()}};draw()}
    else{key=null;bd.innerHTML='<p class="mute">Đang tải nét chữ…</p>';
      requestAnimationFrame(()=>scrollTo({top:el.getBoundingClientRect().top+scrollY-76}));
      strokes().then(()=>{if(!bd.isConnected)return;let un=()=>{};clean.push(()=>un());
       const seg=()=>`<div class="seg" style="margin-bottom:16px"><button data-k="0" aria-pressed="${!opt.paint}">Chấm từng nét</button><button data-k="1" aria-pressed="${!!opt.paint}">${IC.pen}Viết kiểu paint</button></div>`;
       const sw=()=>$$('[data-k]',bd).forEach(b=>b.onclick=()=>{if(fin||+b.dataset.k===opt.paint)return;opt.paint=+b.dataset.k;ls.set(OPT,opt);un();opt.paint?free():strict()});
       const strict=()=>{bd.innerHTML=seg()+`<div class="mi" style="max-width:380px;box-shadow:0 0 0 2px #d32a17">${GRID}<div class="w"></div></div><p class="msg" role="status">Sai ba lần ở một nét thì hiện gợi ý.</p><button class="sk1">Không nhớ, bỏ qua</button>`;sw();
        const w=writer($('.w',bd),q.pen,{showCharacter:false,showOutline:false}),n=ST[q.pen].strokes.length,m=$('.msg',bd);un=()=>w.cancelQuiz();
        w.quiz({leniency:1.2,showHintAfterMisses:3,onMistake:()=>{m.textContent='Chưa đúng nét, thử lại.';m.className='msg no'},onCorrectStroke:d=>{m.textContent=d.strokesRemaining?`Còn ${d.strokesRemaining} nét.`:'';m.className='msg yes'},
          onComplete:d=>{const ok=d.totalMistakes<=Math.max(2,Math.ceil(n/3));if(ok){S.W[q.pen]=Date.now()}$('.sk1',bd).hidden=true;m.textContent=`Viết xong, sai ${d.totalMistakes} lần.`;end(ok)}});
        $('.sk1',bd).onclick=()=>{w.cancelQuiz();w.showCharacter();$('.sk1',bd).hidden=true;m.textContent='';end(false)}};
       const free=()=>{let an=test?0:opt.anim,t=0,live=true,mo=false;
        bd.innerHTML=seg()+`<div class="pq"><div><div class="mi">${GRID}<div class="w"></div><canvas></canvas></div>${TOOL}</div><div class="sp"><button class="an"></button><div class="mi">${GRID}<div class="w"></div><div class="cov">Mẫu đang ẩn</div></div></div></div><p class="msg" role="status"></p><div class="row ck2"><button class="pri dn">Viết xong, đối chiếu</button><button class="sk1">Không nhớ, bỏ qua</button></div>`;sw();
        const me=writer($('.pq .w',bd),q.pen,{showCharacter:false,showOutline:false}),sm=writer($('.sp .w',bd),q.pen,{showOutline:true}),pen=brush($('canvas',bd),$('.tool',bd)),m=$('.msg',bd);
        const draw=(show)=>{const k=++t;$('.an',bd).textContent=an?'Tắt hình động':'Bật hình động';$('.sp .cov',bd).hidden=!!(an||show);sm.showCharacter({duration:0});if(an)loop(sm,()=>live&&k===t&&bd.isConnected)};
        let seen=false;un=()=>{live=false};$('.an',bd).onclick=()=>{an=an?0:1;if(!test){opt.anim=an;ls.set(OPT,opt)}draw(seen)};
        $('.mo',bd).setAttribute('aria-pressed',false);$('.mo',bd).onclick=()=>{mo=!mo;mo?me.showOutline({duration:0}):me.hideOutline({duration:0});$('.mo',bd).setAttribute('aria-pressed',mo)};
        $('.sk1',bd).onclick=()=>{seen=true;draw(1);$('.ck2',bd).hidden=true;end(false)};
        $('.dn',bd).onclick=()=>{if(!pen.used()){m.textContent='Bạn chưa viết gì.';m.className='msg no';return}seen=true;draw(1);m.className='msg';m.textContent='So với mẫu, bạn viết đúng chưa?';
          $('.ck2',bd).innerHTML='<button class="pri y">Đúng</button><button class="n">Chưa đúng</button>';
          const z=ok=>{$('.ck2',bd).hidden=true;m.textContent='';if(ok)S.W[q.pen]=Date.now();end(ok)};$('.y',bd).onclick=()=>z(true);$('.n',bd).onclick=()=>z(false)};
        draw()};
       opt.paint?free():strict()},()=>{bd.innerHTML='<p>Chưa tải được nét chữ, câu này không tính điểm.</p><button>Câu tiếp theo</button>';$('button',bd).onclick=()=>{i++;show()}})}
  }
  function finish(){const ok=out.filter(x=>x.ok).length,sc=out.length?ok/out.length*10:0,g={};out.forEach(x=>{(g[x.q.k]??=[0,0])[1]++;if(x.ok)g[x.q.k][0]++});
    const bad=out.filter(x=>!x.ok);
    el.innerHTML=`<div><p class="ask">${test?'Điểm kiểm tra':'Điểm bài tập'}</p><p class="big10">${d10(sc)}</p><p style="margin-top:22px">Đúng ${ok} trên ${out.length} câu. ${sc>=7?'Đạt, học tiếp được rồi.':'Chưa tới 7 điểm, nên xem lại rồi làm lại.'}</p>
      <div class="sk">${Object.entries(g).map(([k,[a,b]])=>`<div><span>${k}</span><span class="bar"><i style="width:${a/b*100}%"></i></span><span>${a}/${b}</span></div>`).join('')}</div><div class="row end"></div>
      ${bad.length?`<h3 style="margin-top:32px">Các câu sai</h3><div class="rv">${bad.map(({q})=>`<div><p class="ask">${q.k}${q.parts?': '+q.stem:''}</p><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${q.pen?sayB(q.pen):sayB(q.say2||q.w?.h||'')}${q.ex}</div></div>`).join('')}</div>`:''}</div>`;
    done(sc,$('.end',el));save();scrollTo({top:Math.max(0,el.getBoundingClientRect().top+scrollY-120)})}
  show();
}
/* thẻ từ: hộp 0..5, hẹn ngày ôn lại */
const GAP=[0,1,3,7,14,30];
function card(h,ok){const c=S.C[h]||[0,0,0],b=ok?Math.min(5,c[0]+1):0;S.C[h]=[b,Date.now()+GAP[b]*864e5-36e5*6*(b>0),Date.now()]}

/* ---------- các trang ---------- */
const lvOf=n=>Math.ceil(n/10)-1,sec=(c,h)=>`<section class="band ${c}"><div class="in">${h}</div></section>`;
const nextL=()=>DATA.find(l=>!((S.L[l.n]?.b||0)>=7))||DATA.at(-1);
function streak(){let n=0;const d=new Date();if(!S.D[day(d)])d.setDate(d.getDate()-1);while(S.D[day(d)]){n++;d.setDate(d.getDate()-1)}return n}
function home(){
  const l=nextL(),dn=DATA.filter(x=>(S.L[x.n]?.b||0)>=7).length,st=S.L[l.n]?'Học tiếp':'Bắt đầu',due=dueList().length;
  main.innerHTML=`<section class="band field hero"><div class="in"><div><h1>Học tiếng Trung từ chữ đầu tiên</h1><p>30 bài, từ sơ cấp lên trung cấp. Mỗi bài có từ mới, ngữ pháp, hội thoại, luyện viết và bài tập. Cứ 5 bài có một bài kiểm tra.</p>
   <div class="row"><a class="btn pri" href="#bai-${l.n}">${st} bài ${l.n}: ${l.t}</a>${due?`<a class="btn sec" href="#on-tu">Ôn ${due} từ đến hạn</a>`:dn?'':'<a class="btn sec" href="#phat-am">Xem cách phát âm trước</a>'}</div>
   <dl><div><dt>Bài đã đạt</dt><dd>${dn}/30</dd></div><div><dt>Chữ tự viết được</dt><dd>${Object.keys(S.W).length}</dd></div><div><dt>Ngày học liên tục</dt><dd>${streak()}</dd></div></dl></div>
   <div><a href="#viet-${l.n}" aria-label="Luyện viết chữ của bài ${l.n}"><div class="mi">${GRID}<div class="w"></div></div></a><p class="cap"></p></div></div></section>`
  +LV.map(([t,d],k)=>sec(k%2?'':'tint',`<div class="lv"><h2>${t}</h2><p>${d}</p></div><div class="les">${DATA.slice(k*10,k*10+10).map(x=>{const b=S.L[x.n]?.b||0;
    return`<a href="#bai-${x.n}" class="${b>=7?'done':x===l?'now':''}"><span class="no">${x.n}</span><h3>${x.t}</h3><span class="hz" lang="zh-CN">${x.z}</span><span class="sc">${b?d10(b)+' điểm':''}</span></a>`+(x.n%5?'':`<a class="test" href="#kiem-tra-${x.n/5}"><span class="no hz">考</span><h3>Bài kiểm tra ${x.n/5}</h3><span class="d">Kiến thức bài ${x.n-4} đến ${x.n}</span><span class="sc">${S.T[x.n/5]?d10(S.T[x.n/5])+' điểm':''}</span></a>`)}).join('')}</div>`)).join('')
  +sec('field','<h2>Nên học thế nào</h2><p style="margin-top:12px;max-width:65ch;color:#dfe6ff">Mỗi ngày một phần, khoảng 20 phút. Ngày đầu học từ mới và viết chữ, ngày sau học ngữ pháp, hội thoại rồi làm bài tập. Mở mục Ôn từ trước khi sang bài mới. Cách đọc kiểu Việt giúp bắt đầu dễ hơn, khi quen thì tắt đi và nhìn pinyin.</p>');
  strokes().then(async()=>{const el=$('.hero .w');if(!el)return;let on=true;clean.push(()=>on=false);let w;
    for(let k=0;on&&el.isConnected;k++){const x=l.w[k%l.w.length];$('.cap').textContent=`${x.p}, đọc gần như “${x.r}”. Bấm vào ô để tập viết.`;
      if(!w){w=writer(el,x.c,{showCharacter:calm});fit(el,()=>[w])}else await w.setCharacter(x.c);
      if(calm)return;await w.animateCharacter();await new Promise(r=>setTimeout(r,1500))}}).catch(()=>{});
}
const TABS=[['tu','Từ mới'],['np','Ngữ pháp'],['ht','Hội thoại'],['viet','Luyện viết'],['bt','Bài tập']];
function lesson(n,tab='tu'){const l=DATA[n-1];if(!l)return home();
  main.innerHTML=`<section class="band field lhead"><div class="in"><div class="top"><a href="#lo-trinh">Lộ trình</a><span>${LV[lvOf(n)][0]}, bài ${n}</span></div><div class="row" style="flex-wrap:nowrap"><h1 class="hz" lang="zh-CN">${l.z}</h1><button class="sec say" data-say="${esc(l.z)}" aria-label="Nghe tên bài">${IC.say}</button></div><p style="font-size:18px"><b>${l.t}.</b> ${l.d}.</p><div class="tabs" role="tablist">${TABS.map(([k,t])=>`<button role="tab" data-t="${k}">${t}</button>`).join('')}</div></div></section><section class="band"><div class="in" id="bd"></div></section>`;
  const bd=$('#bd'),L=()=>S.L[n]??={b:0,s:{}};
  const top=()=>{const t=$('.tabs');if(t&&(tab==='viet'||tab==='bt'||scrollY>t.offsetTop))scrollTo({top:t.getBoundingClientRect().top+scrollY-60});const b=$('.tabs [aria-selected=true]');if(b)t.scrollLeft=b.offsetLeft-t.offsetLeft-60};
  const mk=()=>$$('.tabs button').forEach(b=>{b.setAttribute('aria-selected',b.dataset.t===tab);b.classList.toggle('ok',b.dataset.t==='bt'?L().b>=7:b.dataset.t==='viet'?l.w.every(x=>S.W[x.c]):!!L().s[b.dataset.t])});
  function open(t){tab=t;tidy();L();
    if(t==='tu')bd.innerHTML=tog()+`<div class="voc">${l.v.map((v,i)=>`<article><div><div class="big" lang="zh-CN">${v.h}</div><div class="py">${v.p}</div><div class="vr">${v.r}</div></div><div class="mid"><div class="m">${v.m}</div><div class="hv">${v.k}, Hán Việt: ${v.hv}</div>${exH(v.e)}</div><div class="ac">${sayB(v.h)}<button class="say" data-w="${i}" aria-label="Tập viết từ này">${IC.pen}</button></div></article>`).join('')}</div><div class="tip"><b>Mẹo nhỏ</b>${l.tip}</div>`;
    if(t==='np')bd.innerHTML=tog()+`<div class="gr">${l.g.map(g=>`<section><div><h3>${g.t}</h3><p>${g.x}</p><p class="fm">${g.f}</p></div><div>${g.e.map(exH).join('')}</div></section>`).join('')}</div>`;
    if(t==='ht'){const a=l.dl[0].s;bd.innerHTML=tog()+`<div class="row" style="margin-bottom:18px"><h2>Hội thoại</h2><button class="all">${IC.say}Nghe cả bài</button></div><div class="dl">${l.dl.map(d=>`<div class="${d.s===a?'':'r'}">${sayB(txt(d.t))}<div class="b"><div class="who">${d.s}</div>${tok(d.t)}<div class="me">${d.v}</div></div></div>`).join('')}</div>`
      +(l.r?`<div class="row" style="margin:44px 0 14px"><h2>Bài đọc</h2>${sayB(txt(l.r.t),'Nghe bài đọc')}</div><div style="max-width:820px">${tok(l.r.t)}<p class="me mute" style="margin-top:10px">${l.r.v}</p></div>`:'');
      $('.all').onclick=()=>sayAll(l.dl.map(d=>txt(d.t)))}
    if(t==='viet'){bd.innerHTML='<div class="p"></div>';pad($('.p',bd),l.w,{after:mk,ready:top})}
    if(t==='bt'){const b=L().b;bd.innerHTML=`<h2>Bài tập bài ${n}</h2><p style="margin:12px 0 20px;max-width:60ch">${l.r?21:19} câu: nghe, nghĩa từ, cách đọc, điền từ, sắp xếp câu${l.r?', đọc hiểu':''} và viết chữ. Câu sai sẽ hiện lại ở cuối. Đạt 7 điểm là qua bài.${b?` Điểm cao nhất của bạn: ${d10(b)}.`:''}</p><button class="pri st">${b?'Làm lại':'Bắt đầu làm bài'}</button>`;
      $('.st').onclick=()=>quiz(bd,makeEx(l),{done(sc,e){L().b=Math.max(L().b,sc);L().d=1;mk();const nn=n%5===0?`<a class="btn pri" href="#kiem-tra-${n/5}">Làm bài kiểm tra ${n/5}</a>`:`<a class="btn pri" href="#bai-${n+1}">Sang bài ${n+1}</a>`;
        e.innerHTML=(sc>=7?nn:'')+'<button class="ag">Làm lại bài tập</button>';$('.ag',e).onclick=()=>open('bt')}})}
    else if(t!=='viet'){L().s[t]=1;save()}
    const k=TABS.findIndex(x=>x[0]===t);if(k<4){bd.insertAdjacentHTML('beforeend',`<div class="foot"><span></span><button class="pri">Tiếp theo: ${TABS[k+1][1]}</button></div>`);$('.foot button',bd).onclick=()=>{open(TABS[k+1][0]);top()}}
    $$('[data-w]',bd).forEach(b=>b.onclick=()=>{const v=l.v[b.dataset.w];tidy();bd.innerHTML=`<p style="margin-bottom:18px"><button class="bk">Quay lại từ mới</button></p><div class="p"></div>`;$('.bk').onclick=()=>open('tu');strokes().then(()=>pad($('.p',bd),chars(v.h,v)),()=>toast('Chưa tải được nét chữ.'));scrollTo({top:$('.tabs').getBoundingClientRect().top+scrollY-70})});
    mk()}
  $('.tabs').onclick=e=>{const b=e.target.closest('button');if(b){open(b.dataset.t);top()}};open(tab);if(tab!=='tu')requestAnimationFrame(top)}
const chars=(s,v)=>[...new Set(s)].filter(c=>ST[c]).map(c=>{const p=v?.w?null:DATA.flatMap(l=>l.w).find(x=>x.c===c);return p||{c,p:ST[c].p,r:ST[c].r,hv:'',w:v?.h||'',m:v?.m||ALL.find(x=>x.h.includes(c))?.m||''}});
function testPage(k){if(!(k>=1&&k<=6))return home();
  main.innerHTML=`<section class="band field"><div class="in"><h1>Bài kiểm tra ${k}</h1><p style="margin-top:10px;color:#dfe6ff">Kiến thức từ bài ${k*5-4} đến bài ${k*5}</p></div></section><section class="band"><div class="in" id="bd"></div></section>`;
  const bd=$('#bd'),b=S.T[k];
  const intro=()=>{bd.innerHTML=`<p style="max-width:60ch;margin-bottom:10px">${k>4?32:30} câu, chấm thang điểm 10. Trong lúc làm không báo đúng sai. Làm xong mới hiện điểm từng phần và đáp án các câu sai.</p><p style="max-width:60ch;margin-bottom:20px">Có 5 câu viết chữ. Viết không cần đẹp, cần đúng nét và đúng thứ tự.${b?` Điểm cao nhất của bạn: ${d10(b)}.`:''}</p><button class="pri">Bắt đầu kiểm tra</button>`;
    $('button',bd).onclick=()=>quiz(bd,makeTest(k),{test:1,done(sc,e){S.T[k]=Math.max(S.T[k]||0,sc);e.innerHTML=(sc>=7&&k<6?`<a class="btn pri" href="#bai-${k*5+1}">Sang bài ${k*5+1}</a>`:'')+'<button class="ag">Làm đề khác</button><a class="btn" href="#lo-trinh">Về lộ trình</a>';$('.ag',e).onclick=intro}})};intro()}
/* phát âm */
const TONE=[['mā','ma','Thanh 1','Cao và ngang, giữ đều hơi. Gần như không dấu, nhưng cao hơn.','妈','M10 25H190'],['má','má','Thanh 2','Đi từ giữa lên cao. Gần như dấu sắc.','麻','M10 75L190 20'],['mǎ','mả','Thanh 3','Xuống thấp rồi nhích lên. Gần như dấu hỏi.','马','M10 70C60 118 110 118 190 50'],['mà','mạ','Thanh 4','Từ cao đổ xuống dứt khoát. Trang này ghi bằng dấu nặng, nhưng đọc dài và rơi mạnh hơn.','骂','M10 20L190 105']];
const INIT=[['b','p','Không bật hơi','爸爸'],['p',"p'",'Bật mạnh hơi','朋友'],['m','m','','妈妈'],['f','ph','','飞机'],['d','t','Không bật hơi','大'],['t','th','Bật hơi','他'],['n','n','','你'],['l','l','','老师'],['g','c','Không bật hơi','高'],['k','kh','Bật hơi từ gốc lưỡi','看'],['h','h','Hơi khàn ở cổ họng','好'],['j','ch','Đầu lưỡi sát răng dưới','家'],['q',"ch'",'Như j nhưng bật hơi','去'],['x','x','Miệng hơi cười','学习'],['zh','tr','Cong lưỡi','中国'],['ch',"tr'",'Cong lưỡi, bật hơi','吃'],['sh','s','Cong lưỡi','书'],['r','r','Cong lưỡi, rung nhẹ','人'],['z','ts','Đầu lưỡi chạm răng','在'],['c',"ts'",'Như z nhưng bật hơi','菜'],['s','x','Đầu lưỡi gần răng','三']];
const FIN=[['e','ơ','Gần giữa ơ và ưa','喝'],['ei','ây','','杯'],['ou','âu','','走'],['eng','âng','','冷'],['ong','ung','','中国'],['ian','iên','','天气'],['iu','iêu','Viết gọn của iou','六'],['ui','uây','Viết gọn của uei','对不起'],['uo','uô','','多'],['i sau zh ch sh r z c s','ư','Không đọc là i','是'],['ü','uy','Tròn môi như huýt sáo mà đọc i','女儿'],['üe','uê','','学生'],['üan','uyên','','远'],['er','ơr','Cong lưỡi cuối vần','二']];
const NET=[['一',0,'Ngang','横 héng','Trái sang phải'],['十',1,'Sổ','竖 shù','Trên xuống'],['人',0,'Phẩy','撇 piě','Chéo xuống trái'],['人',1,'Mác','捺 nà','Chéo xuống phải'],['六',0,'Chấm','点 diǎn','Ấn nhẹ xuống'],['打',2,'Hất','提 tí','Đưa lên phải'],['小',0,'Sổ móc','竖钩 shùgōu','Xuống rồi hất trái'],['口',1,'Ngang gập','横折 héngzhé','Sang phải rồi xuống']];
const RULE=[['十','Ngang trước, sổ sau'],['人','Phẩy trước, mác sau'],['三','Trên trước, dưới sau'],['好','Trái trước, phải sau'],['月','Ngoài trước, trong sau'],['国','Vào trong rồi mới đóng khung'],['小','Giữa trước, hai bên sau']];
function sound(){const b=(a)=>`<div class="syl">${a.map(([p,v,n,z])=>{const w=ALL.find(x=>x.h===z);return`<button data-say="${z}"${p.length>3?' style="grid-template-columns:minmax(0,1fr)"':''}><b>${p}</b><span><em>${v}</em>${n?'. '+n:''}<br><span class="hz" lang="zh-CN" style="font-size:20px">${z}</span> ${w?w.p:({菜:'cài',多:'duō',看:'kàn'})[z]||''}</span></button>`}).join('')}</div>`;
  main.innerHTML=sec('field','<h1>Phát âm và nét bút</h1><p style="margin-top:12px;max-width:60ch;color:#dfe6ff">Bấm vào từng mục để nghe. Cách đọc kiểu Việt chỉ gần đúng, nên luôn nghe giọng mẫu. Dấu phẩy trên như p\', ch\', tr\', ts\' nghĩa là bật hơi.</p>')
  +sec('',`<h2 style="margin-bottom:22px">Bốn thanh điệu</h2><div class="tones">${TONE.map(t=>`<div><svg viewBox="0 0 200 125" preserveAspectRatio="none"><path d="M0 20H200M0 62H200M0 105H200" stroke="var(--line)" vector-effect="non-scaling-stroke"/><path d="${t[5]}" fill="none" stroke="var(--red)" stroke-width="7" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><div class="row"><span class="hz" lang="zh-CN">${t[4]}</span><b style="color:var(--blue)">${t[0]}</b><b style="color:var(--red)">${t[1]}</b>${sayB(t[4])}</div><h3 style="margin:4px 0">${t[2]}</h3><p>${t[3]}</p></div>`).join('')}</div><p style="margin-top:22px;max-width:70ch">Ngoài ra có thanh nhẹ, đọc ngắn và lướt, không ghi dấu. Ví dụ chữ sau trong 妈妈 (māma) và 谢谢 (xièxie).</p>`)
  +sec('tint',`<h2 style="margin-bottom:16px">Ba quy tắc đổi thanh</h2><div class="gr"><div>${exH({t:[['你好','nǐ hǎo','ní hảo']],v:'Hai thanh 3 liền nhau, chữ trước đọc thành thanh 2. Pinyin vẫn viết nǐ.'})}${exH({t:[['不','bú','pú'],['是','shì','sự']],v:'不 đứng trước thanh 4 thì đọc thành thanh 2.'})}${exH({t:[['一','yì','ị'],['天','tiān','thiên']],v:'一 đứng trước thanh 1, 2, 3 đọc thành thanh 4. Trước thanh 4 đọc thành thanh 2, như 一样 (yíyàng). Khi đếm số thì giữ nguyên yī.'})}</div></div>`)
  +sec('',`<h2 style="margin-bottom:16px">Âm đầu</h2>${b(INIT)}`)+sec('tint',`<h2 style="margin-bottom:16px">Các vần dễ đọc sai</h2><p style="margin-bottom:14px">Những vần như a, ai, ao, an, ang, in, u đọc gần như tiếng Việt.</p>${b(FIN)}`)
  +sec('','<h2 style="margin-bottom:18px">Các nét cơ bản</h2><div class="nets" id="nets"></div><h2 style="margin:44px 0 6px">Thứ tự viết</h2><p style="margin-bottom:18px">Bấm vào chữ để xem viết từng nét.</p><div class="nets" id="rules"></div>');
  strokes().then(()=>{if(!$('#nets'))return;$('#nets').innerHTML=NET.map(x=>`<div>${thumb(x[0],0,x[1])}<b>${x[2]}</b><small>${x[3]}</small><small>${x[4]}</small></div>`).join('');
    $('#rules').innerHTML=RULE.map(x=>`<div><div class="mi" style="cursor:pointer;margin-bottom:8px;box-shadow:0 0 0 1px #cfd8f7" role="button" tabindex="0" aria-label="Xem viết chữ ${x[0]}">${GRID}<div class="w"></div></div><b>${x[1]}</b></div>`).join('');
    $$('#rules .mi').forEach((m,k)=>{const w=writer($('.w',m),RULE[k][0]);m.onclick=()=>w.animateCharacter();m.onkeydown=e=>{if(e.key==='Enter')w.animateCharacter()}})}).catch(()=>{})}
/* luyện viết */
function writePage(n){n=n||nextL().n;
  main.innerHTML=sec('field','<h1>Luyện viết chữ Hán</h1><p style="margin-top:12px;max-width:60ch;color:#dfe6ff">Xem chữ mẫu viết từng nét, tô theo nét mờ, rồi tự viết lại. Viết sai nét nào trang báo nét đó.</p>')
  +sec('',`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:16px;max-width:760px;margin-bottom:26px"><div><label for="wl">Chữ theo bài</label><select id="wl">${DATA.map(l=>`<option value="${l.n}" ${l.n==n?'selected':''}>Bài ${l.n}: ${l.t}</option>`).join('')}</select></div><div><label for="wf">Hoặc gõ chữ muốn viết</label><input type="text" id="wf" lang="zh-CN" placeholder="Ví dụ: 学习" autocomplete="off"></div></div><div class="p"></div>`);
  const p=$('.p'),go=a=>{tidy();pad(p,a)};$('#wl').onchange=e=>{$('#wf').value='';go(DATA[e.target.value-1].w)};
  $('#wf').oninput=e=>{if(e.isComposing)return;const s=[...e.target.value].filter(han).join('');if(!s)return;strokes().then(()=>{const a=chars(s);if(a.length)go(a);else toast('Chữ này chưa có trong 30 bài.')},()=>{})};
  $('#wf').addEventListener('compositionend',e=>$('#wf').dispatchEvent(new Event('input')));
  go(DATA[n-1].w)}
/* ôn từ */
function dueList(){const t=Date.now();return ALL.filter(w=>S.C[w.h]?S.C[w.h][1]<=t:S.L[w.n]?.s?.tu&&S.L[w.n].d)}
function review(){const head=sec('field','<h1>Ôn từ</h1><p style="margin-top:12px;max-width:60ch;color:#dfe6ff">Từ nhớ được sẽ giãn ra 1, 3, 7, 14, 30 ngày. Từ quên quay lại ngay.</p>');
  const d=dueList();
  const start=a=>{let i=0,ok=0;const box=$('#bd');a=shuf(a).slice(0,20);
    const show=()=>{if(i>=a.length){save();box.innerHTML=`<div class="card"><h2>Xong ${i} lượt</h2><p>Nhớ ${ok} từ.</p><div class="row"><button class="pri">Ôn tiếp</button><a class="btn" href="#lo-trinh">Về lộ trình</a></div></div>`;$('button',box).onclick=review;return}
      const w=a[i];box.innerHTML=`<div class="card"><p class="mute">${i+1} / ${a.length}</p><div class="face"><div class="x" lang="zh-CN">${w.h}</div><div class="bk" hidden><p><b style="color:var(--blue)">${w.p}</b> <b style="color:var(--red)">${w.r}</b></p><p style="font-size:21px;font-weight:700">${w.m}</p><p class="mute" style="margin-bottom:10px">Hán Việt: ${w.hv}</p>${tok(w.e.t)}<p class="mute">${w.e.v}</p></div></div><div class="row ac"><button class="pri fl">Lật thẻ</button>${sayB(w.h)}</div></div>`;
      $('.fl',box).onclick=()=>{$('.bk',box).hidden=false;say(w.h);$('.ac',box).innerHTML=`<button class="no">Quên</button><button class="pri ye">Nhớ</button>${sayB(w.h)}`;
        $('.no',box).onclick=()=>{card(w.h,false);save();a.push(w);i++;show()};$('.ye',box).onclick=()=>{if(a.indexOf(w)===i)card(w.h,true);ok++;save();i++;show()};$('.ye',box).focus()}};show()};
  main.innerHTML=head+`<section class="band"><div class="in" id="bd"></div></section>`;const bd=$('#bd');
  bd.innerHTML=`<h2>${d.length?`${d.length} từ đến hạn ôn`:'Hôm nay không có từ đến hạn'}</h2><p style="margin:10px 0 18px;max-width:60ch">${d.length?'Mỗi lượt tối đa 20 từ.':'Làm bài tập của một bài thì từ trong bài sẽ vào đây. Hoặc chọn một bài để lật thẻ ngay.'}</p>${d.length?'<button class="pri du">Ôn ngay</button>':''}<div style="max-width:420px;margin-top:26px"><label for="rl">Lật thẻ theo bài</label><select id="rl"><option value="">Chọn bài</option>${DATA.map(l=>`<option value="${l.n}">Bài ${l.n}: ${l.t}</option>`).join('')}</select></div>`;
  if(d.length)$('.du').onclick=()=>start(d);$('#rl').onchange=e=>{if(e.target.value)start(ALL.filter(w=>w.n==e.target.value))}}
/* tra từ */
const flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
function dict(){main.innerHTML=sec('field','<h1>Tra từ</h1><p style="margin-top:12px;color:#dfe6ff">Toàn bộ từ trong 30 bài. Gõ chữ Hán, pinyin không dấu, nghĩa hoặc âm Hán Việt.</p>')+sec('',`<div style="max-width:520px;margin-bottom:20px"><label for="dq">Tìm từ</label><input type="search" id="dq" placeholder="Ví dụ: pengyou, bạn bè, 朋友" autocomplete="off"></div>${tog()}<p class="mute" id="dn" role="status"></p><div class="voc" id="dr" style="margin-top:12px"></div><p id="dm" style="margin-top:18px"></p>`);
  let lim=30;const draw=()=>{const q=flat($('#dq').value.trim()),q2=q.replace(/\s/g,'');const r=ALL.filter(w=>!q||w.h.includes(q2)||flat(w.p).replace(/[\s']/g,'').includes(q2)||flat(w.m).includes(q)||flat(w.hv).includes(q));
    $('#dn').textContent=r.length?r.length+' từ':'Không có từ này trong 30 bài.';$('#dr').innerHTML=r.slice(0,lim).map(v=>`<article><div><div class="big" lang="zh-CN">${v.h}</div><div class="py">${v.p}</div><div class="vr">${v.r}</div></div><div class="mid"><div class="m">${v.m}</div><div class="hv">${v.k}, Hán Việt: ${v.hv}. <a href="#bai-${v.n}">Bài ${v.n}</a></div>${exH(v.e)}</div><div class="ac">${sayB(v.h)}</div></article>`).join('');
    $('#dm').innerHTML=r.length>lim?'<button>Hiện thêm</button>':'';if(r.length>lim)$('#dm button').onclick=()=>{lim+=60;draw()}};
  $('#dq').oninput=()=>{lim=30;draw()};draw()}

/* ---------- điều hướng ---------- */
function tidy(){hush();run++;clean.forEach(f=>{try{f()}catch{}});clean=[]}
function route(){tidy();const h=location.hash.slice(1),m=h.match(/^(bai|kiem-tra|viet)-(\d+)$/);
  const nav=m?(m[1]==='viet'?'luyen-viet':'lo-trinh'):h||'lo-trinh';$$('nav a').forEach(a=>a.getAttribute('href')==='#'+nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(m)m[1]==='bai'?lesson(+m[2]):m[1]==='viet'?lesson(+m[2],'viet'):testPage(+m[2]);
  else({'phat-am':sound,'luyen-viet':writePage,'on-tu':review,'tra-tu':dict}[h]||home)()}
addEventListener('hashchange',()=>{scrollTo({top:0});route()});
$('#gear').onclick=()=>{loadV();$('#rate').value=String(opt.rate);$('#set').hidden=false;$('#voice').focus()};
const shut=()=>{$('#set').hidden=true;W=0;$('#wipe').textContent='Xóa tiến độ, học lại từ đầu';$('#gear').focus()};let W=0;
$('#setx').onclick=shut;$('#set').onclick=e=>{if(e.target.id==='set')shut()};addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#set').hidden)shut()});
$('#voice').onchange=e=>{opt.voice=e.target.value;ls.set(OPT,opt);say('你好，我们一起学习汉语吧。')};$('#rate').onchange=e=>{opt.rate=+e.target.value;ls.set(OPT,opt);say('你好，我们一起学习汉语吧。')};
$('#wipe').onclick=()=>{if(!W){W=1;$('#wipe').textContent='Bấm lần nữa để xóa hết';return}S={...blank(),ep:S.ep+1};ls.set(KEY,S);push();shut();route();toast('Đã xóa tiến độ.')};
function boot(){fetch('lessons.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{DATA=d;ALL=d.flatMap(l=>l.v.map(v=>({...v,n:l.n})));route();online();strokes().catch(()=>{})})
  .catch(()=>{if(DATA.length)return;main.innerHTML=sec('field','<h1>Chưa tải được bài học</h1><p style="margin:12px 0 20px">Kiểm tra mạng rồi thử lại.</p><button class="pri">Tải lại</button>');$('.pri',main).onclick=boot})}
boot();
}
