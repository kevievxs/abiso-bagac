import test from "node:test";
import assert from "node:assert/strict";
import {parsePanahon} from "../scripts/panahon.mjs";
const now=Date.parse("2026-12-29T11:30:00+08:00");
const item=(province="Bataan")=>({event:"RAINFALL",identifier:"A",headline:"Rainfall Advisory",
  message:"Rain expected",issued_date:"2026-12-29 11:00:00",valid_date:"2026-12-29 13:00:00",
  provinces:[{province,municipality:"Bagac"}]});
const feed=items=>({success:true,data:{alert_data:items}});
test("parses current local notices in Philippine time",()=>{
  const [a]=parsePanahon(feed([item()]),now);
  assert.equal(a.sent,"2026-12-29T03:00:00.000Z");
  assert.equal(a.area,"Bagac, Bataan");
  assert.equal(a.url,"https://panahon.gov.ph/");
});
test("ignores unrelated, expired and informational system entries",()=>{
  assert.deepEqual(parsePanahon(feed([{...item("Pampanga"),provinces:[{province:"Pampanga"}]},
    {...item(),valid_date:"2026-12-29 11:00:00"},{...item(),event:"NOTE"}]),now),[]);
});
test("rejects malformed feed and incomplete local notices",()=>{
  assert.throws(()=>parsePanahon({},now));
  assert.throws(()=>parsePanahon(feed([{...item(),valid_date:null}]),now));
});
