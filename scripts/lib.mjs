export const FEED_URL = "https://publicalert.pagasa.dost.gov.ph/feeds/";
export const WEATHER_URL = "https://api.open-meteo.com/v1/forecast?latitude=14.6025&longitude=120.3886&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FManila&forecast_days=3";
export const MARINE_URL = "https://marine-api.open-meteo.com/v1/marine?latitude=14.6025&longitude=120.3886&cell_selection=sea&current=wave_height,wave_period&timezone=Asia%2FManila";

export function decodeXml(value = "") {
  return String(value).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, n) => ({amp:"&",lt:"<",gt:">",quot:'"',apos:"'"}[n]));
}
export function blocks(xml, name) {
  const re = new RegExp("<(?:[\\w.-]+:)?" + name + "\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?" + name + "\\s*>", "gi");
  return [...xml.matchAll(re)].map(m=>m[1]);
}
export function field(xml, name) {
  const value=blocks(xml,name)[0];
  return value == null ? "" : decodeXml(value).replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
}
function httpsUrl(value, base) {
  if (!value) return "";
  try {const u=new URL(decodeXml(value),base); return u.protocol==="https:" ? u.href : "";} catch {return "";}
}
export function feedLinks(xml, base) {
  const entries=[...blocks(xml,"item"),...blocks(xml,"entry")];
  if (!entries.length && !/<(?:[\w.-]+:)?(?:rss|feed|RDF)\b/i.test(xml)) throw Error("Response is not an RSS or Atom feed");
  const links=entries.map(item=>{
    const text=field(item,"link");
    const href=item.match(/<(?:(?:[\w.-]+):)?link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/i)?.[1];
    return httpsUrl(href||text,base);
  });
  if(links.some(link=>!link)) throw Error("Feed entry is missing a usable CAP link");
  return [...new Set(links)];
}
export function parseCap(xml, fallbackUrl, now = Date.now()) {
  if (!/<(?:[\w.-]+:)?alert\b/i.test(xml)) return null;
  const status=field(xml,"status"), scope=field(xml,"scope"), msgType=field(xml,"msgType");
  if (status!=="Actual" || scope!=="Public" || !["Alert","Update"].includes(msgType)) return null;
  const infoBlocks=blocks(xml,"info");
  const info=infoBlocks.find(i=>/^en(?:-|$)/i.test(field(i,"language"))) || infoBlocks[0];
  if (!info) return null;
  const area=blocks(info,"area").map(a=>field(a,"areaDesc")).join("; ");
  if (!/\b(?:Bataan|Bagac)\b/i.test(area)) return null;
  const sent=field(xml,"sent"), ms=Date.parse(sent);
  const expires=field(info,"expires"), end=Date.parse(expires);
  if (!Number.isFinite(ms) || ms>now+300000 || (Number.isFinite(end) ? end<=now : now-ms>48*3600000)) return null;
  const title=field(info,"headline")||field(info,"event");
  const url=httpsUrl(field(info,"web"),fallbackUrl)||httpsUrl(fallbackUrl);
  const id=field(xml,"identifier");
  if (!title || !url || !id) return null;
  return {id,title,sent,expires:expires||null,area,msgType,url,severity:field(info,"severity"),description:field(info,"description").slice(0,1200),references:field(xml,"references")};
}
export function validateWeather(raw, fetchedAt) {
  if (!raw?.current || !Number.isFinite(raw.current.temperature_2m) ||
      !Array.isArray(raw?.hourly?.time) || !Array.isArray(raw?.daily?.time)) throw Error("Incomplete forecast");
  return {fetchedAt,current:raw.current,hourly:raw.hourly,daily:raw.daily};
}
export function approvedNotices(input) {
  if (!Array.isArray(input)) return [];
  return input.filter(n=>n && n.approved===true && typeof n.title==="string" &&
    Number.isFinite(Date.parse(n.sent)) && httpsUrl(n.url))
    .map(n=>({title:n.title.slice(0,180),sent:n.sent,url:httpsUrl(n.url)}));
}
export function canceledIds(xml) {
  if(field(xml,"status")!=="Actual" || field(xml,"msgType")!=="Cancel") return [];
  return field(xml,"references").split(/\s+/).map(ref=>ref.split(",")[1]).filter(Boolean);
}
export function dedupeAlerts(alerts, canceled=[]) {
  const byId=new Map();
  for (const a of alerts) if (a) byId.set(a.id,a);
  const superseded=new Set(canceled);
  for (const a of byId.values()) for (const ref of (a.references||"").split(/\s+/)) {
    const parts=ref.split(","); if(parts.length>=2) superseded.add(parts[1]);
  }
  return [...byId.values()].filter(a=>!superseded.has(a.id)).sort((a,b)=>Date.parse(b.sent)-Date.parse(a.sent));
}
