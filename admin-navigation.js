// Management-only navigation. Delegates to existing guarded screen/sign-out handlers.
function initialize(){
 const root=document.getElementById('icerik'),nav=document.getElementById('admin-navigation');
 if(!root||!nav||nav.dataset.enhanced)return;nav.dataset.enhanced='true';
 const $=id=>document.getElementById(id),mobile=matchMedia('(max-width:959px)'),groups=[...nav.querySelectorAll('[data-nav-group]')],entries=[...nav.querySelectorAll('[data-nav-label]:not(.logout)')];
 const search=$('admin-nav-search'),clear=$('admin-nav-clear'),result=$('admin-nav-result'),empty=$('admin-nav-empty'),pin=$('admin-nav-pin'),close=$('admin-nav-close');
 const read=key=>{try{return localStorage.getItem(key);}catch{return null;}},write=(key,value)=>{try{localStorage.setItem(key,value);}catch{}};
 let compact=read('at-admin-nav-compact')==='true'||read('at-admin-nav-compact')===null&&read('menu')==='kapali',open=false,transientCompact=false;
 let preferences={};try{const p=JSON.parse(read('at-admin-nav-groups')||'{}');if(p&&typeof p==='object'&&!Array.isArray(p))for(const g of groups)if(typeof p[g.dataset.navGroup]==='boolean')preferences[g.dataset.navGroup]=p[g.dataset.navGroup];}catch{}
 const make=(tag,props={},...children)=>{const e=Object.assign(document.createElement(tag),props);e.append(...children);return e;};
 const icon=name=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS(svg.namespaceURI,'use');svg.setAttribute('aria-hidden','true');use.setAttribute('href','#an-'+name);svg.append(use);return svg;};
 const button=make('button',{id:'menu-dugme',type:'button',hidden:root.hidden});button.setAttribute('aria-controls',nav.id);button.append(icon('panel'));document.querySelector('.workspace-actions').prepend(button);
 const overlay=make('button',{id:'menu-overlay',className:'menu-overlay',type:'button',tabIndex:-1,hidden:true});overlay.setAttribute('aria-label','Menüyü kapat');document.body.append(overlay);
 const tooltip=make('div',{id:'admin-nav-tooltip',className:'admin-nav-tooltip',role:'tooltip',hidden:true});document.body.append(tooltip);let tooltipOwner=null;
 for(const e of entries)e.setAttribute('aria-label',e.dataset.navLabel);
 $('cikisBtn2').setAttribute('aria-label','Güvenli çıkış');$('admin-nav-help').setAttribute('aria-label','Klavye kısayollarını göster');$('admin-nav-help').title='Klavye kısayolları';
 search.setAttribute('aria-describedby',result.id);const apple=/Mac|iPhone|iPad/.test(navigator.platform);nav.querySelector('kbd').textContent=apple?'⌘K':'Ctrl K';
 function hideTooltip(){tooltip.hidden=true;if(tooltipOwner){const refs=(tooltipOwner.getAttribute('aria-describedby')||'').split(/\s+/).filter(x=>x&&x!==tooltip.id);if(refs.length)tooltipOwner.setAttribute('aria-describedby',refs.join(' '));else tooltipOwner.removeAttribute('aria-describedby');}tooltipOwner=null;}
 function showTooltip(target){
  hideTooltip();if(root.hidden||mobile.matches||!compact||!target||!target.dataset.navLabel)return;
  tooltip.textContent=target.dataset.navLabel;tooltip.hidden=false;const r=target.getBoundingClientRect();tooltip.style.left=(r.right+10)+'px';tooltip.style.top=Math.max(8,Math.min(innerHeight-tooltip.offsetHeight-8,r.top+(r.height-tooltip.offsetHeight)/2))+'px';tooltipOwner=target;target.setAttribute('aria-describedby',((target.getAttribute('aria-describedby')||'')+' '+tooltip.id).trim());
 }
 function restoreGroups(){
  for(const g of groups)g.open=!mobile.matches&&compact?true:preferences[g.dataset.navGroup]!==false;
  const current=nav.querySelector('[data-admin-screen][aria-current=page]')?.closest('[data-nav-group]');if(current)current.open=true;
 }
 function update(){
  const modal=mobile.matches&&open&&!root.hidden;
  document.body.classList.toggle('menu-kapali',mobile.matches&&!open);document.body.classList.toggle('menu-ouvert',modal);document.body.classList.toggle('admin-nav-compact',!mobile.matches&&compact);
  button.hidden=root.hidden;overlay.hidden=!modal;button.setAttribute('aria-expanded',String(mobile.matches?open:!compact));pin.setAttribute('aria-expanded',String(!compact));
  const label=mobile.matches?(open?'Menüyü kapat':'Menüyü aç'):(compact?'Menüyü genişlet':'Menüyü daralt');button.setAttribute('aria-label',label);button.title=label;pin.setAttribute('aria-label',compact?'Menüyü genişlet':'Menüyü daralt');pin.title=pin.getAttribute('aria-label');
  button.replaceChildren(icon(mobile.matches?(open?'close':'panel'):'panel'));
  document.querySelectorAll('.workspace-header,.admin-screen,.footer-note').forEach(n=>n.inert=modal);
  if(modal){nav.setAttribute('role','dialog');nav.setAttribute('aria-modal','true');}else{nav.removeAttribute('role');nav.removeAttribute('aria-modal');}
  hideTooltip();window.PanelAppearance?.update();
 }
 function setOpen(value,focus=false){open=value;update();if(focus&&!root.hidden){if(mobile.matches&&open)close.focus({preventScroll:true});else button.focus({preventScroll:true});}}
 function setCompact(value,persist=true){compact=value;if(persist)write('at-admin-nav-compact',String(value));restoreGroups();update();}
 function matches(){return entries.filter(e=>!e.hidden&&e.checkVisibility({visibilityProperty:true})&&!!e.getClientRects().length);}
 function filter(){
  const normalize=s=>s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
  const query=normalize(search.value.trim()),words=query.split(/\s+/).filter(Boolean);
  for(const e of entries){const haystack=normalize(e.dataset.navLabel+' '+(e.dataset.navKeywords||''));e.hidden=!words.every(w=>haystack.includes(w));}
  const total=entries.filter(e=>!e.hidden).length;for(const g of groups){g.hidden=![...g.querySelectorAll('[data-nav-label]')].some(e=>!e.hidden);if(query&&!g.hidden)g.open=true;}
  if(!query)restoreGroups();clear.hidden=!query;result.hidden=!query;empty.hidden=total!==0;nav.querySelector('kbd').hidden=!!query;result.textContent=query?total+' bölüm bulundu. Enter ilk sonucu açar.':'';hideTooltip();
 }
 function clearFilter(focus=false){search.value='';filter();if(focus&&!root.hidden)search.focus({preventScroll:true});}
 function finish(){clearFilter();hideTooltip();if(mobile.matches)setOpen(false);if(transientCompact){transientCompact=false;setCompact(true,false);}}
 button.onclick=()=>{if(root.hidden)return;if(mobile.matches)setOpen(!open,true);else{transientCompact=false;clearFilter();setCompact(!compact);button.focus({preventScroll:true});}};
 pin.onclick=()=>{if(root.hidden||mobile.matches)return;transientCompact=false;clearFilter();setCompact(!compact);pin.focus({preventScroll:true});};
 close.onclick=overlay.onclick=()=>{if(root.hidden)return;clearFilter();setOpen(false,true);};
 search.oninput=filter;clear.onclick=$('admin-nav-reset').onclick=()=>clearFilter(true);
 for(const g of groups)g.querySelector('summary').addEventListener('click',e=>{e.preventDefault();if(root.hidden||!mobile.matches&&compact)return;g.open=!g.open;if(!search.value.trim()){preferences[g.dataset.navGroup]=g.open;write('at-admin-nav-groups',JSON.stringify(preferences));}});
 nav.addEventListener('click',e=>{if(root.hidden)return;const target=e.target.closest('[data-nav-label]:not(.logout)');if(target&&!target.hidden)finish();});
 nav.addEventListener('pointerover',e=>showTooltip(e.target.closest('[data-nav-label]')));
 nav.addEventListener('pointerout',e=>{if(!e.relatedTarget||!e.target.closest('[data-nav-label]')?.contains(e.relatedTarget))hideTooltip();});
 nav.addEventListener('focusin',e=>showTooltip(e.target.closest('[data-nav-label]')));nav.addEventListener('focusout',hideTooltip);nav.querySelector('.admin-nav-scroll').addEventListener('scroll',hideTooltip);
 const helpClose=make('button',{type:'button',className:'btn btn-secondary',textContent:'Kapat'}),help=make('dialog',{id:'admin-nav-shortcuts',className:'admin-nav-shortcuts'},make('header',{},make('h2',{id:'admin-nav-shortcut-title',textContent:'Daha hızlı gezinme'}),helpClose),make('p',{textContent:'Arama yalnız menü bölümlerini filtreler; içeriklerinizi veya yetkilerinizi değiştirmez.'}));help.setAttribute('aria-labelledby','admin-nav-shortcut-title');
 const dl=make('dl');for(const [key,text]of [[apple?'⌘ K':'Ctrl + K','Menüyü aç ve aramaya geç'],['Enter','Aramadaki ilk bölümü aç'],['↓ / ↑','Arama sonuçlarında gezin'],['Esc','Aramayı temizle; boşsa mobil menüyü kapat'],['Tab / Shift+Tab','Görünür kontroller arasında ilerle']])dl.append(make('dt',{textContent:key}),make('dd',{textContent:text}));help.append(dl);document.body.append(help);
 helpClose.onclick=()=>help.close();help.addEventListener('close',()=>{if(!root.hidden)(mobile.matches?button:$('admin-nav-help')).focus({preventScroll:true});});
 $('admin-nav-help').onclick=()=>{if(root.hidden)return;hideTooltip();if(mobile.matches)setOpen(false);help.showModal();helpClose.focus();};
 function visibleControls(){return [...nav.querySelectorAll('a[href],button:not(:disabled),input,summary')].filter(n=>!n.hidden&&n.checkVisibility({visibilityProperty:true})&&n.getClientRects().length);}
 document.addEventListener('keydown',e=>{
  if(root.hidden||document.querySelector('dialog[open]'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.altKey){e.preventDefault();if(mobile.matches)setOpen(true);else if(compact){transientCompact=true;setCompact(false,false);}clearFilter();search.focus({preventScroll:true});search.select();return;}
  if(e.key==='Escape'){
   hideTooltip();if(search.value.trim()&&(nav.contains(document.activeElement)||mobile.matches&&open)){e.preventDefault();clearFilter(true);return;}
   if(mobile.matches&&open){e.preventDefault();setOpen(false,true);}else if(transientCompact){e.preventDefault();transientCompact=false;setCompact(true,false);button.focus({preventScroll:true});}return;
  }
  const isSearch=document.activeElement===search,entry=document.activeElement?.closest('[data-nav-label]:not(.logout)');
  if(isSearch&&e.key==='Enter'){e.preventDefault();matches()[0]?.click();return;}
  if((isSearch||entry&&search.value.trim())&&['ArrowDown','ArrowUp'].includes(e.key)){
   const list=matches();if(!list.length)return;e.preventDefault();const i=list.indexOf(document.activeElement),next=isSearch?(e.key==='ArrowUp'?list.length-1:0):(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;list[next].focus();return;
  }
  if(e.key==='Tab'&&mobile.matches&&open){const nodes=visibleControls(),first=nodes[0],last=nodes.at(-1);if(!nodes.length)return;if(!nav.contains(document.activeElement)){e.preventDefault();first.focus();}else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
 });
 function syncCurrent(){for(const g of groups){const active=!!g.querySelector('[aria-current=page]');g.classList.toggle('has-current',active);if(active&&!search.value.trim())g.open=true;}}
 new MutationObserver(syncCurrent).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']});
 new MutationObserver(()=>{if(root.hidden){open=false;search.value='';transientCompact=false;filter();if(help.open)help.close();}update();syncCurrent();}).observe(root,{attributes:true,attributeFilter:['hidden']});
 mobile.addEventListener('change',()=>{const hadFocus=nav.contains(document.activeElement);open=false;transientCompact=false;clearFilter();restoreGroups();update();if(hadFocus&&!root.hidden)button.focus({preventScroll:true});});
 addEventListener('resize',hideTooltip);restoreGroups();filter();update();syncCurrent();
}
initialize();
