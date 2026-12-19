/* ============================================================
   歆歆英语乐园 · 应用入口 / 路由 / 全局交互
   ============================================================ */
import { NAV } from './data.js';
import { S, save, burst, toast, askLock, initReminder, startTimer, speak, openPronPanel, warmAudio, audioUrlsFor } from './core.js';
import { PRON_SOURCES } from './pronunciation.js';
import { PAGES, setRerender, cleanup, applyNight, resetGames } from './pages.js';

/* 告诉首页看门狗：脚本已成功启动，不要再显示“加载中/加载失败”占位 */
window.__xinxinBooted=true;

const pageEl=document.getElementById('page');
const railEl=document.getElementById('railItems');
let current='home', stack=[], locked=false;

/* 左侧 48px 窄边栏 */
railEl.innerHTML=NAV.map(n=>`
  <button class="rail-item" data-nav="${n.id}" title="${n.title}" aria-label="${n.title}">
    <span class="ri-ico">${n.ico}</span><span class="ri-txt">${n.label}</span>
  </button>`).join('');

function setActive(id){
  document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===id));
  const n=NAV.find(x=>x.id===id)||NAV[0];
  document.getElementById('pageTitle').textContent=n.title;
  document.getElementById('pageEmoji').textContent=n.ico;
}
function render(id){
  const p=PAGES[id]||PAGES.home;
  /* 互动课堂整页内嵌 iframe：去掉内容区内边距，让课堂占满可视区域 */
  document.body.classList.toggle('classroom-mode', id==='classroom');
  // 同步渲染，页面内容立即出现；音频在空闲时后台预热，不阻塞首屏
  let html;
  try{
    cleanup();
    html=p.render();
  }catch(err){
    console.error('页面渲染出错:',id,err);
    pageEl.innerHTML=`<div class="card" style="text-align:center;padding:40px 20px"><div style="font-size:60px">🌈</div><h2>这一页开小差啦</h2><p class="muted">点旁边的菜单再试一次吧～</p><button class="btn btn-primary" onclick="location.hash='#/home'">回到首页</button></div>`;
    setActive(id);
    return;
  }
  pageEl.innerHTML=html;
  pageEl.classList.remove('swap-out');
  pageEl.classList.add('swap-in');
  setTimeout(()=>pageEl.classList.remove('swap-in'),160);
  const wrap=document.getElementById('pageWrap'); if(wrap) wrap.scrollTop=0;
  setActive(id);
  try{ p.mount(); }
  catch(err){ console.error('页面交互出错:',id,err); toast('页面出了点小问题，可以再点一次'); }
  // 首屏渲染完成后，空闲时后台逐条预热本页音频（限速、切后台暂停）
  setTimeout(()=>{
    try{
      const texts=[...pageEl.querySelectorAll('[data-speak]')].map(e=>e.dataset.speak);
      warmAudio(audioUrlsFor(texts));
    }catch(e){}
  },400);
}
function go(id,remember=true){
  if(!PAGES[id]) id='home';
  if(id==='settings'&&!locked){
    askLock('进入家长设置',()=>{ locked=true; go(id,remember); });
    return;
  }
  if(id===current) return;
  if(remember && current) stack.push(current);
  if(current==='settings'&&id!=='settings') locked=false;
  if(id==='games') resetGames();
  current=id;
  const target=`#/${id}`;
  if(location.hash===target) render(id);
  else location.hash=target;
}
function fromHash(){
  const id=(location.hash||'').replace(/^#\/?/,'');
  if(!PAGES[id]){ location.replace('#/home'); return; }
  if(id==='settings'&&!locked){ askLock('进入家长设置',()=>{ locked=true; current=id; render(id); }); return; }
  if(current==='settings'&&id!=='settings') locked=false;
  if(id==='games') resetGames();
  current=id; render(id);
}

/* 导航事件 */
railEl.addEventListener('click',e=>{ const b=e.target.closest('[data-nav]'); if(b) go(b.dataset.nav); });
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]'); if(g) go(g.dataset.go);
});
document.getElementById('backBtn').onclick=()=>{
  if(stack.length){ const prev=stack.pop(); go(prev,false); }
  else go('home');
};
window.addEventListener('hashchange',fromHash);

/* 顶部快捷按钮 */
document.getElementById('quickPron').onclick=()=>openPronPanel();
window.addEventListener('pronchange',()=>{
  const s=PRON_SOURCES.find(x=>x.id===S.settings.pronSource)||PRON_SOURCES[0];
  document.getElementById('quickPron').textContent=s.ico;
});
document.getElementById('quickNight').onclick=()=>{
  S.settings.night=!S.settings.night; save(); applyNight();
  toast(S.settings.night?'夜间模式已开启 🌙':'已回到明亮模式 ☀️');
};

/* 底部彩蛋：撒花 + 星星 */
document.getElementById('easterEgg').onclick=e=>{
  const r=e.currentTarget.getBoundingClientRect();
  burst(r.left+r.width/2,r.top+r.height/2,100);
  setTimeout(()=>burst(innerWidth/2,innerHeight*.35,70),180);
  toast('🎉 哇！送你一场星星雨～');
  speak('Surprise! You are amazing!');
};

/* 无过渡重绘（页面内部状态切换） */
setRerender(()=>{ try{ const p=PAGES[current]; pageEl.innerHTML=p.render(); p.mount(); }catch(err){ console.error(err); } });

/* 初始化 */
applyNight();
window.addEventListener('hashchange',()=>{ if(location.hash==='#/settings'&&!locked){ /* 由 fromHash 处理 */ } });
if(location.hash) fromHash(); else { current='home'; render('home'); location.replace('#/home'); }
startTimer();
initReminder();
window.addEventListener('beforeunload',save);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) save(); });
