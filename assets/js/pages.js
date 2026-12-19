/* ============================================================
   歆歆英语乐园 · 12 个页面
   ============================================================ */
import { NAV,LETTERS,WORDS,CATEGORIES,TOTAL_WORDS,SCENES,PHRASES,INTRO_PARTS,ROLEPLAY,BOOKS,BADGES } from './data.js';
import { PRON_SOURCES, SENTENCE_FILES } from './pronunciation.js';
import {
  $,$$,esc,wait,todayKey,dateKey,pct,S,save,markLetter,markWord,markBook,markBookSentence,markPhrase,
  addStat,toggleFav,todayMinutes,toggleCheckin,streak,overall,earned,checkBadges,
  speak,stopSpeak,spk,toast,openModal,closeModal,askLock,burst,openPronPanel,
  startRecord,stopRecord,isRecording,getAudio,exportBackup,importBackup,dataSize,
  stopSong,playSong,startTimer
} from './core.js';

const ui={
  letterTab:'cards', traceLetter:'A', traceGuide:true, traceColor:'#74b9ff',
  match:[], matchSel:null, matchDone:[],
  category:'all', flashOn:false, flashIdx:0, quiz:null,
  scene:'wake', seqOn:false, phraseIdx:0,
  introTab:'me', roleId:'meet', roleIdx:0,
  book:null, bookIdx:0,
  gameTab:'hub', memory:null,
  calMonth:new Date(), favReview:false, favIdx:0
};
let flashTimer=null, seqFlag=0;

export function cleanup(){
  stopSong(); clearInterval(flashTimer); seqFlag++; ui.seqOn=false;
  if(isRecording()) stopRecord();
}

/* ---------- 公共小组件 ---------- */
const title=(ico,text,sub='')=>`<h2 class="card-title"><span class="ct-ico">${ico}</span>${esc(text)}${sub?`<span class="ct-sub">${esc(sub)}</span>`:''}</h2>`;
const chips=(list,active,attr,labelKey='name',icoKey='ico')=>list.map(x=>
  `<button class="chip ${x[labelKey]===active||x.id===active?'on':''}" ${attr}="${esc(x.id)}">${x[icoKey]?x[icoKey]+' ':''}${esc(x[labelKey])}</button>`).join('');
function ring(value,label='完成度'){
  const C=2*Math.PI*54, off=C*(1-Math.max(0,Math.min(100,value))/100);
  return `<div class="ring"><svg viewBox="0 0 120 120">
    <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#55efc4"/><stop offset="1" stop-color="#74b9ff"/></linearGradient></defs>
    <circle class="ring-bg" cx="60" cy="60" r="54"/><circle class="ring-fg" cx="60" cy="60" r="54" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
    </svg><div class="ring-txt"><div><b>${value}%</b><small>${esc(label)}</small></div></div></div>`;
}
function stat(ico,num,lab){ return `<div class="stat"><div class="s-ico">${ico}</div><div class="s-num">${num}</div><div class="s-lab">${esc(lab)}</div></div>`; }
function bar(v,cls=''){ return `<div class="bar ${cls}"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></div>`; }
function fmtSize(n){ return n<1024?`${n} B`:n<1024*1024?`${(n/1024).toFixed(1)} KB`:`${(n/1048576).toFixed(2)} MB`; }
async function withAudio(key,btn,emptyText='还没有录音，点右边的按钮录一段吧～'){
  const b=await getAudio(key);
  if(!b){ toast(emptyText); return; }
  const url=URL.createObjectURL(b);
  openModal(`<h2>🎧 听一听我的声音</h2><p>这是你刚才录下的哦！</p><audio controls src="${url}" style="width:100%"></audio>
    <div class="modal-actions"><button class="btn btn-primary" data-close-modal>好听！</button></div>`);
}
function recordBtn(key,label='🎤 我来读'){
  return `<button class="btn btn-pink btn-sm rec-btn" data-rec="${esc(key)}">${label}</button>`;
}
function bindRecords(root){
  $$('[data-rec]',root).forEach(b=>{
    b.onclick=async()=>{
      const key=b.dataset.rec;
      if(isRecording()){ stopRecord(); b.textContent='🎤 我来读'; b.classList.remove('btn-mint'); return; }
      const ok=await startRecord(key);
      if(ok){ b.textContent='⏹ 停止录音'; b.classList.add('btn-mint'); toast('开始录音啦，大声读出来！'); }
    };
  });
}

/* ============================================================
   互动课堂（内嵌单文件课堂，iframe 隔离样式）
   ============================================================ */
function classroom(){
  return `<div class="classroom-shell">
    <iframe class="classroom-frame" src="./classroom.html?embed=1&v=3" title="英语启蒙互动课堂" allow="autoplay; fullscreen" allowfullscreen loading="eager"></iframe>
  </div>`;
}

/* ============================================================
   首页
   ============================================================ */
function home(){
  const ov=overall(), st=streak(), mins=todayMinutes(), goal=S.settings.goal||15;
  const done=mins>=goal;
  const learnedWords=new Set(S.learned.words);
  const catBars=CATEGORIES.map(c=>{
    const all=WORDS[c.id], n=all.filter(w=>learnedWords.has(w[0])).length;
    return `<div><div class="row" style="justify-content:space-between"><span>${c.ico} ${c.name}</span><span class="muted">${n}/${all.length}</span></div>${bar(pct(n,all.length))}</div>`;
  }).join('');
  const gotBadges=BADGES.filter(b=>earned(b.id));
  return `<div class="section">
    <div class="card hero">
      <div class="hero-mascot"><img src="assets/img/mascot.jpg" alt="歆歆喂长颈鹿" loading="lazy"></div>
      <div><h2>Hi, ${esc(S.intro.name||'小朋友')}! 👋</h2>
      <p>欢迎来到歆歆英语乐园，今天也要开心学英语哦～</p>
      <div class="row" style="margin-top:12px"><button class="btn btn-primary" data-go="letters">🚀 开始学习</button>
      ${spk('Hello! Welcome to XinXin English Playground!')}</div></div>
    </div>
    <div class="grid grid-2">
      <div class="card">${title('🎯','今日目标',done?'已达成':'加油哦')}
        <div class="ring-wrap">${ring(ov,'总进度')}
          <div style="flex:1;min-width:150px">
            <p style="margin:0 0 8px">今天学了 <b style="color:var(--sky-deep)">${mins}</b> 分钟 / 目标 ${goal} 分钟</p>
            ${bar(pct(mins,goal))}
            <p class="muted" style="margin:10px 0 0">${done?'🎉 太棒啦，今日目标完成！':'再学一会儿就可以点亮今日目标啦～'}</p>
          </div></div>
      </div>
      <div class="card">${title('🌈','今天玩什么')}
        <div class="quick-grid">
          ${[['letters','🔤','字母宝宝','认读26个字母'],['words','🃏','单词闪卡','173个常用词'],['books','📚','绘本时间','20本小绘本'],['games','🎮','游戏乐园','边玩边学']]
            .map(([id,i,n,d])=>`<button class="quick" data-go="${id}"><span class="q-ico">${i}</span><span class="q-name">${n}</span><span class="q-desc">${d}</span></button>`).join('')}
        </div>
      </div>
    </div>
    <div class="card">${title('📊','学习小成绩')}
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">
        ${stat('🔤',`${S.learned.letters.length}/26`,'字母')}
        ${stat('🃏',`${S.learned.words.length}/${TOTAL_WORDS}`,'单词')}
        ${stat('📚',`${S.learned.books.length}/${BOOKS.length}`,'绘本')}
        ${stat('🔥',st,'连续打卡')}
      </div>
      <div style="margin-top:18px;display:grid;gap:12px">${catBars}</div>
    </div>
    <div class="card">${title('🏅','我的徽章',`${gotBadges.length}/${BADGES.length}`)}
      <div class="row">${gotBadges.length?gotBadges.slice(0,8).map(b=>`<div class="badge-mini"><span class="bm-ico">${b.ico}</span>${b.name}</div>`).join(''):'<span class="muted">还没有徽章，完成第一次打卡就能拿到啦！</span>'}
      <button class="btn btn-sm" data-go="badges">查看全部 →</button></div>
    </div>
  </div>`;
}

/* ============================================================
   字母启蒙
   ============================================================ */
function letters(){
  const tabs=[['cards','🃏','字母卡片'],['trace','✍️','描红练习'],['match','🧩','配对游戏'],['song','🎵','字母歌']];
  let body='';
  if(ui.letterTab==='cards'){
    body=`<div class="grid grid-auto">${LETTERS.map(([U,l,w,zh,e])=>`
      <div class="letter-card ${S.learned.letters.includes(U)?'learned':''}" data-letter="${U}" data-speak="${esc(w)}">
        <span class="lc-check">✅</span>
        <button class="speak-btn lc-speak" data-speak="${esc(w)}" aria-label="朗读">🔊</button>
        <span class="lc-pair">${U}${l}</span><span class="lc-emoji">${e}</span>
        <span class="lc-word">${esc(w)} ${esc(zh)}</span>
      </div>`).join('')}</div>`;
  }else if(ui.letterTab==='trace'){
    body=`<div class="card"><div class="tracing-stage">
      <div><div class="trace-board" id="traceBoard">
        <canvas id="traceGuide" width="400" height="400"></canvas><canvas id="traceInk" width="400" height="400"></canvas>
      </div>
      <div class="trace-tools"><button class="btn btn-sm" id="traceClear">🧽 清除</button>
        <button class="btn btn-sm" id="traceHint">👀 ${ui.traceGuide?'隐藏':'显示'}提示</button>
        <button class="btn btn-primary btn-sm" id="traceCheck">✅ 我写好啦</button>
        <span class="muted">用手指或鼠标沿着浅色字母描一描</span></div></div>
      <div><h3 style="margin-top:0">选一个字母 ✏️</h3>
        <div class="trace-letter-picker">${LETTERS.map(([u])=>`<button class="chip ${u===ui.traceLetter?'on':''}" data-trace-letter="${u}">${u.toLowerCase()}</button>`).join('')}</div>
        <h3 style="margin:18px 0 8px">选一支画笔 🎨</h3>
        <div class="row" id="traceColors">${[['#74b9ff','天蓝'],['#fab1a0','粉橘'],['#55efc4','薄荷'],['#ffeaa7','金黄'],['#b8a4f0','紫色'],['#2f3a4a','墨色']]
          .map(([c,n])=>`<button class="trace-color ${c===ui.traceColor?'on':''}" data-color="${c}" title="${n}" style="background:${c}" aria-label="${n}"></button>`).join('')}</div>
        <p class="muted">写得像就可以通过啦，不用一模一样哦！已学会 ${S.learned.letters.length}/26 个字母。</p>
        <button class="btn btn-pink" id="traceSpeak">🔊 听一听这个字母</button>
      </div></div></div>`;
  }else if(ui.letterTab==='match'){
    body=`<div class="card center">${title('🧩','大小写配对','点一个大写，再点对应的小写')}
      <div class="row" style="justify-content:center;margin-bottom:14px"><button class="btn btn-sm" id="matchNew">🔄 换一组</button><span class="score-pill">🎉 已获胜 ${S.stats.matchWins||0} 次</span></div>
      <div class="match-area"><div class="match-col" id="matchUpper"></div><div class="match-col" id="matchLower"></div></div>
      <p class="muted" id="matchTip" style="margin-top:14px">全部配对成功就可以获得奖励！</p></div>`;
  }else{
    body=`<div class="card center">${title('🎵','字母歌','跟着一起唱 ABC')}
      <div class="song-letter" id="songLetter">🎶</div>
      <p class="muted" id="songTip">点下面的按钮，跟着音乐唱字母歌吧！</p>
      <div class="row" style="justify-content:center"><button class="btn btn-primary btn-lg" id="songPlay">▶️ 播放字母歌</button>
      <button class="btn btn-pink btn-lg" id="songStop">⏹ 停止</button></div></div>`;
  }
  return `<div class="section"><div class="chips">${tabs.map(([id,i,n])=>`<button class="chip ${ui.letterTab===id?'on':''}" data-letter-tab="${id}">${i} ${n}</button>`).join('')}</div>${body}</div>`;
}

function mountLetters(){
  $$('[data-letter-tab]').forEach(b=>b.onclick=()=>{ ui.letterTab=b.dataset.letterTab; rerender(); });
  $$('[data-letter]').forEach(c=>c.onclick=()=>{ markLetter(c.dataset.letter); c.classList.add('learned'); });
  if(ui.letterTab==='trace') mountTrace();
  if(ui.letterTab==='match') mountMatch();
  if(ui.letterTab==='song'){
    $('#songPlay').onclick=async()=>{
      $('#songTip').textContent='🎵 正在唱字母歌，循环播放中～';
      await playSong(ch=>{ const el=$('#songLetter'); if(el){ el.textContent=ch; el.classList.add('beat'); setTimeout(()=>el?.classList.remove('beat'),190); } },true);
    };
    $('#songStop').onclick=()=>{ stopSong(); $('#songLetter').textContent='🎶'; $('#songTip').textContent='已停止，想听再点播放哦。'; };
  }
}

function mountTrace(){
  const ink=$('#traceInk'), guide=$('#traceGuide');
  const ctx=ink.getContext('2d'), g=guide.getContext('2d');
  const W=400,H=400, R=15;
  let drawing=false, pts=[];
  const font=i=>`bold 290px "Arial Rounded MT Bold",Arial,sans-serif`;
  function drawGuide(){
    g.clearRect(0,0,W,H);
    g.font=font(); g.textAlign='center'; g.textBaseline='middle';
    if(ui.traceGuide){
      g.setLineDash([12,10]); g.lineWidth=4; g.strokeStyle='rgba(116,185,255,.65)';
      g.strokeText(ui.traceLetter,W/2,H/2+12); g.setLineDash([]);
      g.fillStyle='rgba(116,185,255,.10)'; g.fillText(ui.traceLetter,W/2,H/2+12);
    }
  }
  function clearInk(){ ctx.clearRect(0,0,W,H); pts=[]; }
  drawGuide(); clearInk();
  const pos=e=>{ const r=ink.getBoundingClientRect(); return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}; };
  const down=e=>{ e.preventDefault(); drawing=true; ink.setPointerCapture?.(e.pointerId); const p=pos(e); pts.push(p); ctx.beginPath(); ctx.moveTo(p.x,p.y); };
  const move=e=>{ if(!drawing)return; e.preventDefault(); const p=pos(e); pts.push(p); ctx.beginPath(); ctx.moveTo(pts[pts.length-2]?.x??p.x,pts[pts.length-2]?.y??p.y); ctx.lineTo(p.x,p.y); ctx.strokeStyle=ui.traceColor; ctx.lineWidth=26; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.stroke(); };
  const up=()=>{ drawing=false; };
  ink.addEventListener('pointerdown',down); ink.addEventListener('pointermove',move);
  ink.addEventListener('pointerup',up); ink.addEventListener('pointerleave',up); ink.addEventListener('pointercancel',up);
  $$('[data-trace-letter]').forEach(b=>b.onclick=()=>{
    ui.traceLetter=b.dataset.traceLetter;
    $$('[data-trace-letter]').forEach(x=>x.classList.toggle('on',x===b));
    drawGuide(); clearInk();
  });
  $('#traceClear').onclick=()=>{ clearInk(); toast('擦干净啦，再写一次吧～'); };
  $('#traceHint').onclick=()=>{ ui.traceGuide=!ui.traceGuide; $('#traceHint').textContent=`👀 ${ui.traceGuide?'隐藏':'显示'}提示`; drawGuide(); };
  $$('[data-color]').forEach(b=>b.onclick=()=>{
    ui.traceColor=b.dataset.color;
    $$('[data-color]').forEach(x=>x.classList.toggle('on',x===b));
  });
  $('#traceSpeak').onclick=()=>speak(ui.traceLetter.toLowerCase(),{userClick:true});
  $('#traceCheck').onclick=()=>{
    if(pts.length<12){ toast('先用手指沿着字母描一描哦～'); return; }
    // 目标字形掩码
    const off=document.createElement('canvas'); off.width=W; off.height=H;
    const o=off.getContext('2d'); o.font=font(); o.textAlign='center'; o.textBaseline='middle';
    o.fillStyle='#000'; o.fillText(ui.traceLetter,W/2,H/2+12);
    const target=o.getImageData(0,0,W,H).data;
    const dilate=(test,r)=>{
      const out=new Uint8Array(W*H);
      for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
        if(!test(x,y))continue;
        for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){
          if(dx*dx+dy*dy>r*r)continue;
          const nx=x+dx,ny=y+dy; if(nx>=0&&nx<W&&ny>=0&&ny<H) out[ny*W+nx]=1;
        }
      }
      return out;
    };
    const targetMask=dilate((x,y)=>target[(y*W+x)*4+3]>40,18);
    const inkMask=dilate((x,y)=>{ // 以笔画点近似
      for(const p of pts){ const dx=p.x-x,dy=p.y-y; if(dx*dx+dy*dy<13*13) return true; }
      return false;
    },6);
    let tc=0,ic=0,hit=0,pre=0;
    for(let i=0;i<W*H;i++){ if(targetMask[i])tc++; if(inkMask[i])ic++; if(targetMask[i]&&inkMask[i])hit++; }
    for(const p of pts){ const x=Math.round(p.x),y=Math.round(p.y); if(x>=0&&x<W&&y>=0&&y<H&&targetMask[y*W+x])pre++; }
    const cover=tc?hit/tc:0, precise=pts.length?pre/pts.length:0;
    const score=cover*.7+precise*.3;
    if(cover>.26&&score>.30){
      markLetter(ui.traceLetter);
      burst(W/2,H/2,60);
      const low=ui.traceLetter.toLowerCase();
      openModal(`<div class="center"><div style="font-size:80px">🌟</div><h2>写得真棒！</h2><p>这是 ${ui.traceLetter}${low} 字母，你已经学会啦！</p>
        <div class="row" style="justify-content:center">${spk(low)}<button class="btn btn-primary" data-close-modal>继续练习</button></div></div>`);
      speak('Very good!');
    }else toast('很像啦！再沿着浅色字母描一描试试～');
  };
}

function mountMatch(){
  function newGame(){
    const pool=[...LETTERS].sort(()=>Math.random()-.5).slice(0,6);
    ui.match=pool; ui.matchDone=[]; ui.matchSel=null;
    const shuffle=a=>[...a].sort(()=>Math.random()-.5);
    $('#matchUpper').innerHTML=shuffle(pool).map(([u])=>`<button class="match-tile" data-up="${u}">${u}</button>`).join('');
    $('#matchLower').innerHTML=shuffle(pool).map(([u,l])=>`<button class="match-tile" data-low="${u}">${l}</button>`).join('');
    $('#matchTip').textContent='全部配对成功就可以获得奖励！';
    bind();
  }
  function bind(){
    // 用「大小写分组 + 字母」共同标识一次点击：大写 A 和小写 a 是两张不同的牌，
    // 之前只按字母判断会把「先点大写、再点小写」误判为重复点击而取消选择。
    const sel=(u,el,side)=>{
      if(ui.matchDone.includes(u))return;
      if(el) el.classList.add('sel');
      const cur={u,side};
      if(!ui.matchSel){ ui.matchSel=cur; speak(u.toLowerCase(),{userClick:true}); return; }
      if(ui.matchSel.u===u && ui.matchSel.side===side){
        ui.matchSel=null; el?.classList.remove('sel'); return;
      }
      const a=ui.matchSel.u,b=u; ui.matchSel=null;
      $$('.match-tile.sel').forEach(x=>x.classList.remove('sel'));
      if(a===b){
        ui.matchDone.push(a);
        $$(`[data-up="${a}"],[data-low="${a}"]`).forEach(x=>{ x.classList.remove('sel'); x.classList.add('ok'); x.disabled=true; });
        speak('Great job!');
        if(ui.matchDone.length===6){
          addStat('matchWins'); burst(innerWidth/2,innerHeight/2,80);
          $('#matchTip').textContent='🎉 全部配对成功！你太厉害啦！';
          speak('Wonderful! You did it!');
        }
      }else{
        $$(`[data-up="${a}"],[data-low="${b}"],[data-up="${b}"],[data-low="${a}"]`).forEach(x=>x.classList.add('wrong'));
        setTimeout(()=>$$('.match-tile.wrong').forEach(x=>x.classList.remove('wrong')),450);
      }
    };
    $$('[data-up]').forEach(b=>b.onclick=()=>sel(b.dataset.up,b,'up'));
    $$('[data-low]').forEach(b=>b.onclick=()=>sel(b.dataset.low,b,'low'));
  }
  $('#matchNew').onclick=newGame;
  newGame();
}

/* ============================================================
   简洁字母表（只有 A-Z 大写，无大小写对照、无例词）
   ============================================================ */
function abcTable(){
  const done=S.learned.letters.length;
  return `<div class="section">
    <div class="card center">${title('🅰️','字母表','从 A 到 Z，点一点听发音')}
      <p class="muted" style="margin-top:-4px">已认识 ${done}/26 个字母 · 点字母会读出来，还能听到字母歌哦～</p>
      <div class="row" style="justify-content:center;margin:14px 0 18px">
        <button class="btn btn-primary btn-lg" id="abcSong">🎵 唱字母歌</button>
        <button class="btn btn-pink" id="abcStop">⏹ 停止</button>
        <button class="btn btn-sm" id="abcClear">🧹 清空已学</button>
      </div>
      <div class="abc-song-letter" id="abcSongLetter">🌈</div>
      <div class="abc-grid">${LETTERS.map(([U,l])=>`
        <button class="abc-tile ${S.learned.letters.includes(U)?'learned':''}" data-abc="${U}" data-speak="${esc(l)}">
          <span class="abc-big">${U}</span><span class="abc-check">✅</span>
        </button>`).join('')}</div>
    </div>
  </div>`;
}
function mountAbc(){
  $$('[data-abc]').forEach(b=>b.onclick=()=>{
    markLetter(b.dataset.abc);
    b.classList.add('learned');
    /* 点一下：卡片弹一下，同时从卡片位置放大浮出一个大字母 */
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    setTimeout(()=>b.classList.remove('pop'),480);
    const old=document.querySelector('.abc-pop'); if(old) old.remove();
    const rect=b.getBoundingClientRect();
    const pop=document.createElement('div');
    pop.className='abc-pop'; pop.setAttribute('aria-hidden','true');
    pop.textContent=b.dataset.abc;
    pop.style.left=(rect.left+rect.width/2)+'px';
    pop.style.top=(rect.top+rect.height/2)+'px';
    document.body.appendChild(pop);
    setTimeout(()=>pop.remove(),800);
  });
  $('#abcSong').onclick=async()=>{
    await playSong(ch=>{ const el=$('#abcSongLetter'); if(el){ el.textContent=ch; el.classList.add('beat'); setTimeout(()=>el?.classList.remove('beat'),190); } },true);
  };
  $('#abcStop').onclick=()=>{ stopSong(); const el=$('#abcSongLetter'); if(el) el.textContent='🌈'; };
  $('#abcClear').onclick=()=>askLock('清空字母表已学记录',()=>{
    S.learned.letters=[]; save(); rerender(); toast('字母表的勾勾已清空，可以重新学啦～');
  });
}

/* ============================================================
   单词闪卡
   ============================================================ */
function wordCard([en,zh,emoji]){
  const fav=S.favorites.includes(en);
  return `<div class="word-card" data-word="${esc(en)}">
    <span class="w-emoji">${emoji}</span><span class="w-en">${esc(en)}</span><span class="w-zh">${esc(zh)}</span>
    <div class="w-actions">${spk(en)}<button class="star-btn ${fav?'on':''}" data-fav="${esc(en)}" aria-label="收藏">${fav?'⭐':'☆'}</button></div>
  </div>`;
}
function words(){
  const all=ui.category==='all'?CATEGORIES.flatMap(c=>WORDS[c.id]):WORDS[ui.category];
  let body='';
  if(ui.quiz){
    const q=ui.quiz;
    body=`<div class="card center">${title('👂','听音选图',`答对 ${S.stats.quizCorrect||0} 次`)}
      <button class="btn btn-primary btn-lg" id="quizPlay">🔊 再听一次</button>
      <p class="muted">听一听，然后点出正确的图片！</p>
      <div class="quiz-options">${q.options.map((o,i)=>`<button class="quiz-opt" data-opt="${i}">${o[2]}</button>`).join('')}</div>
      <p class="muted" id="quizTip" style="margin-top:14px">加油，你一定可以的！</p></div>`;
  }else if(ui.flashOn){
    const w=all[ui.flashIdx%all.length]||all[0];
    body=`<div class="flash-stage" id="flashStage"><div class="f-emoji">${w[2]}</div><div class="f-en">${esc(w[0])}</div><div class="f-zh">${esc(w[1])}</div>
      ${spk(w[0])}</div>
      <div class="row" style="justify-content:center;margin-top:16px">
        <button class="btn" id="flashPrev">⬅️ 上一个</button><button class="btn btn-pink" id="flashPause">⏸ 暂停</button>
        <button class="btn" id="flashNext">下一个 ➡️</button></div>`;
  }else{
    body=`<div class="grid grid-auto">${all.map(wordCard).join('')}</div>`;
  }
  return `<div class="section">
    <div class="chips"><button class="chip ${ui.category==='all'?'on':''}" data-cat="all">🌈 全部 ${TOTAL_WORDS}</button>
      ${CATEGORIES.map(c=>`<button class="chip ${ui.category===c.id?'on':''}" data-cat="${c.id}">${c.ico} ${c.name} ${WORDS[c.id].length}</button>`).join('')}</div>
    <div class="row"><button class="btn btn-primary" id="flashToggle">${ui.flashOn?'📋 卡片模式':'⚡ 自动闪卡（3秒）'}</button>
      <button class="btn btn-pink" id="quizStart">👂 听音选图</button>
      <span class="muted">当前分类 ${all.length} 个单词 · 点卡片会收藏到我的单词本</span></div>
    ${body}</div>`;
}
function mountWords(){
  $$('[data-cat]').forEach(b=>b.onclick=()=>{ ui.category=b.dataset.cat; ui.flashIdx=0; clearInterval(flashTimer); ui.flashOn=false; ui.quiz=null; rerender(); });
  $$('[data-word]').forEach(c=>c.onclick=()=>{ const w=c.dataset.word; markWord(w); });
  $$('[data-fav]').forEach(b=>b.onclick=e=>{
    e.stopPropagation();
    const on=toggleFav(b.dataset.fav); b.classList.toggle('on',on); b.textContent=on?'⭐':'☆';
    toast(on?'已收藏到我的单词本 ⭐':'已取消收藏');
  });
  $('#flashToggle').onclick=()=>{ ui.flashOn=!ui.flashOn; ui.quiz=null; ui.flashIdx=0; clearInterval(flashTimer); rerender(); };
  $('#quizStart').onclick=()=>{
    const all=CATEGORIES.flatMap(c=>WORDS[c.id]);
    const ans=all[Math.floor(Math.random()*all.length)];
    const opts=[ans];
    while(opts.length<4){ const x=all[Math.floor(Math.random()*all.length)]; if(!opts.some(o=>o[0]===x[0])) opts.push(x); }
    ui.quiz={ans,options:opts.sort(()=>Math.random()-.5)}; rerender();
    setTimeout(()=>speak(ans[0]),250);
  };
  if(ui.quiz){
    $('#quizPlay').onclick=()=>speak(ui.quiz.ans[0],{userClick:true});
    $$('[data-opt]').forEach(b=>b.onclick=()=>{
      const pick=ui.quiz.options[Number(b.dataset.opt)];
      if(pick[0]===ui.quiz.ans[0]){
        b.classList.add('right'); addStat('quizCorrect'); markWord(pick[0]);
        $('#quizTip').textContent='🎉 答对啦！你真棒！'; burst(innerWidth/2,innerHeight/2,45); speak('Yes! Great job!');
        setTimeout(()=>{ ui.quiz=null; rerender(); },1100);
      }else{
        b.classList.add('wrong'); $('#quizTip').textContent='再想一想，听听发音～'; setTimeout(()=>b.classList.remove('wrong'),450);
      }
    });
  }
  if(ui.flashOn){
    const all=(ui.category==='all'?CATEGORIES.flatMap(c=>WORDS[c.id]):WORDS[ui.category]);
    const next=()=>{ ui.flashIdx=(ui.flashIdx+1)%all.length; rerender(); };
    clearInterval(flashTimer);
    startFlash();
    function startFlash(){ flashTimer=setTimeout(next,3000); }
    $('#flashPrev').onclick=()=>{ ui.flashIdx=(ui.flashIdx-1+all.length)%all.length; clearTimeout(flashTimer); rerender(); };
    $('#flashNext').onclick=()=>{ ui.flashIdx=(ui.flashIdx+1)%all.length; clearTimeout(flashTimer); rerender(); };
    $('#flashPause').onclick=()=>{ clearTimeout(flashTimer); ui.flashOn=false; rerender(); };
    speak(all[ui.flashIdx%all.length][0]);
    $('#flashStage').onclick=e=>{ if(e.target.closest('.speak-btn'))return; speak(all[ui.flashIdx%all.length][0],{userClick:true}); };
  }
}

/* ============================================================
   日常短句
   ============================================================ */
function phrases(){
  const list=PHRASES[ui.scene];
  return `<div class="section">
    <div class="chips">${SCENES.map(s=>`<button class="chip ${ui.scene===s.id?'on':''}" data-scene="${s.id}">${s.ico} ${s.name}</button>`).join('')}</div>
    <div class="card">${title(SCENES.find(s=>s.id===ui.scene).ico,`${SCENES.find(s=>s.id===ui.scene).name}场景`,`${list.length} 句`)}
      <div class="row" style="margin-bottom:14px">
        <button class="btn btn-primary btn-lg" id="scenePlay">🔊 读下一句</button>
        <button class="btn" id="sceneStop">⏹ 停止</button>
        <span class="muted" id="sceneTip">第 1/${list.length} 句 · 点一次读一句，再点读下一句 · 已学 ${S.learned.phrases.length} 句</span></div>
      <div class="grid" style="gap:10px">${list.map(([en,zh,e],i)=>`
        <div class="phrase-row ${S.learned.phrases.includes(en)?'read':''} ${i===ui.phraseIdx?'current':''}" data-phrase="${esc(en)}">
          <span class="p-emoji">${e}</span><div class="p-text"><div class="p-en">${esc(en)}</div><div class="p-zh">${esc(zh)}</div></div>
          ${spk(en)}</div>`).join('')}</div>
    </div></div>`;
}
function mountPhrases(){
  $$('[data-scene]').forEach(b=>b.onclick=()=>{ seqFlag++; ui.scene=b.dataset.scene; ui.phraseIdx=0; rerender(); });
  $$('[data-phrase]').forEach((r,i)=>r.onclick=e=>{
    if(e.target.closest('.speak-btn'))return;
    markPhrase(r.dataset.phrase); r.classList.add('read');
    if(i!==ui.phraseIdx){ ui.phraseIdx=i; $$('[data-phrase]').forEach((x,j)=>x.classList.toggle('current',j===i)); updateTip(); }
  });
  const list=PHRASES[ui.scene];
  function updateTip(){
    const t=$('#sceneTip');
    if(t) t.textContent=`第 ${ui.phraseIdx%list.length+1}/${list.length} 句 · 点一次读一句，再点读下一句 · 已学 ${S.learned.phrases.length} 句`;
  }
  $('#scenePlay').onclick=()=>{
    const i=ui.phraseIdx%list.length, en=list[i][0];
    speak(en,{rate:.68,pitch:1.1,userClick:true});
    markPhrase(en);
    $$('[data-phrase]')[i]?.classList.add('read');
    ui.phraseIdx=(i+1)%list.length;
    $$('[data-phrase]').forEach((x,j)=>x.classList.toggle('current',j===ui.phraseIdx));
    updateTip();
  };
  $('#sceneStop').onclick=()=>{ seqFlag++; stopSpeak(); };
}

/* ============================================================
   自我介绍 + 情景对话
   ============================================================ */
function introPage(){
  const v=S.intro;
  const tabs=[['me','🙋','自我介绍'],['role','🤝','情景对话']];
  let body='';
  if(ui.introTab==='me'){
    const parts=INTRO_PARTS.map(p=>{
      const text=p.text(v);
      return `<div class="intro-block" data-intro-part="${p.id}">
        <h3>${p.ico} ${esc(p.label)} ${spk(text)}</h3>
        <div class="p-en intro-en" style="font-size:clamp(19px,2.2vw,26px)">${esc(text)}</div>
        <div class="p-zh">${esc(p.zh)}</div>
        <div class="row" style="margin-top:10px">${recordBtn(`intro_${p.id}`,'🎤 跟我读')}</div>
      </div>`;
    }).join('');
    const full=INTRO_PARTS.map(p=>p.text(v)).join(' ');
    body=`<div class="grid grid-2">
      <div class="card">${title('✏️','填上我的信息')}
        <div class="grid" style="gap:12px">
          <label>我的名字 <input class="field" id="inName" value="${esc(v.name||'')}" placeholder="XinXin"></label>
          <label>我的年龄 <input class="field" id="inAge" value="${esc(v.age||'')}" placeholder="three"></label>
          <label>喜欢的食物 <input class="field" id="inFood" value="${esc(v.food||'')}" placeholder="apples"></label>
          <label>喜欢的玩具 <input class="field" id="inToy" value="${esc(v.toy||'')}" placeholder="teddy bear"></label>
        </div>
        <p class="muted" style="margin-top:12px">小提示：可以填英文单词，也可以填拼音哦～</p>
      </div>
      <div class="card">${title('🎤','我的介绍','跟着读一读')}
        <div class="grid" style="gap:10px">${parts}</div>
      </div></div>
      <div class="card center">${title('🌟','完整自我介绍')}
        <p class="muted">"${esc(full)}"</p>
        <div class="row" style="justify-content:center">
          <button class="btn btn-primary btn-lg" id="introPlayAll">▶️ 听完整介绍</button>
          ${recordBtn('intro','🎤 录下我的介绍')}
          <button class="btn btn-mint btn-lg" id="introPlayRec">🎧 听我的录音</button>
        </div>
      </div>`;
  }else{
    const rp=ROLEPLAY.find(r=>r.id===ui.roleId)||ROLEPLAY[0];
    body=`<div class="card">
      <div class="chips">${ROLEPLAY.map(r=>`<button class="chip ${r.id===ui.roleId?'on':''}" data-role="${r.id}">${r.ico} ${r.title}</button>`).join('')}</div>
      ${title(rp.ico,rp.title,'点喇叭听一听，再自己演一演')}
      <div class="grid" style="gap:10px">${rp.lines.map(([who,en,zh,e],i)=>`
        <div class="phrase-row ${who==='B'?'read':''} ${i===ui.roleIdx?'current':''}" data-role-line="${i}">
          <span class="p-emoji">${e}</span><div class="p-text"><div class="p-en"><b style="color:${who==='A'?'#74b9ff':'#fab1a0'}">${who}:</b> ${esc(en)}</div><div class="p-zh">${esc(zh)}</div></div>
          ${spk(en)}${recordBtn(`role_${rp.id}_${i}`,'🎤')}
        </div>`).join('')}</div>
      <div class="row" style="margin-top:14px"><button class="btn btn-primary btn-lg" id="rolePlayAll">🔊 读下一句</button>
        <span class="muted" id="roleTip">第 ${ui.roleIdx%rp.lines.length+1}/${rp.lines.length} 句 · 点一次读一句 · 你演 B 小朋友</span></div>
    </div>`;
  }
  return `<div class="section"><div class="chips">${tabs.map(([id,i,n])=>`<button class="chip ${ui.introTab===id?'on':''}" data-intro-tab="${id}">${i} ${n}</button>`).join('')}</div>${body}</div>`;
}
function mountIntro(){
  $$('[data-intro-tab]').forEach(b=>b.onclick=()=>{ ui.introTab=b.dataset.introTab; rerender(); });
  $$('[data-role]').forEach(b=>b.onclick=()=>{ ui.roleId=b.dataset.role; ui.roleIdx=0; rerender(); });
  bindRecords($('#page'));
  if(ui.introTab==='me'){
    const refresh=()=>{
      INTRO_PARTS.forEach(p=>{
        const box=$(`[data-intro-part="${p.id}"]`); if(!box)return;
        const text=p.text(S.intro);
        $('.intro-en',box).textContent=text;
        $('.speak-btn',box).dataset.speak=text;
      });
    };
    [['#inName','name'],['#inAge','age'],['#inFood','food'],['#inToy','toy']].forEach(([sel,key])=>{
      $(sel).oninput=e=>{ S.intro[key]=e.target.value; save(); refresh(); };
    });
    const full=()=>INTRO_PARTS.map(p=>p.text(S.intro)).join(' ');
    $('#introPlayAll').onclick=async()=>{
      const flag=++seqFlag;
      for(const p of INTRO_PARTS){ if(flag!==seqFlag)return; await new Promise(r=>speak(p.text(S.intro),{rate:.68,onend:r})); await wait(450); }
    };
    $('#introPlayRec').onclick=()=>withAudio('intro');
  }else{
    const rp=ROLEPLAY.find(r=>r.id===ui.roleId)||ROLEPLAY[0];
    $('#rolePlayAll').onclick=()=>{
      const i=ui.roleIdx%rp.lines.length;
      speak(rp.lines[i][1],{rate:.68,pitch:1.1,userClick:true});
      ui.roleIdx=(i+1)%rp.lines.length;
      $$('[data-role-line]').forEach((x,j)=>x.classList.toggle('current',j===ui.roleIdx));
      const t=$('#roleTip');
      if(t) t.textContent=`第 ${ui.roleIdx+1}/${rp.lines.length} 句 · 点一次读一句 · 你演 B 小朋友`;
    };
  }
}
if(!window.__pronListener){
  window.__pronListener=true;
  document.addEventListener('pronchange',()=>{
    const el=$('#pronDesc');
    if(el){ const s=PRON_SOURCES.find(x=>x.id===(S.settings.pronSource||'cambridge'))||PRON_SOURCES[0]; el.textContent=s.name; }
  });
}
if(!window.__recordListener){
  window.__recordListener=true;
  document.addEventListener('recorddone',e=>{
    if(e.detail.key.startsWith('intro_')||e.detail.key.startsWith('role_')) toast('录好啦！点按钮可以听一听自己的声音 🎤');
    if(e.detail.key==='intro'){ S.intro.recorded=true; save(); checkBadges(); toast('哇！你的自我介绍录好啦，获得新徽章！'); }
  });
}

/* ============================================================
   英语绘本
   ============================================================ */
function booksPage(){
  if(ui.book){
    const b=BOOKS.find(x=>x.id===ui.book)||BOOKS[0];
    const i=Math.min(ui.bookIdx,b.sentences.length-1);
    const [en,zh,e]=b.sentences[i];
    const read=S.bookProgress[b.id]||[];
    return `<div class="book-reader"><div class="row" style="margin-bottom:12px">
        <button class="btn" data-book-back>📚 返回书架</button><span class="score-pill">${b.ico} ${esc(b.title)}</span>
        <span class="muted">第 ${i+1}/${b.sentences.length} 句 · 已读 ${read.length}/${b.sentences.length}</span></div>
      <div class="book-page"><div class="bp-scene">${e}</div><div class="bp-en">${esc(en)}</div><div class="bp-zh">${esc(zh)}</div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="speak-btn" data-speak="${esc(en)}" data-rate="0.6" aria-label="朗读">🔊</button><button class="btn btn-primary" id="bookAgain">🔊 再听一次</button></div>
      </div>
      <div class="sentence-list">${b.sentences.map((s,j)=>`<button class="sent-chip ${j===i?'on':''} ${read.includes(j)?'done':''}" data-sent="${j}">${j+1}. ${esc(s[0])}</button>`).join('')}</div>
      <div class="row" style="justify-content:center;margin:18px 0">
        <button class="btn" id="bookPrev">⬅️ 上一句</button>
        <button class="btn btn-primary" id="bookNext">下一句 ➡️</button>
        ${recordBtn(`book_${b.id}_${i}`,'🎤 我来跟读')}
        <button class="btn btn-mint" id="bookListen">🎧 听我的跟读</button>
        <button class="btn btn-yellow" id="bookDownload">⬇️ 下载绘本</button>
      </div>
      <p class="center muted">点每一句都可以朗读；全部句子读完，这本书就会标记为"已学"哦！</p>
    </div>`;
  }
  return `<div class="section">
    <div class="card">${title('📚','绘本小书架',`${S.learned.books.length}/${BOOKS.length} 本已读完`)}
      <div class="grid grid-auto">${BOOKS.map(b=>{
        const read=(S.bookProgress[b.id]||[]).length;
        return `<div class="book-card" data-book="${b.id}" style="background:linear-gradient(150deg,${b.color}55,#ffffffcc)">
          <span class="b-emoji">${b.ico}</span><span class="b-title">${esc(b.title)}</span>
          <span class="b-sub">${esc(b.zh)} · ${b.sentences.length} 句</span>
          <span class="b-prog"><i style="width:${pct(read,b.sentences.length)}%"></i></span>
          ${S.learned.books.includes(b.id)?'<span style="font-size:13px">✅ 已读完</span>':''}
        </div>`;
      }).join('')}</div></div></div>`;
}
function mountBooks(){
  bindRecords($('#page'));
  const b=BOOKS.find(x=>x.id===ui.book)||BOOKS[0];
  function openSentence(id=ui.book){
    const book=BOOKS.find(x=>x.id===id)||BOOKS[0];
    const [en]=(book.sentences[ui.bookIdx]||book.sentences[0]);
    markBookSentence(book.id,ui.bookIdx); speak(en,{rate:.6,userClick:true});
  }
  if(!ui.book){
    $$('[data-book]').forEach(c=>c.onclick=()=>{ ui.book=c.dataset.book; ui.bookIdx=0; rerender(); openSentence(c.dataset.book); });
    return;
  }
  $('[data-book-back]').onclick=()=>{ ui.book=null; rerender(); };
  $('#bookAgain').onclick=()=>speak(b.sentences[ui.bookIdx][0],{rate:.6,userClick:true});
  $$('[data-sent]').forEach(c=>c.onclick=()=>{ ui.bookIdx=Number(c.dataset.sent); rerender(); openSentence(); });
  $('#bookPrev').onclick=()=>{ ui.bookIdx=(ui.bookIdx-1+b.sentences.length)%b.sentences.length; rerender(); openSentence(); };
  $('#bookNext').onclick=()=>{ ui.bookIdx=(ui.bookIdx+1)%b.sentences.length; rerender(); openSentence(); };
  $('#bookListen').onclick=()=>withAudio(`book_${b.id}_${ui.bookIdx}`);
  $('#bookDownload').onclick=async()=>{ toast('正在制作离线绘本…'); await downloadBook(b); };
}
async function downloadBook(b){
  const esc2=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // 把每句话的音频读成 base64 内嵌，下载后脱离网络也能点读
  const norm=s=>String(s).trim().toLowerCase().replace(/\s+/g,' ');
  const src=PRON_SOURCES.find(s=>s.id===(S.settings.pronSource||'cambridge'))||PRON_SOURCES[0];
  const uk=(src.voice&&src.voice.lang||'').toLowerCase().startsWith('en-gb');
  const dataUrls={};
  await Promise.all(b.sentences.map(async([en])=>{
    const k=norm(en), f=SENTENCE_FILES[k];
    if(!f) return;
    try{
      const res=await fetch(uk?(f.uk||f.us):(f.us||f.uk));
      if(!res.ok) return;
      const buf=await res.arrayBuffer();
      let bin=''; const bytes=new Uint8Array(buf);
      const CH=0x8000;
      for(let i=0;i<bytes.length;i+=CH) bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+CH));
      dataUrls[k]='data:audio/mp3;base64,'+btoa(bin);
    }catch(e){}
  }));
  const audObj=JSON.stringify(dataUrls).replace(/<\//g,'<\\/');
  const html=`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc2(b.title)}</title><style>
body{font-family:"Arial Rounded MT Bold","PingFang SC",sans-serif;background:linear-gradient(135deg,#fffdf6,#dff2ff);margin:0;padding:24px;color:#2f3a4a}
.book{max-width:680px;margin:auto;background:#fff;border-radius:28px;padding:28px;box-shadow:0 14px 34px #74b9ff33}
h1{text-align:center}.page{text-align:center;padding:20px;border-radius:22px;background:#f7fbff;margin:12px 0}
.e{font-size:64px}.en{font-size:28px;color:#4a9ae8}.zh{color:#73849b}button{font-size:20px;min-height:48px;border-radius:16px;background:#74b9ff;color:#fff;border:0;padding:8px 18px;margin-top:8px}
</style></head><body><div class="book"><h1>${b.ico} ${esc2(b.title)}</h1><p style="text-align:center">${esc2(b.zh)} · 离线绘本（含音频）</p>
${b.sentences.map(([en,zh,e])=>`<div class="page"><div class="e">${e}</div><div class="en">${esc2(en)}</div><div class="zh">${esc2(zh)}</div><br><button onclick="say(this)">🔊 听一听</button></div>`).join('')}
</div><script>var AUD=${audObj};function say(btn){var en=btn.parentNode.querySelector('.en').textContent.trim().toLowerCase().replace(/\\s+/g,' ');var u=AUD[en];if(u){var a=new Audio(u);try{a.playbackRate=.72}catch(e){}a.play()}else if(window.speechSynthesis){var s=new SpeechSynthesisUtterance(en);s.lang='en-US';s.rate=.72;speechSynthesis.speak(s)}}<\/script></body></html>`;
  const blob=new Blob([html],{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url; a.download=`${b.title}-绘本.html`; a.click(); setTimeout(()=>URL.revokeObjectURL(url),2000);
  toast('绘本已下载，离线也能点读啦！');
}

/* ============================================================
   游戏乐园
   ============================================================ */
function gamesPage(){
  if(ui.gameTab==='memory'){
    const m=ui.memory;
    return `<div class="section"><div class="card center">${title('🧠','记忆翻牌','找出一样的两个图片')}
      <div class="row" style="justify-content:center"><button class="btn btn-sm" id="memBack">⬅️ 游戏菜单</button><button class="btn btn-sm" id="memNew">🔄 重新开始</button><span class="score-pill">步数 ${m?.moves||0}</span></div>
      <div class="match-area" style="grid-template-columns:1fr;max-width:720px;margin:16px auto">
        <div class="match-col" style="grid-template-columns:repeat(4,1fr)">${m.cards.map((c,i)=>
          `<button class="match-tile ${c.flipped||c.matched?'ok':''}" data-mem="${i}" style="${c.flipped||c.matched?'':'font-size:32px'}">${c.flipped||c.matched?c.e:'❓'}</button>`).join('')}</div>
      </div>
      <p class="muted" id="memTip">翻开两张卡片，找到相同的图片！</p></div></div>`;
  }
  return `<div class="section"><div class="grid grid-2">
    <div class="card center" style="cursor:pointer" data-game="letters"><div style="font-size:72px">🧩</div><h2>字母配对</h2><p class="muted">把大写和小写字母找到一起</p><button class="btn btn-primary">开始游戏 →</button></div>
    <div class="card center" style="cursor:pointer" data-game="words"><div style="font-size:72px">👂</div><h2>听音选图</h2><p class="muted">听发音，选出正确的图片</p><button class="btn btn-pink">开始游戏 →</button></div>
    <div class="card center" style="cursor:pointer" data-game="memory"><div style="font-size:72px">🧠</div><h2>记忆翻牌</h2><p class="muted">翻一翻，找到一样的图片</p><button class="btn btn-mint">开始游戏 →</button></div>
    <div class="card center" style="cursor:pointer" data-game="books"><div style="font-size:72px">📚</div><h2>绘本时间</h2><p class="muted">读一读有趣的小绘本</p><button class="btn btn-yellow">去书架 →</button></div>
  </div></div>`;
}
function newMemory(){
  const pool=[...CATEGORIES.flatMap(c=>WORDS[c.id])].sort(()=>Math.random()-.5).slice(0,8);
  const cards=[...pool,...pool].map((w,i)=>({id:w[0],e:w[2],flipped:false,matched:false,key:i})).sort(()=>Math.random()-.5);
  ui.memory={cards,moves:0,first:null};
}
function mountGames(){
  if(ui.gameTab==='memory'){
    if(!ui.memory) newMemory();
    const flip=i=>{
      const m=ui.memory,c=m.cards[i];
      if(c.flipped||c.matched)return;
      c.flipped=true; rerender();
      if(m.first===null){ m.first=i; speak(c.id,{userClick:true}); return; }
      const j=m.first; m.first=null; m.moves++;
      if(m.cards[j].id===c.id){
        m.cards[j].matched=true; c.matched=true; speak('Great!');
        if(m.cards.every(x=>x.matched)){ burst(innerWidth/2,innerHeight/2,90); speak('You win! Amazing!'); toast('🎉 全部找到啦，你真厉害！'); }
      }else{
        setTimeout(()=>{ m.cards[j].flipped=false; c.flipped=false; rerender(); },700);
      }
      rerender();
    };
    $$('[data-mem]').forEach(b=>b.onclick=()=>flip(Number(b.dataset.mem)));
    $('#memNew').onclick=()=>{ newMemory(); rerender(); };
    $('#memBack').onclick=()=>{ ui.gameTab='hub'; rerender(); };
    return;
  }
  $$('[data-game]').forEach(c=>c.onclick=()=>{
    const g=c.dataset.game;
    if(g==='letters'){ ui.letterTab='match'; location.hash='#/letters'; }
    else if(g==='words'){ ui.quiz=null; location.hash='#/words'; setTimeout(()=>$('#quizStart')?.click(),150); }
    else if(g==='memory'){ ui.gameTab='memory'; newMemory(); rerender(); }
    else location.hash='#/books';
  });
}

/* ============================================================
   启蒙打卡
   ============================================================ */
function checkinPage(){
  const t=todayKey(), rec=S.checkins[t]||{}, done=!!rec.checked, st=streak();
  const d=new Date(ui.calMonth), y=d.getFullYear(), m=d.getMonth();
  const first=new Date(y,m,1).getDay(), days=new Date(y,m+1,0).getDate();
  let cells=['日','一','二','三','四','五','六'].map(x=>`<div class="cal-head">${x}</div>`).join('');
  for(let i=0;i<first;i++) cells+='<div></div>';
  for(let i=1;i<=days;i++){
    const k=dateKey(new Date(y,m,i)), on=!!S.checkins[k]?.checked;
    cells+=`<div class="cal-cell ${on?'marked':''} ${k===t?'today':''}" title="${k}">${i}</div>`;
  }
  const week=[];
  for(let i=6;i>=0;i--){ const dd=new Date(); dd.setDate(dd.getDate()-i); const k=dateKey(dd);
    week.push([['日','一','二','三','四','五','六'][dd.getDay()],Math.floor((S.checkins[k]?.sec||0)/60)]); }
  const max=Math.max(15,...week.map(w=>w[1]));
  return `<div class="section">
    <div class="grid grid-2">
      <div class="card center">${title('✅','每日打卡',t)}
        <button class="checkin-big ${done?'done':''}" id="checkinBtn"><span class="ci-ico">${done?'🎉':'👆'}</span>
          <span>${done?'今天已打卡':'点我打卡'}</span><small style="font-size:13px">${done?'真棒，明天见！':'每天坚持一点点'}</small></button>
        <div class="row" style="justify-content:center;margin-top:18px">
          ${stat('🔥',st,'连续天数')}${stat('⏱️',todayMinutes(),'今日分钟')}${stat('📅',Object.values(S.checkins).filter(v=>v.checked).length,'累计打卡')}
        </div>
      </div>
      <div class="card">${title('🗓️','打卡日历')}
        <div class="row" style="justify-content:space-between"><button class="btn btn-sm" id="calPrev">⬅️</button><b>${y} 年 ${m+1} 月</b><button class="btn btn-sm" id="calNext">➡️</button></div>
        <div class="calendar">${cells}</div>
        <p class="muted" style="margin-top:12px">绿色表示当天已经打卡啦，坚持就是胜利！</p>
      </div></div>
    <div class="card">${title('📈','最近7天学习时长')}
      <div class="week-bars">${week.map(([lab,v])=>`<div class="wb"><span>${v}分</span><i style="height:${Math.max(4,v/max*105)}px"></i><span>${lab}</span></div>`).join('')}</div>
    </div></div>`;
}
function mountCheckin(){
  $('#checkinBtn').onclick=()=>{
    if(toggleCheckin()){ burst(innerWidth/2,innerHeight/2,80); speak('Great! You did it!'); toast('🎉 打卡成功！连续打卡 '+streak()+' 天'); rerender(); }
    else toast('今天已经打过卡啦，明天再来吧～');
  };
  $('#calPrev').onclick=()=>{ ui.calMonth=new Date(ui.calMonth.getFullYear(),ui.calMonth.getMonth()-1,1); rerender(); };
  $('#calNext').onclick=()=>{ ui.calMonth=new Date(ui.calMonth.getFullYear(),ui.calMonth.getMonth()+1,1); rerender(); };
}

/* ============================================================
   学习进度
   ============================================================ */
function progressPage(){
  const learnedWords=new Set(S.learned.words);
  const catBars=CATEGORIES.map(c=>{
    const all=WORDS[c.id],n=all.filter(w=>learnedWords.has(w[0])).length;
    return `<div><div class="row" style="justify-content:space-between"><span>${c.ico} ${c.name}</span><span class="muted">${n}/${all.length} · ${pct(n,all.length)}%</span></div>${bar(pct(n,all.length))}</div>`;
  }).join('');
  const ov=overall();
  return `<div class="section">
    <div class="card"><div class="ring-wrap">${ring(ov,'总进度')}
      <div style="flex:1"><h2 style="margin:0 0 8px">我学会啦！🎉</h2>
      <p class="muted">每学过一个字母、单词、短句或绘本，进度就会自动增加哦。</p>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">
        ${stat('🔤',`${S.learned.letters.length}/26`,'字母')}${stat('🃏',`${S.learned.words.length}/${TOTAL_WORDS}`,'单词')}
        ${stat('💬',`${S.learned.phrases.length}/60`,'短句')}${stat('📚',`${S.learned.books.length}/${BOOKS.length}`,'绘本')}</div></div></div></div>
    <div class="grid grid-2">
      <div class="card">${title('🃏','单词分类进度')}<div class="grid" style="gap:13px">${catBars}</div></div>
      <div class="card">${title('🏅','成就与坚持')}
        <div class="grid" style="gap:13px">
          <div><div class="row" style="justify-content:space-between"><span>徽章收集</span><span class="muted">${S.badges.length}/${BADGES.length}</span></div>${bar(pct(S.badges.length,BADGES.length),'pink')}</div>
          <div><div class="row" style="justify-content:space-between"><span>听音选图正确率</span><span class="muted">${S.stats.quizCorrect||0} 次答对</span></div>${bar(pct(S.stats.quizCorrect||0,50),'purple')}</div>
          <div><div class="row" style="justify-content:space-between"><span>累计学习时长</span><span class="muted">${Math.floor((S.seconds||0)/60)} 分钟</span></div>${bar(pct(Math.floor((S.seconds||0)/60),300))}</div>
        </div>
        <button class="btn btn-primary" style="margin-top:18px" data-go="badges">🏅 去看看徽章</button>
      </div>
    </div></div>`;
}

/* ============================================================
   成就徽章
   ============================================================ */
function badgesPage(){
  return `<div class="section"><div class="card">${title('🏅','成就徽章墙',`已获得 ${S.badges.length}/${BADGES.length}`)}
    <div class="badge-grid">${BADGES.map(b=>{
      const got=earned(b.id);
      return `<div class="badge-card ${got?'got':'locked'}" title="${esc(b.desc)}">
        <div class="bg-ico">${b.ico}</div><div class="bg-name">${esc(b.name)}</div>
        <div class="bg-desc">${got?'✅ 已获得':esc(b.desc)}</div></div>`;
    }).join('')}</div>
    <p class="center muted" style="margin-top:18px">每枚徽章都代表一份努力，加油集齐它们吧！</p>
  </div></div>`;
}

/* ============================================================
   我的单词本
   ============================================================ */
function allWords(){ return CATEGORIES.flatMap(c=>WORDS[c.id].map(w=>({w,c}))); }
function favoritesPage(){
  const favs=allWords().filter(x=>S.favorites.includes(x.w[0]));
  let body='';
  if(ui.favReview&&favs.length){
    const x=favs[ui.favIdx%favs.length];
    body=`<div class="flash-stage"><div class="f-emoji">${x.w[2]}</div><div class="f-en">${esc(x.w[0])}</div><div class="f-zh">${esc(x.w[1])}</div>${spk(x.w[0])}</div>
      <div class="row" style="justify-content:center;margin-top:14px">
      <button class="btn" id="favPrev">⬅️ 上一个</button><button class="btn btn-primary" id="favNext">下一个 ➡️</button>
      <button class="btn btn-pink" id="favStop">退出复习</button></div>`;
  }else{
    body=favs.length?`<div class="grid grid-auto">${favs.map(x=>wordCard(x.w)).join('')}</div>`
      :`<div class="card center"><div style="font-size:80px">⭐</div><h2>单词本还是空的</h2><p class="muted">去单词闪卡点小星星，喜欢的单词就会收藏到这里啦！</p>
        <button class="btn btn-primary" data-go="words">去选单词 →</button></div>`;
  }
  return `<div class="section"><div class="row"><span class="score-pill">⭐ 已收藏 ${favs.length} 个单词</span>
    ${favs.length?`<button class="btn btn-primary" id="favReview">🔄 开始复习</button>`:''}
    ${favs.length?'<button class="btn btn-pink" id="favClear">🧹 清空收藏</button>':''}</div>${body}</div>`;
}
function mountFavorites(){
  $$('[data-fav]').forEach(b=>b.onclick=e=>{
    e.stopPropagation(); toggleFav(b.dataset.fav);
    const card=b.closest('.word-card'); if(card) card.remove(); toast('已取消收藏');
    if(!$$('[data-fav]').length) rerender();
  });
  $('#favReview')?.addEventListener('click',()=>{ ui.favReview=true; ui.favIdx=0; rerender(); });
  $('#favStop')?.addEventListener('click',()=>{ ui.favReview=false; rerender(); });
  $('#favNext')?.addEventListener('click',()=>{ ui.favIdx++; rerender(); });
  $('#favPrev')?.addEventListener('click',()=>{ ui.favIdx=Math.max(0,ui.favIdx-1); rerender(); });
  $('#favClear')?.addEventListener('click',()=>{ askLock('清空收藏',()=>{ S.favorites=[]; save(); ui.favReview=false; rerender(); toast('收藏已清空'); }); });
}

/* ============================================================
   家长设置
   ============================================================ */
function settingsPage(){
  return `<div class="section">
    <div class="card">${title('🔒','家长设置','已通过家长验证')}
      <div class="setting-row"><div class="sr-info"><div class="sr-title">🎧 发音选择</div><div class="sr-desc" id="pronDesc">${esc((PRON_SOURCES.find(s=>s.id===(S.settings.pronSource||'cambridge'))||PRON_SOURCES[0]).name)}</div></div>
        <button class="btn btn-primary" id="pronBtn">选择发音源 →</button></div>
      <div class="setting-row"><div class="sr-info"><div class="sr-title">🌙 夜间模式</div><div class="sr-desc">柔和深色背景，保护宝宝眼睛</div></div>
        <button class="toggle ${S.settings.night?'on':''}" id="nightToggle" aria-label="夜间模式"><i></i></button></div>
      <div class="setting-row"><div class="sr-info"><div class="sr-title">⏰ 每日学习提醒</div><div class="sr-desc">到时间通过浏览器通知提醒学习</div></div>
        <input class="field" type="time" id="remindTime" value="${esc(S.settings.reminder||'')}" style="max-width:160px">
        <button class="btn btn-sm" id="notifyBtn">开启通知</button></div>
      <div class="setting-row"><div class="sr-info"><div class="sr-title">🎯 每日学习目标</div><div class="sr-desc">首页会显示今日是否完成</div></div>
        <select class="field" id="goalSel" style="max-width:140px">${[5,10,15,20,30].map(n=>`<option value="${n}" ${n===(S.settings.goal||15)?'selected':''}>${n} 分钟</option>`).join('')}</select></div>
    </div>
    <div class="card">${title('💾','数据管理')}
      <div class="setting-row"><div class="sr-info"><div class="sr-title">当前数据占用</div><div class="sr-desc" id="dataSize">正在计算…</div></div></div>
      <div class="row"><button class="btn btn-mint" id="exportBtn">⬇️ 导出备份 JSON</button>
        <button class="btn btn-primary" id="importBtn">⬆️ 导入备份</button>
        <input type="file" id="importFile" accept="application/json,.json" hidden>
        <button class="btn btn-pink" id="clearBtn">🧹 清空全部数据</button></div>
      <p class="muted" style="margin-top:14px">备份文件包含学习进度、收藏、打卡记录和宝宝录制的音频，建议定期导出保存。</p>
    </div>
    <div class="card center">${title('🌈','关于歆歆英语乐园')}
      <p class="muted">专为 3-5 岁幼儿园宝宝设计的英语启蒙工作台 · 26 字母 · ${TOTAL_WORDS} 单词 · 60 短句 · ${BOOKS.length} 绘本</p>
      <p class="muted">剑桥词典真人发音 + Web Speech 兜底 · 数据仅保存在本机，不会上传</p></div>
  </div>`;
}
function mountSettings(){
  $('#pronBtn').onclick=()=>openPronPanel();
  $('#nightToggle').onclick=()=>{
    S.settings.night=!S.settings.night; save(); applyNight();
    $('#nightToggle').classList.toggle('on',S.settings.night);
    $('#quickNight').textContent=S.settings.night?'☀️':'🌙';
  };
  $('#remindTime').onchange=e=>{ S.settings.reminder=e.target.value; S.settings.notified=''; save(); toast(S.settings.reminder?`已设置每天 ${S.settings.reminder} 提醒`:'已关闭提醒'); };
  $('#notifyBtn').onclick=async()=>{
    if(!('Notification' in window)){ toast('当前浏览器不支持通知'); return; }
    const p=await Notification.requestPermission(); toast(p==='granted'?'通知已开启🔔':'没有获得通知权限');
  };
  $('#goalSel').onchange=e=>{ S.settings.goal=Number(e.target.value); save(); toast('每日目标已更新'); };
  dataSize().then(n=>{ const el=$('#dataSize'); if(el) el.textContent=`约 ${fmtSize(n)}（含学习记录与宝宝录音）`; });
  $('#exportBtn').onclick=async()=>{ const n=await exportBackup(); toast(`备份已导出，大小 ${fmtSize(n)}`); };
  $('#importBtn').onclick=()=>$('#importFile').click();
  $('#importFile').onchange=async e=>{
    const f=e.target.files[0]; if(!f)return;
    try{ await importBackup(f); applyNight(); toast('备份导入成功！'); rerender(); }
    catch(err){ toast('导入失败：'+err.message); }
  };
  $('#clearBtn').onclick=()=>askLock('清空全部数据',async()=>{
    const keys=['intro',...BOOKS.flatMap(b=>b.sentences.map((_,i)=>`book_${b.id}_${i}`))];
    for(const k of keys){ try{ await (await import('./core.js')).delAudio(k); }catch(e){} }
    (await import('./core.js')).resetState();
    applyNight(); ui.book=null; rerender(); toast('数据已清空，可以重新开始啦');
  });
}
export function resetGames(){ ui.gameTab='hub'; ui.memory=null; }
export function applyNight(){
  document.body.classList.toggle('night',!!S.settings.night);
  $('#quickNight').textContent=S.settings.night?'☀️':'🌙';
  const s=PRON_SOURCES.find(x=>x.id===(S.settings.pronSource||'cambridge'))||PRON_SOURCES[0];
  const q=$('#quickPron'); if(q) q.textContent=s.ico;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',S.settings.night?'#1d2b4a':'#74b9ff');
}

export const PAGES = {
  classroom:{ render:classroom, mount:()=>{} },
  home:{ render:home,mount:()=>{} },
  letters:{ render:letters,mount:mountLetters },
  abc:{ render:abcTable,mount:mountAbc },
  words:{ render:words,mount:mountWords },
  phrases:{ render:phrases,mount:mountPhrases },
  intro:{ render:introPage,mount:mountIntro },
  books:{ render:booksPage,mount:mountBooks },
  games:{ render:gamesPage,mount:mountGames },
  checkin:{ render:checkinPage,mount:mountCheckin },
  progress:{ render:progressPage,mount:()=>{} },
  badges:{ render:badgesPage,mount:()=>{} },
  favorites:{ render:favoritesPage,mount:mountFavorites },
  settings:{ render:settingsPage,mount:mountSettings }
};

let rerender=()=>{};
export function setRerender(fn){ rerender=fn; }
