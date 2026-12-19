/* 10B — native game-rendered opening with optional saved gameplay stills. */
(()=>{const box=document.getElementById('show'),video=document.getElementById('lmTitleFilm'),layer=document.getElementById('lmMontage'),params=new URLSearchParams(location.search);if(['go','auto','render'].some(k=>params.has(k))){video.pause();box.remove();return;}
box.classList.add('on');let timer,ended=false,ready=false,shot=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let captures=[];try{captures=JSON.parse(localStorage.getItem('vqh-title-captures')||'[]').filter(x=>typeof x==='string'&&x.startsWith('data:image/jpeg')).slice(0,3);}catch(_){}
const saved=new Image();saved.alt='Captured gameplay';saved.className='savedFrame';layer.append(saved);
function next(){if(ended)return;box.dataset.shot=shot%5;box.dataset.started=String(performance.now());box.dataset.motion=reduced?'0':'1';const k=shot% (5+captures.length);if(k>=5&&captures[k-5]){saved.src=captures[k-5];saved.classList.add('active');}else saved.classList.remove('active');shot++;if(!reduced)timer=setTimeout(next,6500);}
function live(){if(ended||ready)return;ready=true;video.pause();box.classList.add('live10b');document.body.classList.add('opening10b');next();}
window.addEventListener('vqh-live-ready',live,{once:true});
function end(e){if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;if(e.repeat){e.preventDefault();e.stopImmediatePropagation();return;}e.preventDefault();e.stopImmediatePropagation();if(ended||!ready)return;ended=true;clearTimeout(timer);video.pause();try{sessionStorage.setItem('vqh-menu',Date.now());}catch(_){}box.classList.add('out');document.body.classList.remove('opening10b');box.style.pointerEvents='none';removeEventListener('keydown',end,true);setTimeout(()=>box.remove(),reduced?0:240);}
addEventListener('keydown',end,true);document.getElementById('lmEnter').addEventListener('click',end);window.addEventListener('vqh-live-ready',()=>{const b=document.getElementById('lmEnter');b.disabled=false;b.textContent='ENTER THE PADDOCK  →';},{once:true});const b=document.getElementById('lmEnter');b.disabled=true;b.textContent='LOADING CIRCUIT…';
})();
