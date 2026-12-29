import {readFile,appendFile} from "node:fs/promises";
const data=JSON.parse(await readFile(new URL("../data/snapshot.json",import.meta.url),"utf8"));
if(data.version!==1 || !Array.isArray(data.alerts)) throw Error("Invalid snapshot format");
const fresh=t=>Number.isFinite(Date.parse(t)) && Date.now()-Date.parse(t)>=-300000 && Date.now()-Date.parse(t)<10800000;
const checks=[
  ["Weather",Number.isFinite(data.weather?.current?.temperature_2m)&&fresh(data.weather?.fetchedAt)],
  ["Marine",Number.isFinite(data.marine?.current?.wave_height)&&fresh(data.marine?.fetchedAt)],
  ["PAGASA",data.feed?.state==="ok"&&fresh(data.feed?.checkedAt)]
];
for(const [name,ok] of checks) {
  console.log(name+": "+(ok?"available":"unavailable or stale"));
  if(!ok) console.log("::warning::"+name+" data is unavailable or stale. Check the published status and source.");
}
if(process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY,"## Data availability\n\n"+
    checks.map(([name,ok])=>"- "+name+" — "+(ok?"available":"unavailable or stale")).join("\n")+"\n");
}
