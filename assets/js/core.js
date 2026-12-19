/* ============================================================
   歆歆英语乐园 · 核心层：数据 / 语音 / 弹窗 / 特效 / 备份
   ============================================================ */
import { BADGES, TOTAL_WORDS, LETTERS, BOOKS } from './data.js';
import { PRON_FILES, PRON_SOURCES, SENTENCE_FILES } from './pronunciation.js';

/* ---------- 小工具 ---------- */
export const $  = (s,r=document)=>r.querySelector(s);
export const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
export const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const wait = ms=>new Promise(r=>setTimeout(r,ms));
export function dateKey(d=new Date()){
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
export const todayKey = ()=>dateKey();
export const pct = (a,b)=>b?Math.round(a/b*100):0;

/* ---------- 状态 ---------- */
const KEY='xinxin.state.v1';
const DEFAULT=()=>({
  settings:{ pronSource:'cambridge', night:false, reminder:'', goal:15, notified:'', name:'XinXin' },
  learned:{ letters:[], words:[], books:[], phrases:[] },
  bookProgress:{},
  favorites:[],
  checkins:{},
  seconds:0,
  stats:{ quizCorrect:0, quizTotal:0, matchWins:0 },
  badges:[],
  intro:{ name:'', age:'three', food:'apples', toy:'teddy bear', recorded:false }
});

let state = DEFAULT();
try{
  const raw=localStorage.getItem(KEY);
  if(raw){ const saved=JSON.parse(raw); state=deepMerge(DEFAULT(),saved); }
}catch(e){ console.warn('读取本地数据失败',e); }
export const S = state;

function deepMerge(base,extra){
  for(const k of Object.keys(extra||{})){
    if(extra[k]&&typeof extra[k]==='object'&&!Array.isArray(extra[k])&&base[k]&&typeof base[k]==='object') deepMerge(base[k],extra[k]);
    else base[k]=extra[k];
  }
  return base;
}
export function save(){
  try{ localStorage.setItem(KEY,JSON.stringify(state)); }
  catch(e){ console.warn('保存失败',e); }
  document.dispatchEvent(new CustomEvent('statechange'));
}
export function resetState(){
  Object.assign(state,DEFAULT());
  try{ localStorage.removeItem(KEY); }catch(e){}
  save();
}

/* ---------- 学习记录 ---------- */
export function markLetter(ch){ if(!state.learned.letters.includes(ch)){ state.learned.letters.push(ch); save(); checkBadges(); } }
export function markWord(w){ if(!state.learned.words.includes(w)){ state.learned.words.push(w); save(); checkBadges(); } }
export function markBook(id){ if(!state.learned.books.includes(id)){ state.learned.books.push(id); save(); checkBadges(); } }
export function markBookSentence(id,idx){
  const arr=state.bookProgress[id]||[];
  if(!arr.includes(idx)){
    arr.push(idx); state.bookProgress[id]=arr; save();
    const total=BOOKS.find(b=>b.id===id)?.sentences.length||0;
    if(arr.length>=total) markBook(id);
  }
}
export function markPhrase(s){ if(!state.learned.phrases.includes(s)){ state.learned.phrases.push(s); save(); checkBadges(); } }
export function addStat(k,n=1){ state.stats[k]=(state.stats[k]||0)+n; save(); checkBadges(); }
export function toggleFav(w){
  const i=state.favorites.indexOf(w);
  if(i>=0) state.favorites.splice(i,1); else state.favorites.push(w);
  save(); checkBadges(); return i<0;
}
export function todayMinutes(){ return Math.floor((state.checkins[todayKey()]?.sec||0)/60); }
export function addStudyTime(sec){
  const k=todayKey();
  state.checkins[k] = state.checkins[k]||{sec:0,checked:false};
  state.checkins[k].sec=(state.checkins[k].sec||0)+sec;
  state.seconds=(state.seconds||0)+sec;
  save();
}
export function toggleCheckin(){
  const k=todayKey();
  state.checkins[k]=state.checkins[k]||{sec:0,checked:false};
  if(state.checkins[k].checked) return false;
  state.checkins[k].checked=true;
  state.checkins[k].at=Date.now();
  state.checkins[k].sec=(state.checkins[k].sec||0)+300;
  save(); checkBadges(); return true;
}
export function streak(){
  let n=0; const d=new Date();
  if(!state.checkins[dateKey(d)]?.checked) d.setDate(d.getDate()-1);
  while(state.checkins[dateKey(d)]?.checked){ n++; d.setDate(d.getDate()-1); }
  return n;
}
export function overall(){
  const a=state.learned.letters.length/26,
        b=state.learned.words.length/TOTAL_WORDS,
        c=state.learned.books.length/BOOKS.length,
        d=Math.min(state.learned.phrases.length/60,1);
  return pct((a+b+c+d)/4*100,100);
}

/* ---------- 徽章 ---------- */
let badgeQueue=[], badgeBusy=false;
export function earned(id){ return state.badges.includes(id); }
export function checkBadges(){
  const got=[];
  const award=(cond,id)=>{ if(cond&&!earned(id)){ state.badges.push(id); got.push(BADGES.find(b=>b.id===id)); } };
  award(Object.values(state.checkins).some(v=>v.checked),'first');
  award(state.learned.letters.length>=26,'abc');
  award(state.learned.books.length>=5,'reader5');
  award(state.learned.words.length>=50,'words50');
  award(state.favorites.length>=10,'star10');
  award(streak()>=3,'streak3');
  award(streak()>=7,'streak7');
  award(state.intro.recorded,'intro');
  award(state.stats.quizCorrect>=10,'quiz10');
  award(state.learned.phrases.length>=30,'phrase30');
  award(state.stats.matchWins>=5,'match5');
  award(state.learned.books.length>=20,'books20');
  if(got.length){ save(); badgeQueue.push(...got); flushBadges(); }
  return got;
}
async function flushBadges(){
  if(badgeBusy||!badgeQueue.length) return;
  badgeBusy=true;
  while(badgeQueue.length){
    const b=badgeQueue.shift();
    await showCelebrate(b.ico,`获得新徽章：${b.name}`,b.desc);
  }
  badgeBusy=false;
}
export function showCelebrate(ico,title,text){
  return new Promise(resolve=>{
    const box=$('#celebrate');
    $('#celebrateIcon').textContent=ico;
    $('#celebrateTitle').textContent=title;
    $('#celebrateText').textContent=text;
    box.hidden=false;
    burst(innerWidth/2,innerHeight/2,90);
    const done=()=>{ box.hidden=true; $('#celebrateOk').removeEventListener('click',done); resolve(); };
    $('#celebrateOk').addEventListener('click',done);
  });
}

/* ---------- 语音（Web Speech API） ---------- */
let voices=[], currentSpeakEl=null, currentAudio=null;

/* ---------- 音频加载管理器：页面优先、点击即播、后台慢慢预热 ---------- */
const audioCache=new Map();        // url -> blob URL（已下载的音频，复用不重复请求）
const audioLoading=new Map();      // url -> Promise（防重复下载）
const WARM_LIMIT=40;               // 后台预热条数上限，避免占满带宽
let warmQueue=[], warmTimer=null, warmPaused=false;

/* 取音频 URL：下载一次转为 blob URL 缓存，之后直接用缓存播放。
   注意：播放不依赖这里；老电视内核没有 fetch / createObjectURL 时直接跳过预热。 */
function getAudioUrl(url){
  if(audioCache.has(url)) return Promise.resolve(audioCache.get(url));
  if(audioLoading.has(url)) return audioLoading.get(url);
  if(typeof fetch!=='function' || !window.URL || typeof URL.createObjectURL!=='function') return Promise.resolve(null);
  try{
    const p=fetch(url).then(r=>{ if(!r.ok) throw new Error('audio '+r.status); return r.blob(); })
      .then(blob=>{ const obj=URL.createObjectURL(blob); audioCache.set(url,obj); audioLoading.delete(url); return obj; })
      .catch(()=>{ audioLoading.delete(url); return null; });
    audioLoading.set(url,p);
    return p;
  }catch(e){ return Promise.resolve(null); }
}
/* 给定文本列表，按当前发音源算出对应的本地音频 URL（供页面后台预热） */
export function audioUrlsFor(texts){
  const source=PRON_SOURCES.find(s=>s.id===state.settings.pronSource)||PRON_SOURCES[0];
  const out=[];
  (texts||[]).forEach(t=>{ const f=localAudio(String(t||''),source); if(f) out.push(f); });
  return [...new Set(out)];
}
/* 页面空闲时逐条预热，不阻塞渲染；切后台暂停 */
function warmNext(){
  if(warmPaused||document.hidden||!warmQueue.length){ warmTimer=setTimeout(warmNext,1200); return; }
  const url=warmQueue.shift();
  getAudioUrl(url);
  warmTimer=setTimeout(warmNext,350);
}
export function warmAudio(urls){
  if(!Array.isArray(urls)) return;
  const add=urls.filter(u=>u&&!audioCache.has(u)).slice(0,WARM_LIMIT);
  warmQueue=[...new Set([...warmQueue,...add])].slice(0,WARM_LIMIT);
  if(!warmTimer){
    const idle=window.requestIdleCallback||(fn=>setTimeout(fn,1200));
    idle(()=>{ warmPaused=false; warmNext(); });
  }
}
document.addEventListener('visibilitychange',()=>{ warmPaused=document.hidden; });
function loadVoices(){ try{ voices=window.speechSynthesis?.getVoices()||[]; }catch(e){ voices=[]; } }
if(window.speechSynthesis){ loadVoices(); window.speechSynthesis.onvoiceschanged=loadVoices; }
const FEMALE=/samantha|zira|aria|jenny|google|mei|ting| feminine|女|karen|moira|tessa|sonia|kate|serena|libby|hazel|maeve|georgina|fiona|victoria/i;
function pickVoice(lang){
  if(!voices.length) loadVoices();
  const target=lang.toLowerCase();
  let list=voices.filter(v=>v.lang.replace('_','-').toLowerCase()===target);
  if(!list.length) list=voices.filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(target.slice(0,2)));
  if(!list.length) return null;
  return list.find(v=>FEMALE.test(v.name))||list[0];
}
function audioFile(text){
  const key=String(text).trim().toLowerCase().replace(/\s+/g,' ');
  return PRON_FILES[key]||null;
}
/* 查找本地音频：优先剑桥真人录音（字母/单词），其次句子音频。
   口音按发音源选择：英式源（oxford）用 uk_ 文件，其余用 us_ 文件。 */
function localAudio(text,source){
  const key=String(text).trim().toLowerCase().replace(/\s+/g,' ');
  if(source.id==='cambridge' && PRON_FILES[key]) return PRON_FILES[key];
  const sent=SENTENCE_FILES[key];
  if(!sent) return null;
  const uk=(source.voice&&source.voice.lang||'').toLowerCase().startsWith('en-gb');
  return uk? (sent.uk||sent.us) : (sent.us||sent.uk);
}
function webSpeak(text,{rate=.82,pitch=1.16,onend=null,lang='en-US',quiet=false}={}){
  /* 智慧屏 TV 等内核往往没有系统语音。内置 MP3 才是主通道，
     这里彻底静默兜底，不向小朋友弹任何「设备不支持」提示。 */
  if(!window.speechSynthesis || typeof SpeechSynthesisUtterance!=='function'){
    onend?.(); return null;
  }
  try{ window.speechSynthesis.cancel(); }catch(e){}
  try{
    const u=new SpeechSynthesisUtterance(String(text));
    u.lang=lang; u.rate=rate; u.pitch=pitch; u.volume=1;
    const v=pickVoice(lang); if(v) u.voice=v;
    u.onend=()=>{ setSpeakingEl(null); onend?.(); };
    u.onerror=()=>{ setSpeakingEl(null); onend?.(); };
    window.speechSynthesis.resume(); window.speechSynthesis.speak(u);
    return u;
  }catch(e){ onend?.(); return null; }
}
/* 同一句有美/英两套音频时，主音频失败可换另一套 */
function alternateAudio(text,source){
  const key=String(text).trim().toLowerCase().replace(/\s+/g,' ');
  const sent=SENTENCE_FILES[key];
  if(!sent) return null;
  const uk=(source.voice&&source.voice.lang||'').toLowerCase().startsWith('en-gb');
  return uk ? (sent.us||null) : (sent.uk||null);
}
/* 播放内置 MP3：直接用 URL，不依赖 fetch / createObjectURL。
   dom=true 时改用挂在页面上的 <audio> 元素，兼容部分只认 DOM 媒体的电视内核。 */
function playAudio(src,rateFinal,{onend,onerror,dom=false}={}){
  let a;
  try{ a=dom ? document.createElement('audio') : (typeof Audio==='function'?new Audio():document.createElement('audio')); }
  catch(e){ onerror&&onerror(); return null; }
  if(dom){ a.style.display='none'; a.dataset.tempAudio='1'; document.body.appendChild(a); }
  a.src=src; a.preload='auto';
  try{ a.setAttribute('playsinline',''); }catch(e){}
  try{ if(rateFinal>0) a.playbackRate=rateFinal; }catch(e){}
  let settled=false;
  const finish=ok=>{
    if(settled) return; settled=true;
    if(currentAudio===a) currentAudio=null;
    if(dom){ try{ a.parentNode&&a.parentNode.removeChild(a); }catch(e){} }
    if(ok) onend&&onend(); else onerror&&onerror();
  };
  a.onended=()=>finish(true);
  a.onerror=()=>finish(false);
  currentAudio=a;
  try{
    const p=a.play();
    if(p&&typeof p.catch==='function') p.catch(()=>finish(false));
  }catch(e){ finish(false); }
  return a;
}
export function speak(text,{rate=.82,pitch=1.16,onend=null,userClick=false}={}){
  const source=PRON_SOURCES.find(s=>s.id===state.settings.pronSource)||PRON_SOURCES[0];
  const voice=source.voice||{lang:'en-US',rate:1,pitch:1};
  /* 内置 MP3 是主通道：剑桥真人录音 + 全站句子音频，不依赖设备语音包，也不跳网页。
     只有动态文本（自定义自我介绍等）才用系统语音兜底。 */
  stopSpeak();
  const file=localAudio(text,source);
  if(file){
    const factor=(source.id==='cambridge') ? (rate/.82) : Math.max(.6,Math.min(1.5,rate/.82*(voice.rate||1)));
    const rateFinal=Math.max(.5,Math.min(1.6,factor));
    const done=()=>{ setSpeakingEl(null); onend&&onend(); };
    let step=0;
    const fail=()=>{
      if(step===0){ step=1; playAudio(file,rateFinal,{onend:done,onerror:fail,dom:true}); return; }
      const alt=alternateAudio(text,source);
      if(step===1 && alt){ step=2; playAudio(alt,rateFinal,{onend:done,onerror:fail,dom:true}); return; }
      /* 有本地音频但设备仍播不出来：安静结束，不再弹「不支持语音」吓小朋友 */
      done();
    };
    playAudio(audioCache.get(file)||file,rateFinal,{onend:done,onerror:fail});
    return null;
  }
  const finalRate=Math.max(.5,Math.min(2,rate*(voice.rate||1)));
  const finalPitch=Math.max(.5,Math.min(2,pitch*(voice.pitch||1)));
  return webSpeak(text,{rate:finalRate,pitch:finalPitch,lang:voice.lang,
    onend:()=>{ setSpeakingEl(null); onend&&onend(); }});
}
export function stopSpeak(){
  try{ window.speechSynthesis.cancel(); }catch(e){}
  if(currentAudio){
    try{ currentAudio.pause(); }catch(e){}
    try{ if(currentAudio.dataset&&currentAudio.dataset.tempAudio&&currentAudio.parentNode) currentAudio.parentNode.removeChild(currentAudio); }catch(e){}
    currentAudio=null;
  }
  setSpeakingEl(null);
}
function setSpeakingEl(el){
  if(currentSpeakEl) currentSpeakEl.classList.remove('speaking');
  currentSpeakEl=el;
  if(el) el.classList.add('speaking');
}
/* 全局事件委托：任何带 data-speak 的元素点击即朗读 */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-speak]');
  if(!b) return;
  const txt=b.dataset.speak;
  if(!txt) return;
  setSpeakingEl(b);
  const r=b.dataset.rate ? Number(b.dataset.rate) : undefined;
  speak(txt,{rate:r,onend:()=>setSpeakingEl(null),userClick:true});
});
export const spk=(text,extra='')=>`<button class="speak-btn ${extra}" data-speak="${esc(text)}" aria-label="朗读 ${esc(text)}">🔊</button>`;

/* 发音选择面板 */
export function openPronPanel(){
  const cur=state.settings.pronSource||'cambridge';
  const items=PRON_SOURCES.map(s=>`
    <button class="chip ${s.id===cur?'on':''}" data-pron="${s.id}" style="width:100%;justify-content:flex-start;text-align:left;margin-bottom:8px">
      <span style="font-size:22px">${s.ico}</span>
      <span style="flex:1"><b>${esc(s.name)}</b><small style="display:block;font-weight:500;opacity:.8;font-size:12px">${esc(s.desc)}</small></span>
      ${s.id===cur?'✅':''}
    </button>`).join('');
  openModal(`<h2>🎧 发音选择</h2>
    <p>所有页面点 🔊 小喇叭、点字母/单词/句子卡片都会用这里选的声音，全站生效。</p>
    <p class="muted" style="font-size:13px;line-height:1.6">全部音频都已放进乐园里，不联网、不跳网页，手机/电脑/电视都能听。字母和单词是剑桥真人录音；短句和绘本也有本地音频。选 Oxford 听英式口音，其他来源听美式口音并调整语速。自己填的自我介绍内容会用设备语音朗读。</p>
    ${items}
    <div class="modal-actions"><button class="btn btn-primary" data-close-modal>完成</button></div>`);
  $$('[data-pron]').forEach(b=>b.onclick=()=>{
    state.settings.pronSource=b.dataset.pron; save(); openPronPanel();
    const s=PRON_SOURCES.find(x=>x.id===b.dataset.pron);
    toast('已选择：'+s.name);
    document.dispatchEvent(new CustomEvent('pronchange'));
  });
}

/* 字母歌：朗读 + 五声音阶，可循环 */
let songTimer=null, songOn=false;
export function stopSong(){ songOn=false; clearTimeout(songTimer); stopSpeak(); }
export async function playSong(onLetter,loop=true){
  stopSong(); songOn=true;
  const notes=[261.63,293.66,329.63,349.23,392,440,493.88,523.25];
  const audio=new (window.AudioContext||window.webkitAudioContext)();
  const tone=(f)=>{
    if(audio.state==='suspended') audio.resume();
    const o=audio.createOscillator(),g=audio.createGain();
    o.type='sine'; o.frequency.value=f; g.gain.value=.0001;
    o.connect(g); g.connect(audio.destination);
    const t=audio.currentTime;
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.12,t+.02);
    g.gain.exponentialRampToValueAtTime(.0001,t+.32);
    o.start(t); o.stop(t+.34);
  };
  do{
    for(let i=0;i<LETTERS.length&&songOn;i++){
      onLetter?.(LETTERS[i][0].toLowerCase(),i);
      tone(notes[i%notes.length]);
      await new Promise(res=>speak(LETTERS[i][0].toLowerCase(),{rate:.62,pitch:1.05,onend:res}));
      if(!songOn) break;
      await wait(420);
    }
    if(songOn) await wait(700);
  }while(songOn&&loop);
  try{ audio.close(); }catch(e){}
}

/* ---------- UI：提示 / 弹窗 / 撒花 ---------- */
let toastTimer=null;
export function toast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove('show'),2200);
}
export function openModal(html){
  $('#modal').innerHTML=html; $('#modalMask').hidden=false;
}
export function closeModal(){ $('#modalMask').hidden=true; $('#modal').innerHTML=''; }
document.addEventListener('click',e=>{
  if(e.target.id==='modalMask') closeModal();
  if(e.target.closest('[data-close-modal]')) closeModal();
});

/* 家长锁：简单数学题 */
export function askLock(title='家长验证',onOk){
  const a=2+Math.floor(Math.random()*8), b=2+Math.floor(Math.random()*8);
  openModal(`
    <h2>🔒 ${esc(title)}</h2>
    <p>请家长回答下面的问题，防止宝宝误操作哦。</p>
    <div class="lock-q">${a} + ${b} = ?</div>
    <input class="field" id="lockAnswer" type="number" inputmode="numeric" placeholder="请输入答案" autocomplete="off">
    <div class="modal-actions">
      <button class="btn" data-close-modal>取消</button>
      <button class="btn btn-primary" id="lockOk">确定</button>
    </div>`);
  const check=()=>{
    if(Number($('#lockAnswer').value)===a+b){ closeModal(); onOk?.(); }
    else toast('答案不对，再算一算～');
  };
  $('#lockOk').onclick=check;
  $('#lockAnswer').onkeydown=e=>{ if(e.key==='Enter') check(); };
  setTimeout(()=>$('#lockAnswer')?.focus(),80);
}

/* 撒花 + 星星 */
let particles=[], fxRunning=false;
export function burst(x,y,n=70){
  const c=$('#fxCanvas'), ctx=c.getContext('2d');
  const dpr=Math.min(devicePixelRatio||1,2);
  c.width=innerWidth*dpr; c.height=innerHeight*dpr; ctx.scale(dpr,dpr);
  const emojis=['🎉','⭐','✨','🌟','🌈','🍎','💖','🎈'];
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2, sp=3+Math.random()*9;
    particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-4,
      g:.18+Math.random()*.12,life:70+Math.random()*50,age:0,
      rot:Math.random()*6,vr:(Math.random()-.5)*.3,
      e:emojis[Math.floor(Math.random()*emojis.length)],size:16+Math.random()*22});
  }
  if(!fxRunning){ fxRunning=true; requestAnimationFrame(fxTick); }
}
function fxTick(){
  const c=$('#fxCanvas'), ctx=c.getContext('2d');
  ctx.clearRect(0,0,innerWidth,innerHeight);
  particles=particles.filter(p=>p.age++<p.life&&p.y<innerHeight+60);
  for(const p of particles){
    p.vy+=p.g; p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
    ctx.globalAlpha=Math.max(0,1-p.age/p.life);
    ctx.font=`${p.size}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(p.e,0,0); ctx.restore();
  }
  if(particles.length) requestAnimationFrame(fxTick);
  else { fxRunning=false; ctx.clearRect(0,0,innerWidth,innerHeight); }
}

/* ---------- 录音（IndexedDB） ---------- */
const DBN='xinxin-media';
function openDB(){
  return new Promise((res,rej)=>{
    const r=indexedDB.open(DBN,1);
    r.onupgradeneeded=()=>{ if(!r.result.objectStoreNames.contains('audio')) r.result.createObjectStore('audio'); };
    r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error);
  });
}
export async function putAudio(key,blob){
  const db=await openDB();
  return new Promise((res,rej)=>{ const tx=db.transaction('audio','readwrite'); tx.objectStore('audio').put(blob,key); tx.oncomplete=res; tx.onerror=()=>rej(tx.error); });
}
export async function getAudio(key){
  const db=await openDB();
  return new Promise((res)=>{ const tx=db.transaction('audio','readonly'); const q=tx.objectStore('audio').get(key); q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null); });
}
export async function delAudio(key){
  const db=await openDB();
  return new Promise(res=>{ const tx=db.transaction('audio','readwrite'); tx.objectStore('audio').delete(key); tx.oncomplete=res; tx.onerror=res; });
}
let recorder=null,recChunks=[],recStream=null;
export async function startRecord(key){
  if(!navigator.mediaDevices?.getUserMedia){ toast('当前环境不支持录音'); return false; }
  try{
    recStream=await navigator.mediaDevices.getUserMedia({audio:true});
    recChunks=[];
    recorder=new MediaRecorder(recStream);
    recorder.ondataavailable=e=>{ if(e.data.size) recChunks.push(e.data); };
    recorder.onstop=async()=>{
      const blob=new Blob(recChunks,{type:recorder.mimeType||'audio/webm'});
      await putAudio(key,blob);
      recStream?.getTracks().forEach(t=>t.stop()); recStream=null;
      document.dispatchEvent(new CustomEvent('recorddone',{detail:{key,blob}}));
    };
    recorder.start(); return true;
  }catch(e){ toast('无法使用麦克风，请检查权限'); return false; }
}
export function stopRecord(){ if(recorder&&recorder.state!=='inactive') recorder.stop(); }
export const isRecording = ()=>!!(recorder&&recorder.state==='recording');

/* ---------- 备份 / 恢复 ---------- */
const blobToDataURL=b=>new Promise(res=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.readAsDataURL(b); });
async function dataURLToBlob(u){ const r=await fetch(u); return r.blob(); }
export async function exportBackup(){
  const audioKeys=['intro',...BOOKS.flatMap(b=>b.sentences.map((_,i)=>`book_${b.id}_${i}`))];
  const audio={};
  for(const k of audioKeys){ const b=await getAudio(k); if(b) audio[k]=await blobToDataURL(b); }
  const payload={app:'XinXin-English-Playground',version:1,exportedAt:new Date().toISOString(),state,audio};
  const blob=new Blob([JSON.stringify(payload)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url; a.download=`歆歆英语乐园-备份-${todayKey()}.json`; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  return blob.size;
}
export async function importBackup(file){
  const text=await file.text(); const d=JSON.parse(text);
  if(d.app!=='XinXin-English-Playground') throw new Error('不是歆歆英语乐园的备份文件');
  deepMerge(state,d.state||{}); save();
  for(const [k,v] of Object.entries(d.audio||{})){ try{ await putAudio(k,await dataURLToBlob(v)); }catch(e){} }
  return true;
}
export async function dataSize(){
  let bytes=new Blob([JSON.stringify(state)]).size;
  for(const k of ['intro',...BOOKS.flatMap(b=>b.sentences.map((_,i)=>`book_${b.id}_${i}`))]){
    const b=await getAudio(k); if(b) bytes+=b.size;
  }
  return bytes;
}

/* ---------- 每日提醒 ---------- */
export function initReminder(){
  checkReminder();
  setInterval(checkReminder,60*1000);
}
function checkReminder(){
  const t=state.settings.reminder;
  if(!t||state.settings.notified===todayKey()) return;
  const [h,m]=t.split(':').map(Number);
  const now=new Date(), target=new Date(); target.setHours(h,m,0,0);
  if(now>=target && Notification.permission==='granted'){
    new Notification('歆歆英语乐园 🌈',{body:'今天的英语启蒙时间到啦，快来玩一玩吧！',icon:''});
    state.settings.notified=todayKey(); save();
  }
}

/* ---------- 学习计时 ---------- */
let tickTimer=null;
export function startTimer(){
  clearInterval(tickTimer);
  tickTimer=setInterval(()=>{ if(!document.hidden) addStudyTime(30); },30000);
  addStudyTime(0);
}
