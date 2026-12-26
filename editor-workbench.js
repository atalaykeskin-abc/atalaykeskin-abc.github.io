// Native, local-draft workbench. Source DOM is detached; no network writes or schema migration.
const make=(tag,props={},...children)=>{const e=document.createElement(tag);for(const [k,v]of Object.entries(props))if(k.includes('-'))e.setAttribute(k,v);else e[k]=v;e.append(...children);return e;};
const CATEGORIES={ndt:'NDT',ai:'Yapay zekâ',automation:'Robotik / otomasyon'};
const SKIP='script,style,noscript,svg,canvas,.project-status,[role="status"]';
const titleOf=e=>e.querySelector('h1,h2,h3,h4')?.textContent.trim()||e.querySelector('strong,b')?.textContent.trim()||e.textContent.trim().slice(0,65)||'Yeni öğe';
const normal=s=>s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
export function sectionWorkbench({source,value,id,label,lang,valid,onChange,onReset,onDelete,field,imageTools,resolveImage,addNode,state={}}){
 const model=source.cloneNode(false);model.innerHTML=value??source.innerHTML;
 const initial=model.innerHTML;let active=null,renderVersion=0;
 state.baseHTML??=initial;state.history||=[initial];state.index??=0;
 if(state.history[state.index]!==initial){state.history=[initial];state.index=0;}
 state.mode||='items';state.detail||='content';state.query||='';state.category||='';
 const root=make('div',{className:'section-workbench'}),head=make('div',{className:'workbench-heading'}),modes=make('div',{className:'workbench-modes'}),body=make('div',{className:'workbench-body'});
 const originalField=field;field=(name,value,change,type)=>{const revision=renderVersion;return originalField(name,value,x=>{if(valid()&&revision===renderVersion)change(x);},type);};
 const mobile=matchMedia('(max-width:720px)');let catalogDetails=null;
 const resize=()=>{if(catalogDetails)catalogDetails.open=!mobile.matches;};mobile.addEventListener('change',resize);root.dispose=()=>{renderVersion++;mobile.removeEventListener('change',resize);};
 const undo=button('Geri al',()=>restore(-1)),redo=button('Yinele',()=>restore(1));undo.dataset.history='undo';redo.dataset.history='redo';undo.setAttribute('aria-label','Bu bölümde geri al');redo.setAttribute('aria-label','Bu bölümde yinele');undo.title='Geri al';redo.title='Yinele';
 const heading=make('div',{},make('span',{className:'eyebrow',textContent:(lang==='en'?'EN':'TR')+' / İÇERİK'}),make('h3',{textContent:label}),make('p',{className:'workbench-help',textContent:'Bir öğe seçin; yalnız o öğenin alanlarıyla çalışın. Değişiklikler yayınlanana kadar taslaktır.'}));
 const additions=make('details',{className:'editor-add'}),addMenu=make('div',{className:'editor-add-menu'});additions.append(make('summary',{textContent:'＋ Eleman ekle'}),addMenu);
 for(const type of ['Başlık','Paragraf','Kart','Proje','Kariyer adımı','Rozet','Buton','Resim'])addMenu.append(button(type,()=>{additions.open=false;const previous=items().length;addNode(model,type);persist();const list=items();state.selected=Math.max(0,list.length-1);state.query='';state.category='';state.mode=list.length>previous?'items':'section';draw();if(state.mode==='section'){const groups=[...body.querySelectorAll(':scope>.editor-section-group')];groups.forEach((g,i)=>g.open=i===groups.length-1);}}));
 head.append(heading,make('div',{className:'workbench-tools'},undo,redo,additions));root.append(head,modes,body);
 const reset=make('details',{className:'editor-maintenance'},make('summary',{textContent:'Bölüm işlemleri'}),make('p',{textContent:'Bu işlemler yalnız seçili dilin bu bölümünü etkiler. Yayın için ayrıca yayınla düğmesini kullanın.'}),button(onDelete?'Bu menüyü ve içeriğini sil':'Bu bölümü varsayılana döndür',()=>onDelete?onDelete():onReset(),'btn-danger'));root.append(reset);
 function button(text,fn,cls='btn-secondary'){
  return make('button',{type:'button',className:'btn '+cls,textContent:text,onclick:e=>{if(valid()&&root.contains(e.currentTarget))fn(e);}});
 }
 function items(){const all=[...model.querySelectorAll('.project,.step,.tile,.grid>article')];return all.filter(e=>!all.some(p=>p!==e&&p.contains(e)));}
 function persist(record=true){
  if(!valid())return;if(id==='projeler'){const status=model.querySelector('.project-status');if(status)status.textContent=status.textContent.replace(/\d+/,String(items().length));}const html=model.innerHTML;
  if(record&&state.history[state.index]!==html){state.history.splice(state.index+1);state.history.push(html);state.index++;
   while(state.history.length>30||state.history.length>1&&state.history.reduce((n,s)=>n+s.length,0)>4000000){state.history.shift();state.index--;}}
  onChange(html,html===state.baseHTML);undo.disabled=state.index===0;redo.disabled=state.index>=state.history.length-1;
 }
 function restore(delta){if(!valid())return;const next=state.index+delta;if(next<0||next>=state.history.length)return;state.index=next;model.innerHTML=state.history[next];persist(false);draw();}
 function modeButton(text,key){const b=button(text,()=>{state.mode=key;draw();},'btn-quiet');b.dataset.editorMode=key;b.setAttribute('aria-pressed',String(state.mode===key));return b;}
 function draw(){
  renderVersion++;const list=items();
  if(!list.length&&id!=='projeler')state.mode='section';
  modes.replaceChildren(...(list.length||id==='projeler'?[modeButton((id==='projeler'?'Çalışmalar':'Öğeler')+' · '+list.length,'items')]:[]),modeButton('Bölüm metinleri','section'));
  body.replaceChildren();undo.disabled=state.index===0;redo.disabled=state.index>=state.history.length-1;
  if(state.mode==='items'&&list.length)drawCollection(list);else if(state.mode==='items')body.append(make('div',{className:'empty-state'},make('h4',{textContent:'Henüz çalışma yok'}),make('p',{textContent:'İlk çalışmanızı ekleyin veya Geri al ile son silme işlemini kurtarın.'}),button('＋ İlk çalışmayı ekle',()=>{addNode(model,'Proje');persist();state.selected=0;draw();})));else drawSection(list);
 }
 function drawCollection(list){
  const shell=make('div',{className:'editor-collection'}),catalog=make('aside',{className:'editor-catalog','aria-label':'Öğe listesi'}),inspector=make('div',{className:'editor-inspector'}),rows=make('div',{className:'editor-item-list'}),count=make('p',{className:'editor-result-count',role:'status'});
  const search=make('input',{type:'search',placeholder:'Başlık veya içerikte ara…',value:state.query});search.setAttribute('aria-label','Öğelerde ara');search.dataset.editorUi='true';search.dataset.itemSearch='true';
  const category=make('select');category.setAttribute('aria-label','Kategoriye göre filtrele');category.dataset.editorUi='true';category.dataset.itemFilter='true';
  category.append(make('option',{value:'',textContent:'Tüm kategoriler'}));for(const v of new Set(list.map(e=>e.dataset.category).filter(Boolean)))category.append(make('option',{value:v,textContent:CATEGORIES[v]||v}));category.value=state.category;
  const picker=make('select',{className:'editor-mobile-picker'});picker.setAttribute('aria-label','Düzenlenecek öğeyi seçin');picker.dataset.editorUi='true';picker.onchange=()=>{state.selected=Number(picker.value);drawSelection();paintSelection();};
  const filterRows=(selectFirst=false)=>{
   state.query=search.value;state.category=category.value;const visible=list.filter(e=>(!state.category||e.dataset.category===state.category)&&normal(e.textContent).includes(normal(state.query)));
   count.textContent=visible.length+' / '+list.length+' '+(id==='projeler'?'çalışma':'öğe');rows.replaceChildren();
   for(const e of visible){const i=list.indexOf(e),b=button('',()=>{state.selected=i;drawSelection();paintSelection();});b.className='editor-item';b.dataset.itemIndex=String(i);
    b.append(make('span',{className:'editor-item-number',textContent:String(i+1).padStart(2,'0')}),make('span',{},make('strong',{textContent:titleOf(e)}),make('small',{textContent:(CATEGORIES[e.dataset.category]||'İçerik')+(e.dataset.featured==='true'?' · Seçilmiş':'')})));rows.append(b);}
   picker.replaceChildren(...list.map((e,i)=>make('option',{value:String(i),textContent:String(i+1).padStart(2,'0')+' · '+titleOf(e)})));picker.value=String(state.selected??0);
   if(selectFirst){inspector.hidden=!visible.length;if(visible.length&&!visible.includes(list[state.selected??0])){state.selected=list.indexOf(visible[0]);drawSelection();}}
   if(!visible.length)rows.append(make('div',{className:'empty-state',textContent:'Eşleşme yok. Aramanızı kısaltın veya kategori filtresini kaldırın.'}),button('Aramayı temizle',()=>{search.value='';category.value='';filterRows();}));paintSelection();
  };
  const paintSelection=()=>{picker.value=String(state.selected??0);rows.querySelectorAll('[data-item-index]').forEach(b=>{const selected=Number(b.dataset.itemIndex)===state.selected;b.setAttribute('aria-pressed',String(selected));});};
  const drawSelection=()=>{
   renderVersion++;state.selected=Math.min(state.selected??0,list.length-1);active=list[state.selected];inspector.replaceChildren();
   const itemTitle=make('h4',{className:'editor-selected-title',textContent:titleOf(active)}),actions=make('div',{className:'editor-item-actions'});
   const up=button('↑',()=>move(-1)),down=button('↓',()=>move(1));up.setAttribute('aria-label','Öğeyi yukarı taşı');down.setAttribute('aria-label','Öğeyi aşağı taşı');up.disabled=!active.previousElementSibling;down.disabled=!active.nextElementSibling;
   actions.append(up,down,button('Kopyala',()=>{const copy=active.cloneNode(true),suffix='-copy-'+Date.now().toString(36),ids=new Map();
    for(const n of [copy,...copy.querySelectorAll('[id]')])if(n.id){ids.set(n.id,n.id+suffix);n.id+=suffix;}
    for(const n of [copy,...copy.querySelectorAll('*')])for(const attr of ['for','aria-labelledby','aria-describedby','aria-controls','href']){const old=n.getAttribute(attr);if(!old)continue;if(attr==='href'&&old.startsWith('#')&&ids.has(old.slice(1)))n.setAttribute(attr,'#'+ids.get(old.slice(1)));else if(attr!=='href')n.setAttribute(attr,old.split(' ').map(x=>ids.get(x)||x).join(' '));}
    if(copy.dataset.case)copy.dataset.case+=suffix;active.after(copy);state.selected++;persist();draw();
   }),button('Sil',()=>{if(confirm('“'+titleOf(active)+'” taslaktan silinsin mi? Geri al ile kurtarabilirsiniz; canlı yayın henüz değişmez.')){active.remove();persist();draw();}},'btn-danger'));
   inspector.append(make('div',{className:'editor-selection-heading'},make('div',{},make('span',{className:'eyebrow',textContent:'SEÇİLİ '+(id==='projeler'?'ÇALIŞMA':'ÖĞE')+' / '+String(state.selected+1).padStart(2,'0')}),itemTitle),actions));
   const tabs=make('div',{className:'editor-detail-tabs'}),form=make('div',{className:'editor-fields'}),hasMedia=!!active.querySelector('img');
   if(state.detail==='media'&&!hasMedia)state.detail='content';
   if(state.detail==='scope'&&!active.matches('.project'))state.detail='content';
   for(const [key,text]of [['content','Temel bilgiler'],...(active.matches('.project')?[['scope','Rol ve kapsam']]:[]),...(hasMedia?[['media','Görseller']]:[]),['details','Diğer metinler']]){
    const tab=button(text,()=>{state.detail=key;drawSelection();},'btn-quiet');tab.dataset.detailTab=key;tab.setAttribute('aria-pressed',String(state.detail===key));tabs.append(tab);
   }
   inspector.append(tabs,form);const revision=renderVersion,current=()=>valid()&&revision===renderVersion;
   const sync=()=>{if(!current())return;persist();itemTitle.textContent=titleOf(active);filterRows();};
   if(active.matches('.project'))projectFields(active,form,state.detail,sync,current);else{
    const used=new Set();if(state.detail==='media')mediaFields(active,form,used,sync,current);else walk(active,form,used,sync,{skipMedia:true,skipDetails:state.detail==='content',onlyDetails:state.detail==='details'});
   }
   if(!form.children.length)form.append(make('p',{className:'empty-state',textContent:'Bu öğede bu gruba ait ek alan bulunmuyor.'}));
  };
  function move(direction){const sibling=direction<0?active.previousElementSibling:active.nextElementSibling;if(!sibling)return;if(direction<0)sibling.before(active);else sibling.after(active);state.selected=list.indexOf(active)+direction;persist();draw();}
  search.oninput=()=>filterRows(true);category.onchange=()=>filterRows(true);
  catalogDetails=make('details',{className:'editor-catalog-expander',open:!mobile.matches},make('summary',{textContent:'Listede ara / filtrele'}),make('div',{className:'editor-catalog-controls'},search,...(category.options.length>1?[category]:[]),count,rows));
  catalog.append(make('div',{className:'editor-catalog-heading'},make('strong',{textContent:id==='projeler'?'Çalışma listesi':'Öğe listesi'}),make('span',{className:'badge',textContent:String(list.length)})),picker,catalogDetails);
  shell.append(catalog,inspector);body.append(shell);filterRows();drawSelection();paintSelection();
 }
 function textNodes(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(n.nodeValue.trim()&&!n.parentElement.closest(SKIP))out.push(n);return out;}
 function editText(el,parent,label,used,sync){
  if(!el)return;const nodes=textNodes(el).filter(n=>!used.has(n));nodes.forEach((n,i)=>{used.add(n);const f=field(label+(nodes.length>1?' · '+(i+1):''),n.nodeValue,v=>{n.nodeValue=v;sync();});parent.append(f);});
 }
 function projectFields(card,form,mode,sync,current){
  const used=new Set(),main=make('div',{className:'editor-field-grid'});form.append(main);
  const standard=(selector,label)=>editText(card.querySelector(selector),main,label,used,sync);
  // Mark basic fields first so advanced editing never duplicates them.
  const basic=[['.project-body>h3','Çalışma başlığı'],['.project-body>.project-label','Alan / sektör'],['.project-body>.project-intro,.project-body>p','Kısa açıklama'],['.project-art>b','Kart kısa kodu'],['.project-art>.case-kind','Çalışma türü / sıra etiketi']];
  if(mode==='content'){
   for(const pair of basic)standard(...pair);
   const select=make('select');for(const [v,t]of Object.entries(CATEGORIES))select.append(make('option',{value:v,textContent:t}));if(card.dataset.category&&!CATEGORIES[card.dataset.category])select.append(make('option',{value:card.dataset.category,textContent:card.dataset.category}));select.value=card.dataset.category||'ndt';select.dataset.categoryField='true';select.onchange=()=>{if(!current())return;card.dataset.category=select.value;sync();};main.append(make('label',{},'Kategori',select));
   const featured=make('input',{type:'checkbox',checked:card.dataset.featured==='true',onchange:()=>{if(!current())return;card.dataset.featured=String(featured.checked);sync();}});featured.dataset.featuredField='true';main.append(make('label',{className:'editor-check'},featured,'Seçilmiş saha örneklerinde göster'));
  }else if(mode==='scope'){
   for(const pair of [['Kişisel rol, yöntem ve çıktı','.case-summary'],['Kapsam ve sınırlar','.project-details']]){const el=card.querySelector(pair[1]);if(!el)continue;const group=make('fieldset',{},make('legend',{textContent:pair[0]}));walk(el,group,used,sync,{skipMedia:true,skipDT:true,skipSummary:true});main.append(group);}
   standard('.project-foot','Alt bilgi / tarih / bağlam');
  }else if(mode==='media')mediaFields(card,main,used,sync,current);
  else{
   for(const [sel]of basic){const el=card.querySelector(sel);if(el)textNodes(el).forEach(n=>used.add(n));}
   for(const n of card.querySelectorAll('.case-summary dd,.project-details dd,.project-details p,.project-foot,figure'))textNodes(n).forEach(n=>used.add(n));
   main.append(make('p',{className:'editor-tip',textContent:'Alan adları, açılır başlıklar ve diğer küçük metinler. Ana içerik İçerik, resimler Görseller sekmesindedir.'}));walk(card,main,used,sync,{skipMedia:true});
  }
 }
 function mediaFields(node,parent,used,sync,current){
  for(const [i,img]of (node.matches('img')?[node]:[...node.querySelectorAll('img')]).entries()){
   const figure=img.closest('figure'),box=make('fieldset',{className:'editor-image-card'},make('legend',{textContent:i===0?'Ana görsel':'Rapor / ek görsel '+i}));
   const thumb=make('img',{className:'editor-thumb',src:img.getAttribute('src')||'',alt:img.alt||'Görsel önizlemesi',loading:'lazy'});
   if(img.dataset.medya)resolveImage(img.dataset.medya).then(url=>{if(current())thumb.src=url;}).catch(()=>{});
   const changed=()=>{if(!current())return;sync();draw();};box.append(thumb,field('Görsel açıklaması (erişilebilirlik)',img.alt,v=>{img.alt=v;sync();}),imageTools(img,changed,current));
   if(figure?.querySelector('figcaption'))editText(figure.querySelector('figcaption'),box,'Görsel altı yazısı',used,sync);
   const sourceDetails=make('details',{className:'editor-source'},make('summary',{textContent:'Görsel adresi ve tam boy bağlantısı'}));sourceDetails.append(field('Görsel URL’si',img.getAttribute('src')?.startsWith('data:')?'':img.getAttribute('src')||'',v=>{img.setAttribute('src',v);delete img.dataset.medya;thumb.src=v;sync();}));
   const anchor=img.closest('a');if(anchor)sourceDetails.append(field('Tam boy görsel bağlantısı',anchor.getAttribute('href')||'',v=>{anchor.setAttribute('href',v);sync();}));box.append(sourceDetails);parent.append(box);
  }
 }
 function walk(el,parent,used,sync,options={}){
  if(el.matches(SKIP)||options.exclude?.has(el)||options.skipMedia&&el.matches('figure,img'))return;
  if(options.skipDetails&&el.matches('details'))return;
  if(el.tagName==='IMG')return;
  const isDetails=el.matches('details');let target=parent;
  if(isDetails&&!options.onlyDetails){target=make('fieldset',{},make('legend',{textContent:el.querySelector('summary')?.textContent.trim()||'Ek bilgiler'}));parent.append(target);}
  if(el.tagName==='A'&&!options.onlyDetails)target.append(field('Bağlantı adresi',el.getAttribute('href')||'',v=>{el.setAttribute('href',v);sync();}));
  for(const n of el.childNodes){
   if(n.nodeType===1){if(options.skipDT&&n.tagName==='DT'||options.skipSummary&&n.tagName==='SUMMARY')continue;walk(n,target,used,sync,{...options,onlyDetails:options.onlyDetails&&!isDetails});}
   else if(n.nodeType===3&&n.nodeValue.trim()&&!used.has(n)&&!options.onlyDetails){used.add(n);const label=el.tagName==='DD'?el.previousElementSibling?.textContent.trim()||'Değer':el.matches('h1,h2,h3,h4')?'Başlık':el.tagName==='DT'?'Alan adı':el.tagName==='SUMMARY'?'Açılır bölüm başlığı':el.tagName==='A'?'Bağlantı metni':el.classList.contains('eyebrow')?'Üst etiket':el.tagName==='P'?'Açıklama':el.tagName==='BUTTON'?'Filtre etiketi':'Metin';target.append(field(label,n.nodeValue,v=>{n.nodeValue=v;sync();}));}
  }
 }
 function drawSection(list){
  const used=new Set(),excluded=new Set(list),revision=renderVersion,current=()=>valid()&&revision===renderVersion,sync=()=>{if(current())persist();};
  const names={'section-head':'Bölüm başlığı ve giriş','role-priorities':'Mesleki öncelikler','case-context':'Bağlam ve bölüm bağlantıları',filters:'Filtre etiketleri','case-disclosure':'Paylaşım ve gizlilik notu','hero-grid':'Ana bölüm','hero-stats':'Özet göstergeler'};
  const container=model.querySelector(':scope>.wrap')||model;let count=0;
  for(const el of container.children){if(excluded.has(el)||el.matches(SKIP))continue;
   const title=Object.entries(names).find(([cls])=>el.classList.contains(cls))?.[1]||el.querySelector('h2,h3')?.textContent.trim()||'İçerik grubu '+(++count);
   const content=make('div',{className:'editor-section-fields'});walk(el,content,used,sync,{exclude:excluded});mediaFields(el,content,used,sync,current);if(!content.children.length)continue;
   const group=make('details',{className:'editor-section-group',open:body.children.length===0},make('summary',{},make('strong',{textContent:title})),content);body.append(group);
  }
  if(!body.children.length)body.append(make('p',{className:'empty-state',textContent:'Bu bölümde düzenlenebilir alan yok. Eleman ekle menüsünü kullanabilirsiniz.'}));
 }
 draw();return root;
}
