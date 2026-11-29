import assert from "node:assert/strict";
import { total, count, makeRow, instances, kitRows, cartRows, planLabels, planRows } from "../site/assets/model.mjs";
import { projectRows, suggestedLayout, normalizeBox, sumGroups, groupQuantity } from "../site/assets/business-project.mjs";
import { curtainsGeometry } from "../site/assets/interior.mjs";
import { sheetScore } from "../site/assets/plan-file.mjs";
import { renderPlan } from "../site/assets/plan.mjs";
import { analyzePixels, boxOverlap } from "../site/assets/plan-pilot.mjs";
import { devicePosition } from "../site/assets/scenes.mjs";
import { robotArtFor } from "../site/assets/device-motion.mjs";
import { resolveScenes, scenarioFrames } from "../site/assets/scenario-v2.mjs";

const draft = { variant:"max", selectedRooms:[], types:{}, changes:{}, names:{} };
assert.equal(total(projectRows("studio",draft,"white")),91380);
assert.equal(total(projectRows("studio",draft,"carbon")),96080);
assert.equal(projectRows("two",{...draft,manual:true},"white").length,0);

const detector = qty => [makeRow("entry","SBDV-00154",qty)];
const lots = [{rows:detector(1),units:100},{rows:detector(2),units:200}];
const combined=sumGroups(lots);
assert.equal(combined.length,1);
assert.equal(count(combined),500);
assert.equal(total(combined),895000);
assert.equal(groupQuantity("0"),1);
assert.equal(sumGroups([{rows:[makeRow("entry","ATN000145Z",1,"white")],units:5},
  {rows:[makeRow("entry","ATN000145Z",1,"carbon")],units:5}]).length,2);

const mixed = { name:"Кухня и гостиная",type:"kitchen_living",box:[12,10,70,45] };
const imported = {...draft,intake:{id:"file",page:2},regions:{
  "file:2":{ z:{...mixed}, l:{name:"Лоджия",type:"loggia",box:[5,2,18,10]} },
  "file:3":{},
},sheetChanges:{ "file:2":{ "z:ATN000145Z":{room:"z",sku:"ATN000145Z",oldSku:"ATN000145Z",qty:2,points:{2:[.3,.8]}} } }};
const custom=projectRows("two",imported,"white");
assert.ok(custom.length && custom.every(row=>row.room==="z"));
assert.ok(custom.some(row=>row.kind==="water"));
assert.deepEqual(instances(custom).find(unit=>unit.kind==="socket"&&unit.index===1).xy,[.3,.8]);
assert.equal(projectRows("two",{...imported,intake:{id:"file",page:3}},"white").length,0);
assert.equal(suggestedLayout({z:mixed}),"studio");
assert.equal(suggestedLayout({z:mixed,b:{type:"bedroom"}}),"one");
assert.equal(suggestedLayout({z:mixed,b:{type:"bedroom"},n:{type:"nursery"}}),"two");
assert.deepEqual(normalizeBox([94,99,50,50]),[94,95,6,5]);
assert.ok(sheetScore("План расстановки мебели")>sheetScore("Содержание проекта. План расстановки мебели. Исходный план"));
assert.ok(sheetScore("План после перепланировки")>sheetScore("Обмерочный план"));

const [closed,half,open]=[0,50,100].map(v=>curtainsGeometry("living",v));
assert.ok(closed.x<half.x && half.x<open.x);
assert.ok(closed.top>half.top && half.top>open.top);
assert.ok(closed.bottom<half.bottom && half.bottom<open.bottom);
assert.match(renderPlan("demo").markup,/apartment-floor-atlas\.jpg/);
assert.doesNotMatch(renderPlan("demo","",true).markup,/apartment-floor-atlas/);
const two=renderPlan("two","living");
assert.equal(planLabels.two[1],"60 м²");
assert.equal(total(planRows("two","max","white")),129280);
assert.match(two.markup,/Типовая схема 2-комнатной квартиры/);
assert.equal([...two.markup.matchAll(/class="two-door"/g)].length,6);
assert.equal([...two.markup.matchAll(/class="iso-window"/g)].length,3);
assert.doesNotMatch(two.markup,/apartment-floor-atlas/);
assert.notDeepEqual(two.label("entry"),two.keyPoint("entry","door"));

const carbonEntry=kitRows("entry","max","carbon");
const pickedKit=cartRows({entry:"max"},{entryScene:{
  room:"entry",name:"Я дома",items:[["ATN000115Z",1]],
}},"white",{entry:"carbon"});
assert.deepEqual(pickedKit.map(row=>row.sku),carbonEntry.map(row=>row.sku));
assert.equal(total(pickedKit),total(carbonEntry));
assert.equal(cartRows({entry:"max"},{},"white").find(row=>row.kind==="switch").sku,"ATN000115Z");

const pixels=new Uint8ClampedArray(300*200*4).fill(255);
const wall=(x1,y1,x2,y2)=> {
  for(let y=y1;y<y2;y++) for(let x=x1;x<x2;x++) pixels.fill(30,(y*300+x)*4,(y*300+x)*4+3);
};
wall(40,35,262,43);
wall(40,152,262,161);
wall(40,35,49,161);
wall(253,35,262,161);
wall(145,35,152,161);
const analyzed=analyzePixels(pixels,300,200,[{text:"Спальня",x:.3,y:.45},{text:"Кухня",x:.68,y:.45}]);
assert.deepEqual(analyzed.map(zone=>zone.type).sort(),["bedroom","kitchen"]);
assert.ok(analyzed.every(zone=>zone.verify));
assert.ok(analyzePixels(pixels,300,200).every(zone=>zone.type==="unknown"));
assert.equal(boxOverlap([0,0,50,50],[10,10,20,20]),1);
assert.equal(suggestedLayout({a:{type:"unknown"}}),"");

const lightAtDesk=devicePosition("nursery",{kind:"lamp",index:0});
const lightAtBed=devicePosition("nursery",{kind:"night",index:0});
assert.ok(lightAtDesk[0]>=84 && lightAtBed[0]<45 && lightAtBed[1]>65);
const breakfast=resolveScenes("kitchen",kitRows("kitchen","max")).find(s=>s.id==="K07");
const kettleSteps=scenarioFrames(breakfast).frames.filter(f=>Object.hasOwn(f.changes,"kettle"));
assert.deepEqual(kettleSteps.map(f=>f.changes.$kettleHeating),[true,false]);
assert.equal(kettleSteps.at(-1).changes.kettle,92);
for(const room of ["kitchen","living"]) {
  const {track}=robotArtFor(room);
  assert.deepEqual(track[0].slice(1,4),track.at(-1).slice(1,4));
  assert.equal((track.at(-1)[4]-track[0][4]+360)%360,0);
  assert.ok(track.every(([t,x,y],i)=>t>=(track[i-1]?.[0]??0) && x>0 && x<100 && y>78 && y<99));
}
console.log("Cinematic positions, source sheet selection, shared project rows and B2B aggregation passed.");
