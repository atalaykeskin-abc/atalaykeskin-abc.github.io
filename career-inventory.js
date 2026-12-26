// Management-only presentation of PUBLIC reviewed inventory; no database writes.
import { INVENTORY } from '/career-inventory-data.mjs?v=20261226-inventory1';
import { validateInventory, filterRows, domainCounts, summarizeOverrides, exportSnapshot } from '/career-inventory-core.mjs?v=20261226-inventory1';
import { bilgiAl } from '/yayin.js?v=panel2';
let owner=()=>false, request=0, dispose=null;
const data=validateInventory(INVENTORY);
const labels={profil:'Profil',deneyim:'Deneyim',egitim:'Eğitim',yetkinlik:'Yetkinlik',calisma:'Çalışma',sunum:'Sunum farkı',esleme:'Eşleme konusu',kaynak:'Kaynak teyidi'};
const make=(tag,props={},...kids)=>{const {dataset,...attributes}=props;const e=Object.assign(document.createElement(tag),attributes);if(dataset)Object.assign(e.dataset,dataset);e.append(...kids);return e;};
const sourceById=id=>data.sources.find(x=>x.id===id);
function links(ids){return make('div',{className:'ci-source-links'},...ids.map(id=>{const s=sourceById(id);return make('a',{href:s.url,target:'_blank',rel:'noopener noreferrer',textContent:s.label});}));}
export function careerInventoryTemizle(){request++;owner=()=>false;dispose?.();dispose=null;document.getElementById('career-inventory-root')?.replaceChildren();}
export async function careerInventoryBaslat(valid=()=>false){
  if(!valid())return;
  careerInventoryTemizle();owner=valid;
  const root=document.getElementById('career-inventory-root');if(!root)return;
  let active='records',domain='all',query='',type='all',live={state:'loading',publications:{}};
  const current=()=>owner===valid&&valid()&&root.isConnected;
  const status=make('p',{id:'ci-status',className:'ci-live-status',role:'status'});
  const sourceStatus=make('div',{className:'ci-source-status'});
  const content=make('div',{id:'ci-content'});
  const result=make('p',{id:'ci-results',className:'ci-results',role:'status'});
  const search=make('input',{id:'ci-search',type:'search',placeholder:'Kurum, çalışma veya kapsam ara…'});search.setAttribute('aria-label','Envanterde ara');
  const domainSelect=make('select',{id:'ci-domain'},make('option',{value:'all',textContent:'Bütün uzmanlık alanları'}),...data.domains.map(x=>make('option',{value:x.id,textContent:x.label})));domainSelect.setAttribute('aria-label','Uzmanlık alanı');
  const typeSelect=make('select',{id:'ci-type'});typeSelect.setAttribute('aria-label','Kayıt veya inceleme türü');
  const refresh=make('button',{id:'ci-refresh',type:'button',className:'btn btn-secondary',textContent:'Yayın durumunu oku'});
  const download=make('button',{id:'ci-export',type:'button',className:'btn btn-secondary',textContent:'Envanteri JSON indir'});
  const tabs=make('div',{className:'ci-tabs'});tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Envanter görünümü');
  const actions=make('div',{className:'ci-actions'},refresh,download);
  const cards=domainCounts(data).map(d=>make('article',{className:'ci-domain-card'},make('h3',{textContent:d.label}),make('p',{textContent:d.description}),make('strong',{textContent:d.records+' kayıt · '+d.findings+' inceleme konusu'}),make('p',{className:'ci-framework',textContent:d.framework})));
  root.append(make('div',{className:'notice ci-intro'},make('strong',{textContent:'Aşama 1 · Genel kariyer envanteri · Salt okunur'}),make('p',{textContent:data.scope}),make('p',{textContent:'Bu ekran mesleki uygunluk/sertifika geçerliliği kararı vermez; PDF, site içeriği veya Firebase kaydı değiştirmez. Veri modülü yalnız zaten genel kaynaklardan hazırlanmıştır. Özel sertifika ve sağlık verileri burada yoktur.'})),make('div',{className:'ci-domain-grid'},...cards),actions,status,sourceStatus,tabs,make('div',{className:'ci-filters'},search,domainSelect,typeSelect),result,content);
  function fillTypes(){const keys=active==='findings'?['sunum','esleme','kaynak']:['profil','deneyim','egitim','yetkinlik','calisma'];typeSelect.replaceChildren(make('option',{value:'all',textContent:'Bütün türler'}),...keys.map(k=>make('option',{value:k,textContent:labels[k]})));typeSelect.value='all';type='all';}
  function render(){
    if(!current())return;
    for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.dataset.view===active));
    const sourceView=active==='sources';search.hidden=domainSelect.hidden=typeSelect.hidden=sourceView;
    content.replaceChildren();
    if(sourceView){result.textContent=data.sources.length+' genel kaynak · İncelenen depo sürümü: '+data.release;
      for(const s of data.sources){const state=s.publication?live.publications[s.publication]:null;
        const message=state==='published'?'Panelde alternatif PDF var — içeriği bu envanterde incelenmedi.':state==='default'?'Panelde alternatif PDF kaydı yok; depo PDF’si referans.':state==='error'?'Panel PDF metadata’sı okunamadı; varsayılan kullanıldığı sonucuna varılamaz.':s.publication?'Metadata okunuyor / henüz okunmadı.':'Depodaki genel kaynak referansı; güncel canlı eşleşme testi değil.';
        content.append(make('article',{className:'ci-record'},make('h3',{},make('a',{href:s.url,target:'_blank',rel:'noopener noreferrer',textContent:s.label})),make('p',{textContent:(s.pages?s.pages+' sayfa · ':'')+message}),make('details',{},make('summary',{textContent:'Referans dosya özeti'}),make('code',{textContent:s.sha256}))));}
      return;
    }
    const rows=filterRows(active==='records'?data.records:data.findings,{query,domain,type});
    result.textContent=rows.length+' '+(active==='records'?'kayıt':'inceleme konusu')+' gösteriliyor. Alan ilişkileri editoryal envanterdir; resmî yetki eşlemesi değildir.';
    if(!rows.length){content.append(make('div',{className:'notice',textContent:'Bu filtrelere uyan kayıt yok. Aramayı veya alan/tür seçimini değiştirin.'}));return;}
    for(const row of rows){const badge=make('span',{className:'ci-badge',textContent:labels[row.type||row.kind]});
      const detail=make('details',{},make('summary',{textContent:active==='records'?'Kaynak ve eşleme notu':'Sonraki adım ve kaynaklar'}),make('p',{textContent:row.note||row.next}),...(row.locations?[make('p',{className:'muted',textContent:row.locations})]:[]),links(row.sources));
      content.append(make('article',{className:'ci-record','dataset':{record:row.id}},badge,make('h3',{textContent:row.title}),make('p',{textContent:row.summary||row.detail}),make('p',{className:'ci-domain-tags',textContent:row.domains.map(id=>data.domains.find(d=>d.id===id).label).join(' · ')}),detail));}
  }
  for(const [view,label] of [['records','Kariyer ve uzmanlık kayıtları'],['findings','Eksik / farklı sunumlar'],['sources','Kaynaklar ve yayın durumu']]){const b=make('button',{type:'button',textContent:label,dataset:{view},onclick:()=>{if(!current())return;active=view;fillTypes();render();}});tabs.append(b);}
  search.oninput=()=>{if(current()){query=search.value;render();}};
  domainSelect.onchange=()=>{if(current()){domain=domainSelect.value;render();}};
  typeSelect.onchange=()=>{if(current()){type=typeSelect.value;render();}};
  async function readLive(){
    if(!current())return;const ticket=++request;refresh.disabled=true;status.textContent='Yalnız yayın metadata’sı okunuyor; içerik yazılmıyor…';
    const ids=[...new Set(data.sources.map(x=>x.publication).filter(Boolean))];
    const results=await Promise.allSettled(['site',...ids].map(id=>bilgiAl(id)));
    if(!current()||ticket!==request)return;
    live={state:'read',publications:{}};
    const site=results[0];
    try{if(site.status!=='fulfilled')throw Error('Panel kaydı okunamadı');live.site=summarizeOverrides(site.value?.json);}
    catch{live.site={state:'error'};}
    for(let i=0;i<ids.length;i++)live.publications[ids[i]]=results[i+1].status!=='fulfilled'?'error':results[i+1].value?'published':'default';
    const failed=Object.values(live.publications).filter(x=>x==='error').length;
    status.textContent=live.site.state==='error'?'Panel içerik durumu okunamadı. Bu envanter yalnız depodaki kaynakları gösteriyor; canlı içerikle aynı olduğu varsayılmıyor.':live.site.tr.length||live.site.en.length||live.site.extras?'Panelde bölüm override’ları/ek bölümler var. Bunlar envanter metnine uygulanmadı; Aşama 2 öncesinde ayrıca karşılaştırılmalı.':'Panelde bölüm override’ı/ek bölüm saptanmadı. Bu, canlı HTML/PDF dosyalarının hash eşleşmesinin doğrulandığı anlamına gelmez.';
    sourceStatus.replaceChildren(make('p',{textContent:'Panelden yüklenmiş alternatif PDF: '+Object.values(live.publications).filter(x=>x==='published').length+' · Okunamayan PDF metadata’sı: '+failed+' · Bu ekran yalnız referans envanterdir.'}));
    refresh.disabled=false;render();
  }
  refresh.onclick=readLive;
  let urls=new Set();
  download.onclick=()=>{if(!current())return;const url=URL.createObjectURL(new Blob([exportSnapshot(data,live)],{type:'application/json'}));urls.add(url);const a=make('a',{href:url,download:'atalay-kariyer-envanteri-asama1.json'});root.append(a);a.click();a.remove();URL.revokeObjectURL(url);urls.delete(url);};
  dispose=()=>{for(const url of urls)URL.revokeObjectURL(url);urls.clear();};
  fillTypes();render();await readLive();
}
