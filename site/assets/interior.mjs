import { robotArtFor } from "./device-motion.mjs";

const stageArt = {
  living: { curtain:[87.6,97.2,16,5,67.8,78.8], strip:"153,0 261,126 780,126 934,0", spots:[[309,72],[512,67],[703,62]], lamp:[66.5,37.1] },
  kitchen_living: { curtain:[77,95,17,6,75,87], strip:"570,228 899,192", spots:[[286,85],[526,78],[740,71]], lamp:[70,44] },
  bedroom: { curtain:[68,92,13,8,70,75], strip:"259,155 711,155", spots:[], lamp:[40,47] },
  nursery: { curtain:[39,68,14,14,57,57], strip:"360,181 698,181", spots:[[232,307]], lamp:[86.6,40.6] },
  kitchen: { curtain:[6,36,16,16,71,71], strip:"620,343 972,336", spots:[[667,110],[721,101],[781,91]], lamp:[49,29] },
  bath: { strip:"554,301 893,301", spots:[], lamp:[72,41] },
  entry: { strip:"356,142 776,142", spots:[[660,217]], lamp:[66,30] },
  utility: { strip:"342,173 747,173", spots:[[508,80]], lamp:[48,35] },
};

export function lightingGeometry(room) {
  return stageArt[room] ?? stageArt.living;
}

export function curtainsGeometry(room, opening) {
  const [far,near,ceilingFar,ceilingNear,floorFar,floorNear] = (stageArt[room] ?? stageArt.living).curtain ?? stageArt.living.curtain;
  const progress = Math.min(100,Math.max(0,Number(opening))) / 100;
  // The carriages travel towards the foreground along the diagonal rail in camera space.
  const lead = progress * .96;
  const x = far + (near-far)*lead;
  const top = ceilingFar + (ceilingNear-ceilingFar)*lead;
  const bottom = floorFar + (floorNear-floorFar)*lead;
  return { x,top,bottom,near,ceilingNear,floorNear,progress };
}

const lights = geometry => '<svg class="fixture-layer" aria-hidden="true" viewBox="0 0 1000 750" preserveAspectRatio="none">'+
  geometry.spots.map(([x,y])=>'<g class="ceiling-fixture"><ellipse cx="'+x+'" cy="'+y+'" rx="10" ry="4.1" fill="#4a4439"/>'+
    '<ellipse class="ceiling-emitter" cx="'+x+'" cy="'+y+'" rx="7.5" ry="2.5" fill="#fff7da"/></g>').join("")+
  '<polyline class="strip-diffusion" points="'+geometry.strip+'"/><polyline class="strip-emitter" points="'+geometry.strip+'"/></svg>';

const spill = '<svg class="spill-shadow" viewBox="0 0 250 100" preserveAspectRatio="none" aria-hidden="true">'+
  '<defs><linearGradient id="water-skin" x1="0" x2="1" y1="0" y2=".7"><stop offset="0" stop-color="#4490b1" stop-opacity=".34"/>'+
  '<stop offset=".5" stop-color="#8bd8ed" stop-opacity=".63"/><stop offset="1" stop-color="#487d94" stop-opacity=".51"/></linearGradient></defs>'+
  '<path d="M241 14c-43 4-46 17-69 13-19-4-45-11-58 6C104 46 70 35 57 50 36 72 6 52 5 76c-1 13 43 19 69 12s46-5 70-2c24 4 48-9 67-15 15-5 25-24 16-33-4-4 2-9 14-13Z" fill="url(#water-skin)" stroke="#aee3ee" stroke-width="2"/>'+
  '<path d="M60 66c18-9 37-13 57-10m41 7 39-11m-11-16 27-8M22 77c12 3 20 4 32 0" stroke="#e1f5fa" opacity=".62" stroke-width="2.3" fill="none" stroke-linecap="round"/></svg>';

const pipes = '<svg viewBox="0 0 250 92" aria-hidden="true">'+
  '<defs><linearGradient id="pipe-steel" x1="0" y1="0" x2="0" y2="1">'+
  '<stop stop-color="#657779"/><stop offset=".45" stop-color="#e1e6db"/><stop offset="1" stop-color="#617d80"/></linearGradient></defs>'+
  '<g fill="url(#pipe-steel)"><path d="M9 22h232v15H9zM9 60h232v15H9z"/></g>'+
  '<g stroke="#57cdf0" stroke-width="4" stroke-linecap="round" stroke-dasharray="12 7" fill="none"><path class="inflow" d="M9 29h115m-115 38h115"/>'+
  '<path class="downflow" d="M127 29h112m-112 38h112"/></g>'+
  '<g fill="#b48f50" stroke="#edf0cf" stroke-width="2"><circle cx="125" cy="29" r="15"/><circle cx="125" cy="67" r="15"/></g>'+
  '<g class="valve-arm"><rect x="104" y="25" width="42" height="8" rx="4"/><rect x="104" y="63" width="42" height="8" rx="4"/></g></svg>';

export function interiorObjects(room, {robot, kettle, nightImage, nightTitle, temperature}) {
  const geometry = lightingGeometry(room);
  const route = robot && robotArtFor(room);
  const robotImage = route ? '<div class="robot-render-dock" style="--dx:'+route.dock[0]+'%;--dy:'+route.dock[1]+
    '%;--dw:'+route.dock[2]+'%"><img src="./assets/partners/robot-dock.webp" alt=""></div>'+
    '<div class="robot-render-travel" style="--rw:'+route.width+'%"><div class="robot-render-plane">'+
    '<img class="robot-render-hull" src="./assets/partners/robot.webp" alt=""></div></div>' :
    '<div class="robot-dock"></div><div class="robot-travel"><i></i></div>';
  const kettleImage = kettle ? '<div class="scene-kettle"><img src="./assets/partners/kettle.webp" alt="Чайник на столешнице">'+
    '<span class="kettle-led"></span><span class="kettle-vapour"><i></i><i></i><i></i></span>'+
    '<span class="kettle-value">'+temperature+'°</span></div>' : "";
  const nightRender = room==="nursery" && nightImage ? '<div class="nursery-night-pool"></div>'+
    '<div class="nursery-astronaut"><img src="'+nightImage+'" alt="'+nightTitle+'"></div>' : "";
  return '<div class="surface-light ceiling-wash"></div><div class="surface-light lamp-light" style="--lamp-x:'+geometry.lamp[0]+'%;--lamp-y:'+geometry.lamp[1]+'%"></div>'+
    '<div class="surface-light reflected-strip"></div>'+lights(geometry)+
    '<div class="beam-from-window"></div><div class="curtain-track"></div><div class="moving-curtain"></div>'+
    (room==="nursery"?'<div class="nursery-desk-dim"></div><div class="nursery-desk-pool"></div>':"")+nightRender+robotImage+kettleImage+
    '<div class="wet-floor"><i class="falling-water"></i>'+spill+'</div>'+
    '<div class="pipe-detail"><span>Узел подачи воды</span>'+pipes+'<strong class="pipe-open">Поток идёт</strong><strong class="pipe-closed">Поток остановлен</strong></div>';
}
