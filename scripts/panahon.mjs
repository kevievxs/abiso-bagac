// PAGASA's PANaHON alert list uses Philippine local times and province records.
export const PANAHON_URL="https://panahon.gov.ph/api/v1/cap-alerts";
const source="https://panahon.gov.ph/";
function localTime(value) {
  if(typeof value!=="string" || !/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(value)) return NaN;
  return Date.parse(value.replace(" ","T")+"+08:00");
}
export function parsePanahon(raw,now=Date.now()) {
  if(raw?.success!==true || !Array.isArray(raw?.data?.alert_data)) throw Error("Invalid PANaHON alert list");
  const alerts=[];
  for(const a of raw.data.alert_data) {
    if(!a || a.event==="NOTE") continue;
    const places=Array.isArray(a.provinces)?a.provinces:[];
    const matches=places.filter(p=>p && (/^Bataan$/i.test(String(p.province||"").trim()) || /^Bagac$/i.test(String(p.municipality||"").trim())));
    // When a province list is present, use its structured locations only.
    if(!matches.length && (places.length || !/\b(?:Bataan|Bagac)\b/i.test(String(a.headline||"")+" "+String(a.message||"")))) continue;
    const sent=localTime(a.issued_date), end=localTime(a.valid_date);
    if(!Number.isFinite(sent)||!Number.isFinite(end)||!a.identifier||typeof a.headline!=="string"||!a.headline.trim()) throw Error("Incomplete local PANaHON notice");
    if(sent>now+300000 || end<=now) continue;
    const title=a.headline.replace(/<[^>]*>/g,"").trim().slice(0,180);
    if(!title) continue;
    alerts.push({id:"panahon:"+a.identifier,title,sent:new Date(sent).toISOString(),expires:new Date(end).toISOString(),
      area:[...new Set(matches.map(p=>[p.municipality,p.province].filter(Boolean).join(", ")))].join("; ")||"Bataan",
      msgType:"Alert",url:source,severity:"Unknown",description:String(a.message||"").replace(/<[^>]*>/g,"").slice(0,1200),references:""});
  }
  return alerts;
}
