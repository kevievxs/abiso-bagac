import test from "node:test";
import assert from "node:assert/strict";
import {feedLinks,parseCap,dedupeAlerts,validateWeather,approvedNotices} from "../scripts/lib.mjs";
const now=Date.parse("2026-12-29T08:00:00+08:00");
const cap=(area="Bataan",type="Alert",id="A")=>'<alert><identifier>'+id+'</identifier><status>Actual</status><msgType>'+type+'</msgType><scope>Public</scope><sent>2026-12-29T07:00:00+08:00</sent><info><language>en-PH</language><event>Rainfall warning</event><headline>Rainfall warning</headline><expires>2026-12-29T10:00:00+08:00</expires><area><areaDesc>'+area+'</areaDesc></area></info></alert>';
test("reads RSS and Atom links",()=>{
  assert.deepEqual(feedLinks("<rss><item><link>https://example.org/a.xml</link></item></rss>","https://example.org/"),["https://example.org/a.xml"]);
  assert.deepEqual(feedLinks('<feed><entry><link href="/a.xml"/></entry></feed>',"https://example.org/"),["https://example.org/a.xml"]);
  assert.throws(()=>feedLinks("<html>Unavailable</html>","https://example.org/"));
});
test("includes only recent public actual alerts explicitly naming the area",()=>{
  assert.equal(parseCap(cap(),"https://example.org/a",now).title,"Rainfall warning");
  assert.equal(parseCap(cap("Bagac, Bataan"),"https://example.org/a",now).id,"A");
  assert.equal(parseCap(cap("Pampanga"),"https://example.org/a",now),null);
  assert.equal(parseCap(cap("Bataan","Cancel"),"https://example.org/a",now),null);
  assert.equal(parseCap(cap(),"https://example.org/a",now+3*3600000),null);
  assert.equal(parseCap(cap().replace("Actual","Test"),"https://example.org/a",now),null);
});
test("deduplicates and removes superseded notices",()=>{
  assert.deepEqual(dedupeAlerts([{id:"A",sent:"2026-12-29T00:00:00Z"},{id:"B",references:"sender,A,2026-12-29T00:00:00Z",sent:"2026-12-29T01:00:00Z"}]).map(a=>a.id),["B"]);
});
test("validates forecast and only accepts approved local notices",()=>{
  assert.throws(()=>validateWeather({},"now"));
  assert.equal(validateWeather({current:{temperature_2m:29},hourly:{time:[]},daily:{time:[]}},"now").current.temperature_2m,29);
  assert.equal(approvedNotices([{approved:false,title:"A",sent:"2026-12-29",url:"https://example.org"}]).length,0);
  assert.equal(approvedNotices([{approved:true,title:"A",sent:"2026-12-29",url:"https://example.org"}]).length,1);
});
