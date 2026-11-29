import { applyAdjustments, caseRows, kitRows, layouts, makeRow, planRows, roomType } from "./model.mjs?v=20261129.8";
import { pinGroup } from "./plan.mjs?v=20261129.8";

export const uses = {
  max:["light","climate","safety","controls"], light:["light","controls"],
  light_climate:["light","climate","controls"], safety:["safety","controls"], safety_light:["safety","light","controls"],
};
export const sourceKey = project => project.intake ? project.intake.id+":"+project.intake.page : "template";
export const regions = project => project.intake ? project.regions?.[sourceKey(project)] ?? {} : null;
export const namesFor = (layoutId,project) => {
  const custom=regions(project);
  return custom ? Object.fromEntries(Object.entries(custom).map(([id,zone])=>[id,zone.name])) :
    { ...layouts[layoutId].groups,...project.names };
};
export const projectType = (project,room) => regions(project)?.[room]?.type ?? project.types[room];
export const typeName = { kitchen_living:"Кухня-гостиная", loggia:"Лоджия", unknown:"Требует уточнения", ...Object.fromEntries([
  ["entry","Прихожая"],["kitchen","Кухня"],["living","Гостиная"],["bedroom","Спальня"],
  ["nursery","Детская"],["bath","Ванная"],["utility","Сантехнический шкаф"],
]) };

export function suggestedLayout(zones) {
  const values=Object.values(zones).filter(zone=>zone.type!=="unknown");
  const bedrooms=values.filter(zone=>["bedroom","nursery"].includes(zone.type)).length;
  const living=values.some(zone=>zone.type==="living");
  if (!values.length) return "";
  const rooms=bedrooms+Number(bedrooms>0 && living);
  return rooms>=3?"three":rooms===2?"two":rooms===1 || values.some(z=>z.type==="living")?"one":"studio";
}

export function projectRows(id, project, color) {
  const basis=planRows(id,project.variant,color);
  const zones=regions(project);
  const templateRooms=Object.keys(layouts[id].groups);
  const all=Object.keys(namesFor(id,project));
  const picked=project.selectedRooms.filter(room=>all.includes(room));
  const active=picked.length ? picked : all;
  const use=uses[project.variant] ?? uses.max;
  const rows=project.manual?[]:active.flatMap(room=>{
    const type=projectType(project,room);
    if (type==="loggia"||type==="unknown") return [];
    if (project.caseId && room===project.caseRoom && !zones && !type) {
      return (project.caseSeed?.map(([sku,qty])=>makeRow(room,sku,qty,color)) ?? caseRows(project.caseId,color,project.caseOptions)).filter(row=>row && use.includes(pinGroup(row)));
    }
    if (!zones && (!type || type===roomType(room))) return basis.filter(row=>row.room===room);
    const analogue=templateRooms.find(candidate=>candidate===type || roomType(candidate)===type);
    const source=analogue ? basis.filter(row=>row.room===analogue) : type==="kitchen_living" ?
      planRows("studio",project.variant,color).filter(row=>row.room==="kitchen_living") :
      kitRows(type,"max",color).filter(row=>use.includes(pinGroup(row)));
    return source.map(row=>makeRow(room,row.base,row.qty,color));
  });
  const changes=zones ? project.sheetChanges?.[sourceKey(project)] ?? {} : project.changes;
  return applyAdjustments(rows,changes,color).filter(row=>active.includes(row.room)).map(row=>
    project.priceSnapshot?.[row.sku] != null ? {...row,price:project.priceSnapshot[row.sku]} : row);
}

export function normalizeBox(raw) {
  const value=raw.map(v=>Math.round(Math.min(100,Math.max(0,Number(v)||0))));
  value[0]=Math.min(95,value[0]); value[1]=Math.min(95,value[1]);
  value[2]=Math.min(100-value[0],Math.max(5,value[2]));
  value[3]=Math.min(100-value[1],Math.max(5,value[3]));
  return value;
}

export const groupQuantity = input => Math.min(100000,Math.max(1,Math.trunc(Number(input)||1)));
export function sumGroups(groups) {
  const merged=new Map();
  for (const {rows,units} of groups) for (const row of rows) {
    const id=row.sku+"|"+row.color+"|"+row.price;
    if (!merged.has(id)) merged.set(id,{...row,id,room:"",qty:0,location:"",points:undefined,xy:undefined});
    merged.get(id).qty+=row.qty*groupQuantity(units);
  }
  return [...merged.values()];
}
