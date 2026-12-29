import {readFile,appendFile} from "node:fs/promises";
const data=JSON.parse(await readFile(new URL("../data/snapshot.json",import.meta.url),"utf8"));
if(data.version!==1 || !Array.isArray(data.alerts)) throw Error("Invalid snapshot format");
const checkedAt=Date.now();
const ageMinutes=t=>Number.isFinite(Date.parse(t))?Math.round((checkedAt-Date.parse(t))/60000):null;
const fresh=(t,maxAge)=>ageMinutes(t)!==null && checkedAt-Date.parse(t)>=-300000 && checkedAt-Date.parse(t)<maxAge;
const checks=[
  {name:"Weather",time:data.weather?.fetchedAt,ok:Number.isFinite(data.weather?.current?.temperature_2m)&&fresh(data.weather?.fetchedAt,10800000)},
  {name:"Marine",time:data.marine?.fetchedAt,ok:Number.isFinite(data.marine?.current?.wave_height)&&fresh(data.marine?.fetchedAt,10800000)},
  {name:"PAGASA",time:data.feed?.checkedAt,ok:data.feed?.state==="ok"&&fresh(data.feed?.checkedAt,90*60*1000)}
];
for(const {name,time,ok} of checks) {
  const age=ageMinutes(time);
  const detail=age===null?"timestamp unavailable":age<0?"timestamp is in the future":age+" min old";
  console.log(name+": "+(ok?"available":"unavailable or stale")+" ("+detail+")");
  if(!ok) console.log("::warning::"+name+" data is unavailable or stale. Check the published status and source.");
}
if(process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY,"## Data availability\n\n"+
    checks.map(({name,time,ok})=>"- "+name+" — "+(ok?"available":"unavailable or stale")+" ("+(ageMinutes(time)===null?"timestamp unavailable":ageMinutes(time)+" min old")+")").join("\n")+"\n\nPAGASA freshness threshold: 90 minutes. Weather and marine freshness threshold: 3 hours.\n");
}
