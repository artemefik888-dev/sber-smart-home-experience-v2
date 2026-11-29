import assert from "node:assert/strict";
import { total, count, makeRow, instances } from "../site/assets/model.mjs";
import { projectRows, suggestedLayout, normalizeBox, sumGroups, groupQuantity } from "../site/assets/business-project.mjs";
import { curtainsGeometry } from "../site/assets/interior.mjs";
import { sheetScore } from "../site/assets/plan-file.mjs";
import { renderPlan } from "../site/assets/plan.mjs";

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
console.log("Cinematic positions, source sheet selection, shared project rows and B2B aggregation passed.");
