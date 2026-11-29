import { roomType } from "./model.mjs";
import { renderTwoPlan } from "./plan-two.mjs?v=20261129.5";

// Illustrative geometry, one layout per assortment. Coordinates are in metres on the floor plane.
export const geometry = {
  demo: { bedroom:[0,0,4.3,3.7], nursery:[4.3,0,3.8,3.7], living:[8.1,0,5.4,5.4], entry:[4.3,3.7,3.8,3.7], bath:[0,3.7,4.3,3.7], kitchen:[8.1,5.4,5.4,3.6] },
  studio: { kitchen_living:[0,0,7,4.8], entry:[3,4.8,4,2.1], bath:[0,4.8,2.55,2.6], utility:[2.55,4.8,.9,1.1] },
  one: { room:[0,0,5.3,4.5], kitchen:[5.3,0,4.2,3.6], entry:[3.3,4.5,6.2,2], bath:[0,4.5,2.55,2.3], utility:[2.55,4.5,.75,1.35] },
  two: { bedroom:[0,0,4.5,4.2], living:[4.5,0,6.4,4.2], bath:[0,4.2,2.6,3.1], utility:[2.6,4.2,1,1.2], entry:[3.6,4.2,2.8,3.1], kitchen:[6.4,4.2,4.5,3.1] },
  three: { bedroom:[0,0,4.2,3.8], nursery:[4.2,0,3.8,3.8], living:[8,0,5,5.3], bath:[0,3.8,3.1,3], utility:[3.1,3.8,1.1,1.1], entry:[4.2,3.8,3.8,3], kitchen:[8,5.3,5,3.2] },
};
const palettes = {
  living:["#ded1b4","#7a8269","#f0e7d5"], entry:["#dfd9cd","#a58b73","#ede9df"],
  bedroom:["#e5d5c0","#b1aaa1","#fbf4e9"], nursery:["#d7dfcf","#899c87","#f6eadc"],
  kitchen:["#e3d4be","#9a755d","#f7eee0"], bath:["#d7dbd5","#a5b0aa","#faf7f0"], utility:["#d8d9d6","#647a71","#f1f2ee"],
};
const climatePins = new Set(["heat","climate","floor"]);
const lightPins = new Set(["switch","lamp","strip","night","relay"]);
export const pinGroup = unit => climatePins.has(unit.kind) ? "climate" : lightPins.has(unit.kind) ? "light"
  : ["water","valve","door","motion"].includes(unit.kind) ? "safety" : "controls";

function projection(rects) {
  const transform = (x, y) => [x * 78, y * 78];
  const points = Object.values(rects).flatMap(([x,y,w,h]) => [transform(x,y,2), transform(x+w,y,0), transform(x,y+h,0), transform(x+w,y+h,0)]);
  const xs = points.map(p => p[0]);
  const ys = points.map(p => p[1]);
  const left = Math.min(...xs) - 28;
  const top = Math.min(...ys) - 14;
  const width = Math.max(...xs) - left + 28;
  const height = Math.max(...ys) - top + 24;
  return { project:(x,y,z=0) => { const [a,b] = transform(x,y,z); return [a-left,b-top]; }, width, height };
}

function shape(project, points, fill, extra = "") {
  return '<polygon points="' + points.map(point => project(...point).map(n => n.toFixed(1)).join(",")).join(" ") + '" fill="' + fill + '" ' + extra + '/>';
}

const photoTile = { living:[0,0], kitchen:[1,0], bedroom:[2,0], nursery:[0,1], bath:[1,1], entry:[2,1] };

function furnish([x,y,w,h],type) {
  const tile=(a,b,c,d,kind)=>{
    const [column,row]=photoTile[kind];
    return '<svg aria-hidden="true" x="'+(x+w*a)+'" y="'+(y+h*b)+'" width="'+w*c+'" height="'+h*d+
      '" viewBox="'+(column*512+12)+' '+(row*512+12)+' 488 488" preserveAspectRatio="none" overflow="hidden">'+
      '<image href="./assets/rooms/apartment-floor-atlas.jpg" width="1536" height="1024"/></svg>';
  };
  if (type==="utility") return '<rect x="'+(x+6)+'" y="'+(y+6)+'" width="'+Math.max(1,w-12)+'" height="'+Math.max(1,h-12)+'" rx="5" fill="#7b8883"/>'+
    '<path d="M'+(x+12)+' '+(y+h*.32)+'h'+Math.max(1,w-24)+'m-'+Math.max(1,w-24)+' '+(h*.25)+'h'+Math.max(1,w-24)+'" stroke="#d9caa0" stroke-width="4" stroke-linecap="round"/>';
  if (type==="kitchen_living") return tile(0,0,.53,1,"living")+tile(.53,0,.47,1,"kitchen");
  return tile(0,0,1,1,photoTile[type]?type:"living");
}

function blueprintDetails(project,[x,y,w,h],type,recognized) {
  const point=(a,b)=>[x+w*a,y+h*b,0];
  const wire=(points,color="#adb8ae")=>'<polyline fill="none" stroke="'+color+'" stroke-width="2.1" points="'+
    points.map(([a,b])=>project(...point(a,b)).join(",")).join(" ")+'"/>';
  const frame=(a,b,c,d)=>wire([[a,b],[c,b],[c,d],[a,d],[a,b]]);
  const entry=wire([[.55,1],[.55,.73],[.65,.75],[.73,.82],[.78,.91],[.80,1]]);
  const window=wire([[.27,.018],[.77,.018]],"#7ea6b0");
  let built=entry;
  if (["bedroom","living","kitchen","nursery"].includes(type)) built+=window;
  if (type==="kitchen") built+=frame(.14,.08,.93,.24)+frame(.63,.106,.78,.21)+frame(.40,.67,.68,.86);
  if (type==="bath") built+=frame(.08,.08,.38,.61)+frame(.58,.13,.88,.34)+frame(.66,.55,.84,.77);
  if (type==="utility") built+=frame(.15,.14,.85,.8);
  if (!recognized) return built;
  const [mx,my]=project(...point(...({kitchen:[.70,.16],bath:[.23,.38],utility:[.50,.42],entry:[.66,.89]}[type] ?? [.51,.03])));
  return built+'<circle cx="'+mx+'" cy="'+my+'" r="7" fill="#1c8c68" stroke="white" stroke-width="3"/>';
}

export function renderPlan(id, active = "", flat = false, highlights = {}) {
  if (id==="two" && !flat) return renderTwoPlan(active);
  const rects = geometry[id] ?? geometry.demo;
  const { project, width, height } = projection(rects, flat);
  const byDepth = Object.entries(rects).sort(([,a],[,b]) => a[0]+a[1]-b[0]-b[1]);
  function floor([key, rect]) {
    const [x,y,w,h] = rect;
    const palette = palettes[roomType(key)] ?? palettes.living;
    const surface = [[x,y,0],[x+w,y,0],[x+w,y+h,0],[x,y+h,0]];
    const floorColor = flat ? (highlights[key] ?? palette[0]) : palette[0];
    const [px,py]=project(x,y), [rx,ry]=project(x+w,y+h);
    const perimeter='<rect x="'+px+'" y="'+py+'" width="'+(rx-px)+'" height="'+(ry-py)+'" fill="none" stroke="#665e51" stroke-width="8" stroke-linejoin="round"/>'+
      '<rect x="'+px+'" y="'+py+'" width="'+(rx-px)+'" height="'+(ry-py)+'" fill="none" stroke="#d9cbb2" stroke-width="3" stroke-linejoin="round"/>';
    const window=w>2.7 && !["entry","utility","bath"].includes(key) ?
      shape(project,[[x+w*.28,y-.026],[x+w*.77,y-.026],[x+w*.77,y+.033],[x+w*.28,y+.033]],"#bcddd8",'class="iso-window"') : "";
    const floorArt=furnish([px,py,rx-px,ry-py],key==="kitchen_living"?key:roomType(key));
    const line = active === key ? "#117756" : flat ? "#8f9c94" : "#c5bea8";
    return '<g class="iso-room" data-space="'+key+'">' + shape(project,surface,floorColor,'stroke="'+line+'" stroke-width="'+(flat?3:1.5)+'"')
      + (flat ? blueprintDetails(project,rect,roomType(key),Object.hasOwn(highlights,key)) : floorArt+perimeter+window+(active===key?shape(project,surface,"#b6f5cb20",'stroke="#1a8f61" stroke-width="4"'):"")) + '</g>';
  }
  const markup = '<svg class="iso-art" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+(flat?"Схема демонстрационной квартиры":"Квартира с мебелью · вид сверху")+'">'
    + (flat ? '<defs><pattern id="blueprint-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 H 0 V 20" fill="none" stroke="#cedad2" stroke-width="1"/></pattern></defs><rect width="100%" height="100%" fill="url(#blueprint-grid)"/>' : "")
    + byDepth.map(floor).join("") + '</svg>';
  return {
    markup, width, height,
    point(room, fx=.5, fy=.5, z=0) {
      const [x,y,w,h] = rects[room] ?? [0,0,1,1];
      const [px,py] = project(x+w*fx,y+h*fy,z);
      return [(px/width*100).toFixed(2),(py/height*100).toFixed(2)];
    },
  };
}
