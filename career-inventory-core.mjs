// Aşama 1: pure read-only inventory helpers; no network, storage or DOM writes.
export const normalize = value => String(value ?? '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
const unique = (rows, key) => new Set(rows.map(row => row[key])).size === rows.length;
export function validateInventory(data) {
  if (!data || data.schemaVersion !== 1 || typeof data.release !== 'string') throw Error('Envanter sürümü geçersiz.');
  for (const key of ['sources','domains','records','findings']) if (!Array.isArray(data[key]) || !unique(data[key], 'id')) throw Error('Envanter listesi geçersiz: ' + key);
  const domains = new Set(data.domains.map(x => x.id)), sources = new Set(data.sources.map(x => x.id));
  for (const s of data.sources) {
    if (typeof s.id !== 'string' || typeof s.label !== 'string' || typeof s.url !== 'string' || !s.url.startsWith('/') || s.url.startsWith('//') || /[\\?#]/.test(s.url) || s.url.split('/').includes('..')) throw Error('Geçersiz genel kaynak.');
  }
  for (const row of [...data.records, ...data.findings]) {
    if (!row.id || typeof row.title !== 'string' || !Array.isArray(row.domains) || !row.domains.length || row.domains.some(x=>!domains.has(x)) || !Array.isArray(row.sources) || !row.sources.length || row.sources.some(x=>!sources.has(x))) throw Error('Geçersiz envanter ilişkisi: ' + row.id);
    if (!['profil','deneyim','egitim','yetkinlik','calisma'].includes(row.type) && !['sunum','esleme','kaynak'].includes(row.kind)) throw Error('Geçersiz kayıt türü.');
  }
  return data;
}
export function filterRows(rows, {query='', domain='all', type='all'}={}) {
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  return rows.filter(row => (domain === 'all' || row.domains.includes(domain)) && (type === 'all' || row.type === type || row.kind === type) && words.every(word => normalize([row.title,row.summary,row.note,row.detail,row.next,row.locations].filter(Boolean).join(' ')).includes(word)));
}
export function domainCounts(data) {
  return data.domains.map(domain => ({...domain, records:data.records.filter(x=>x.domains.includes(domain.id)).length, findings:data.findings.filter(x=>x.domains.includes(domain.id)).length}));
}
export function summarizeOverrides(raw) {
  if (raw == null || raw === '') return {state:'absent',tr:[],en:[],extras:0};
  if (typeof raw !== 'string' || raw.length > 2000000) throw Error('Panel yayın kaydı okunabilir biçimde değil.');
  const value = JSON.parse(raw);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Panel yayın kaydı nesne değil.');
  const names = v => v && typeof v==='object' && !Array.isArray(v) ? Object.keys(v).filter(k=>typeof v[k]==='string' && /^[a-z0-9_-]{1,80}$/i.test(k)) : [];
  return {state:'read',tr:names(value.html),en:names(value.diller?.en?.html),extras:(Array.isArray(value.ek)?value.ek.length:0)+(Array.isArray(value.diller?.en?.ek)?value.diller.en.ek.length:0)};
}
export function exportSnapshot(data, live) {
  // No certificate/health files, raw Firestore HTML or live PDF names are exported.
  return JSON.stringify({schemaVersion:1,stage:1,scope:'Salt okunur genel kaynak envanteri; mesleki ana kayıt veya canlı yedek değildir.',inventory:data,liveMetadata:live},null,2);
}
