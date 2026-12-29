import {readFile} from "node:fs/promises";
const s=await readFile(new URL("../data/snapshot.js",import.meta.url),"utf8");
const data=JSON.parse(s.slice(s.indexOf("=")+1).trim().replace(/;$/,""));
if(data.feed?.state!=="ok") {console.log("Feed unavailable; no notifications.");process.exit(0);}
const ids=new Set(data.newAlertIds||[]);
const alerts=(data.alerts||[]).filter(a=>ids.has(a.id));
for(const a of alerts) {
  const message="PAGASA notice mentioning Bataan\n"+a.title+"\nIssued: "+a.sent+"\n"+a.url;
  if(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    const r=await fetch("https://api.telegram.org/bot"+process.env.TELEGRAM_BOT_TOKEN+"/sendMessage",{
      method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:process.env.TELEGRAM_CHAT_ID,text:message})
    });
    if(!r.ok) throw Error("Telegram delivery failed: "+r.status);
  }
  if(process.env.FB_PAGE_ID && process.env.FB_PAGE_ACCESS_TOKEN && process.env.META_GRAPH_VERSION) {
    const endpoint="https://graph.facebook.com/"+process.env.META_GRAPH_VERSION+"/"+process.env.FB_PAGE_ID+"/feed";
    const body=new URLSearchParams({message,access_token:process.env.FB_PAGE_ACCESS_TOKEN});
    const r=await fetch(endpoint,{method:"POST",body});
    if(!r.ok) throw Error("Facebook Page delivery failed: "+r.status);
  }
}
console.log("Notification candidates:",alerts.length);
