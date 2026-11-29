// Screen-space floor coordinates follow the perspective of each photograph.
// [time fraction, centre x, centre y, perspective scale, heading]
const trajectories = {
  living: {
    width:8.1, dock:[19.95,86.6,7.7], duration:5920,
    track:[
      [0,22.0,88.55,.85,7],
      [.14,33,89.8,.89,7],
      [.35,61,90.8,.93,0],
      [.44,73.9,89.9,.91,-25],
      [.53,77.3,86.8,.85,-88],
      [.61,73.7,83.8,.79,-153],
      [.74,55.8,83.6,.77,-183],
      [.85,39.8,85.3,.80,-198],
      [.90,32.2,86.75,.84,-174],
      [.945,28.5,87.65,.85,-299],
      [1,22.0,88.55,.85,-353],
    ],
  },
  kitchen: {
    width:7.4, dock:[91.4,83.3,7.1], duration:5760,
    track:[
      [0,90,85.9,.72,110],
      [.15,87.6,91.6,.84,122],
      [.26,82.5,95.5,.91,158],
      [.40,71,96.7,.96,180],
      [.50,61.2,96.3,.96,189],
      [.55,61.2,96.3,.96,275],
      [.61,61.5,96.4,.96,360],
      [.75,75,96.6,.97,353],
      [.86,83.9,94.5,.91,320],
      [.91,87.4,91.6,.85,262],
      [.96,88.4,89.4,.80,114],
      [1,90,85.9,.72,110],
    ],
  },
};

export const robotArtFor = room => Object.hasOwn(trajectories,room) ? trajectories[room] : null;

const playback = new WeakMap();
const pose = ([,x,y,scale]) => ({left:x+"%",top:y+"%",transform:"translate(-50%,-50%) scale("+scale+")"});
const orientation = ([,,,,angle]) => ({transform:"rotate("+angle+"deg)"});
const nearestAngle = (from,to) => from+(((to-from+180)%360+360)%360-180);

function reverseTrack(route,origin,ratio) {
  const near = route.track.filter(([t])=>t<origin.progress-.008).reverse();
  const points = [origin.point,...near];
  const shares = [0];
  let angle=origin.point[4];
  const frames = [origin.point];
  for (let i=1;i<points.length;i++) {
    const [,x,y,scale]=points[i];
    const [,px,py]=points[i-1];
    const dist=Math.hypot((x-px)*ratio,(y-py)*1.55);
    if (dist<.09) continue;
    const heading=Math.atan2((y-py)*1.55,(x-px)*ratio)*180/Math.PI;
    angle=nearestAngle(angle,heading);
    if(frames.length===1) {
      frames.push([0,px,py,origin.point[3],angle]);
      shares.push(.26);
    }
    frames.push([0,x,y,scale,angle]);
    shares.push(shares.at(-1)+Math.max(.06,dist/52));
  }
  const [,x,y,scale,dockAngle]=route.track[0];
  frames.push([0,x,y,scale,nearestAngle(angle,dockAngle)]);
  shares.push(shares.at(-1)+.18);
  const elapsed=shares.at(-1);
  return {frames:frames.map((point,i)=>[shares[i]/elapsed,...point.slice(1)]),
    duration:Math.min(5400,Math.max(850,Math.round(elapsed*1000)))};
}

export function captureReturn(stage, room) {
  const route=robotArtFor(room);
  if (!stage || !route) return null;
  const actor=stage.querySelector(".robot-render-travel");
  const active=actor && playback.get(actor);
  if (!active?.motor || active.mode!=="cycle") return null;
  const hull=actor.querySelector(".robot-render-hull");
  const style=getComputedStyle(actor);
  const tilt=new DOMMatrixReadOnly(getComputedStyle(hull).transform);
  const scale=new DOMMatrixReadOnly(style.transform).a;
  const point=[0,parseFloat(style.left)/stage.clientWidth*100,parseFloat(style.top)/stage.clientHeight*100,scale,
    Math.atan2(tilt.b,tilt.a)*180/Math.PI];
  const progress=Math.min(1,Number(active.motor.currentTime)/route.duration);
  return reverseTrack(route,{point,progress},stage.clientWidth/stage.clientHeight);
}

export function syncRobot(stage, returning, reduced) {
  const route=stage && robotArtFor(stage.dataset.roomArt);
  const actor=route && stage.querySelector(".robot-render-travel");
  if (!actor) return;
  const hull=actor.querySelector(".robot-render-hull");
  const mode=reduced?"dock":returning?"return":stage.classList.contains("cleaning")?"cycle":"dock";
  const current=playback.get(actor);
  if (current?.mode===mode) return;
  current?.motor?.cancel();
  current?.bearing?.cancel();
  const point=route.track[0];
  Object.assign(actor.style,pose(point));
  Object.assign(hull.style,orientation(point));
  if (mode==="dock") {
    playback.set(actor,{mode});
    return;
  }
  const points=returning?.frames ?? route.track;
  const duration=returning?.duration ?? route.duration;
  const frames = transform=>points.map(p=>({...transform(p),offset:p[0]}));
  const options={duration,easing:"linear",fill:"both"};
  playback.set(actor,{mode,motor:actor.animate(frames(pose),options),bearing:hull.animate(frames(orientation),options)});
}
