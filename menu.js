// Paylaşılan mobil çekmece, klavye odağı ve yalnız panellere ait tema tercihi.
const root=document.getElementById('icerik'),menu=root.querySelector('.anamenu'),actions=document.querySelector('.workspace-actions'),dar=matchMedia('(max-width:959px)');menu.id||='sol-menu';
const button=document.createElement('button');button.id='menu-dugme';button.type='button';button.setAttribute('aria-controls',menu.id);button.hidden=root.hidden;actions.prepend(button);
const close=document.createElement('button');close.type='button';close.className='nav-close';close.textContent='×';menu.prepend(close);
const overlay=document.createElement('button');overlay.type='button';overlay.className='menu-overlay';overlay.id='menu-overlay';overlay.tabIndex=-1;overlay.hidden=true;document.body.append(overlay);
let ouvert=false,lastFocus=null;
const en=()=>document.documentElement.lang==='en';
function labels(){button.setAttribute('aria-label',en()?(ouvert?'Close navigation':'Open navigation'):(ouvert?'Menüyü kapat':'Menüyü aç'));button.title=button.getAttribute('aria-label');button.textContent=ouvert?'×':'☰';close.setAttribute('aria-label',en()?'Close navigation':'Menüyü kapat');overlay.setAttribute('aria-label',close.getAttribute('aria-label'));temaLabel();}
const tercih=()=>{try{return localStorage.getItem('menu')!=='kapali';}catch{return true;}};
function ayarla(on,focus=false){
  ouvert=on;document.body.classList.toggle('menu-kapali',!on);button.setAttribute('aria-expanded',String(on));overlay.hidden=!(dar.matches&&on&&!root.hidden);document.body.classList.toggle('menu-ouvert',dar.matches&&on&&!root.hidden);
  const modal=dar.matches&&on&&!root.hidden;document.querySelectorAll('.workspace-header,.admin-screen,[data-ekran],.footer-note').forEach(n=>n.inert=modal);
  if(modal){menu.setAttribute('role','dialog');menu.setAttribute('aria-modal','true');}else{menu.removeAttribute('role');menu.removeAttribute('aria-modal');}
  labels();if(focus){if(modal){lastFocus=document.activeElement;close.focus();}else if(lastFocus){button.focus();lastFocus=null;}}
}
button.onclick=()=>{const on=!ouvert;ayarla(on,true);if(!dar.matches)try{localStorage.setItem('menu',on?'acik':'kapali');}catch{}};
close.onclick=overlay.onclick=()=>ayarla(false,true);
menu.addEventListener('click',e=>{if(dar.matches&&e.target.closest('a,button:not(.nav-close)'))ayarla(false,true);});
document.addEventListener('keydown',e=>{
  if(!dar.matches||!ouvert||root.hidden)return;
  if(e.key==='Escape'){e.preventDefault();ayarla(false,true);return;}
  if(e.key==='Tab'){const nodes=[...menu.querySelectorAll('a[href],button:not(:disabled)')].filter(n=>n.getClientRects().length),first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
});
dar.addEventListener('change',()=>ayarla(!dar.matches&&tercih()));
new MutationObserver(()=>{button.hidden=root.hidden;if(root.hidden)ayarla(false);else ayarla(!dar.matches&&tercih());}).observe(root,{attributes:true,attributeFilter:['hidden']});
const theme=document.getElementById('panel-theme');
function temaLabel(){const dark=document.documentElement.dataset.panelTheme==='dark';theme.setAttribute('role','switch');theme.setAttribute('aria-checked',String(dark));theme.setAttribute('aria-label',en()?(dark?'Use light theme':'Use dark theme'):(dark?'Açık temaya geç':'Koyu temaya geç'));theme.title=theme.getAttribute('aria-label');theme.textContent=dark?'☀':'☾';}
let current=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';try{current=localStorage.getItem('at-panel-theme')||current;}catch{}document.documentElement.dataset.panelTheme=current==='dark'?'dark':'light';
theme.onclick=()=>{const next=document.documentElement.dataset.panelTheme==='dark'?'light':'dark';document.documentElement.dataset.panelTheme=next;try{localStorage.setItem('at-panel-theme',next);}catch{}temaLabel();};
document.addEventListener('panel:language',labels);ayarla(!dar.matches&&tercih());
