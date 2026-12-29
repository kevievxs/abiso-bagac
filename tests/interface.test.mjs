import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";
const app=await readFile(new URL("../assets/app.js",import.meta.url),"utf8");
function mount(snapshot={}) {
  const elements=new Map();
  function element(id) {
    if(!elements.has(id)) elements.set(id,{textContent:"",innerHTML:"",dataset:{},events:{},value:"",
      addEventListener(k,fn){this.events[k]=fn;},setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];}});
    return elements.get(id);
  }
  const buttons=["en","tl"].map(lang=>({dataset:{lang},events:{},setAttribute(k,v){this[k]=v;},addEventListener(k,fn){this.events[k]=fn;}}));
  const ctx={ABISO_SNAPSHOT:snapshot,document:{getElementById:element,documentElement:{dataset:{}},querySelectorAll:()=>buttons},
    localStorage:{getItem:()=>null,setItem:()=>{}},Intl,Date,URL,URLSearchParams,AbortSignal,
    fetch:async()=>{throw Error("offline");},setInterval:()=>{},window:{},navigator:{}};
  runInNewContext(app,ctx);
  return {element,buttons,ctx};
}
test("defaults to dark and switches theme and language",()=>{
  const ui=mount();
  assert.equal(ui.ctx.document.documentElement.dataset.theme,"dark");
  ui.element("theme-toggle").events.click();
  assert.equal(ui.ctx.document.documentElement.dataset.theme,"light");
  ui.buttons[1].events.click();
  assert.equal(ui.element("advisory-heading").textContent,"Mga Aktibong Abiso");
});
test("shows severe notices and marine estimates from a fresh snapshot",()=>{
  const now=new Date().toISOString();
  const ui=mount({feed:{state:"ok",checkedAt:now},alerts:[{title:"Rainfall warning",severity:"Severe",sent:now,url:"https://example.org/"}],
    marine:{fetchedAt:now,current:{wave_height:0.8}}});
  assert.equal(ui.element("alert-status").className,"status status-severe");
  assert.match(ui.element("sea-status").textContent,/0\.8 m/);
});
test("does not show an all-clear for an unavailable feed",()=>{
  const ui=mount({feed:{state:"unavailable"},alerts:[]});
  assert.equal(ui.element("alert-status").className,"status status-unknown");
});
test("marks an old PAGASA check unknown and shows its last check time",()=>{
  const checkedAt=new Date(Date.now()-2*60*60*1000).toISOString();
  const ui=mount({feed:{state:"ok",checkedAt},alerts:[]});
  assert.equal(ui.element("alert-status").className,"status status-unknown");
  assert.match(ui.element("alert-status").innerHTML,/Last feed attempt/);
});
test("explains that an empty barangay match is not a local all-clear",()=>{
  const ui=mount({feed:{state:"ok",checkedAt:new Date().toISOString()},alerts:[]});
  assert.match(ui.element("barangay-result").innerHTML,/does not confirm that local conditions are clear/);
});
test("offers all fourteen Bagac barangays in the selector",()=>{
  const ui=mount();
  assert.equal((ui.element("barangay").innerHTML.match(/<option /g)||[]).length,14);
  for(const name of ["Bagumbayan","Banawang","Binuangan","Binukawan","Ibaba","Ibis","Pag-asa","Parang","Paysawan","Quinawan","San Antonio","Saysain","Tabing-Ilog","Atilano L. Ricardo"])
    assert.ok(ui.element("barangay").innerHTML.includes(name));
});
