// Local pilot. Only inferred zones are returned. Catalog and quote logic remain in the editor.
const types = [
  ["kitchen_living",/^(?:кухня[-\s]гостиная|прихожая[-\s]кухня[-\s]гостиная)$/iu],
  ["kitchen",/^кухня$/iu],["living",/^гостиная$/iu],["bedroom",/^спальня(?:\s+[1-3])?$/iu],
  ["nursery",/^детская$/iu],["bath",/^(?:ванная(?: комната)?|санузел|с\/у|туалет)$/iu],
  ["entry",/^(?:прихожая|холл|коридор)$/iu],["utility",/^(?:сантехшкаф|постирочная|кладовая)$/iu],
  ["loggia",/^(?:лоджия|балкон)$/iu],
];
function retainRuns(mask,width,height,vertical,minRun) {
  const lines=vertical?width:height, cells=vertical?height:width, stride=vertical?width:1;
  const kept=new Uint8Array(mask.length);
  for(let line=0;line<lines;line++) {
    const offset=vertical?line:line*width;
    let start=-1;
    for(let cell=0;cell<=cells;cell++) {
      if(cell<cells&&mask[offset+cell*stride]) {
        if(start<0) start=cell;
      } else if(start>=0) {
        if(cell-start>=minRun) for(let n=start;n<cell;n++) kept[offset+n*stride]=1;
        start=-1;
      }
    }
  }
  return kept;
}
function bridgeRuns(mask,width,height,vertical,maxGap) {
  const lines=vertical?width:height, cells=vertical?height:width, stride=vertical?width:1;
  for(let line=0;line<lines;line++) {
    let previous=-1;
    const offset=vertical?line:line*width;
    for(let cell=0;cell<cells;cell++) {
      if(!mask[offset+cell*stride]) continue;
      if(previous>=0&&cell-previous<=maxGap) for(let gap=previous+1;gap<cell;gap++) mask[offset+gap*stride]=1;
      previous=cell;
    }
  }
}

export function analyzePixels(rgba,width,height,labels=[]) {
  const pixels=width*height;
  const black=new Uint8Array(pixels);
  for(let i=0;i<pixels;i++) {
    const j=i*4;
    black[i]=rgba[j+3]>100 && (2*rgba[j]+5*rgba[j+1]+rgba[j+2])<1368 ? 1 : 0;
  }
  const h=retainRuns(black,width,height,false,Math.max(10,Math.round(width/42)));
  const v=retainRuns(black,width,height,true,Math.max(10,Math.round(height/37)));
  for(let i=0;i<pixels;i++) h[i]|=v[i];
  bridgeRuns(h,width,height,false,Math.max(5,Math.round(width/22)));
  bridgeRuns(h,width,height,true,Math.max(5,Math.round(height/18)));
  const used=h.slice();
  // Cover diagonal leakage across lines. The outer flood is discarded.
  for(let row=1;row<height-1;row++) for(let col=1;col<width-1;col++) {
    const i=row*width+col;
    if(h[i-1]||h[i+1]||h[i-width]||h[i+width]) used[i]=1;
  }
  const queue=new Int32Array(pixels);
  const seeds=labels.flatMap(label=>{
    const text=label.text.trim().replace(/[‐–—]/g,"-").replace(/\s+/g," ");
    const type=types.find(([,pattern])=>pattern.test(text))?.[0];
    return type?[{label:text,type,x:label.x*width,y:label.y*height}]:[];
  });
  let candidates=[];
  for(let i=0;i<pixels;i++) {
    if(used[i]) continue;
    used[i]=1;
    queue[0]=i;
    let minX=width,maxX=0,minY=height,maxY=0,n=1;
    for(let head=0;head<n;head++) {
      const id=queue[head], x=id%width, y=Math.floor(id/width);
      minX=Math.min(minX,x); maxX=Math.max(maxX,x);
      minY=Math.min(minY,y); maxY=Math.max(maxY,y);
      if(x>0&&!used[id-1]) { used[id-1]=1; queue[n++]=id-1; }
      if(x<width-1&&!used[id+1]) { used[id+1]=1; queue[n++]=id+1; }
      if(y>0&&!used[id-width]) { used[id-width]=1; queue[n++]=id-width; }
      if(y<height-1&&!used[id+width]) { used[id+width]=1; queue[n++]=id+width; }
    }
    const bw=maxX-minX+1,bh=maxY-minY+1;
    const localSeeds=seeds.filter(s=>s.x>=minX&&s.x<=maxX&&s.y>=minY&&s.y<=maxY);
    const found=localSeeds.length===1?localSeeds[0]:null;
    if(minX<2||minY<2||maxX>=width-2||maxY>=height-2||n>pixels*.45) continue;
    if(n<pixels*(found?.type ? .009 : .013)||bw/width<.065||bh/height<.062||n/(bw*bh)<.28) continue;
    if(bw/bh>4.4||bh/bw>4.4) continue;
    candidates.push({
      area:n,
      name:found?.label,
      type:found?.type ?? "unknown",
      box:[minX/width*100,minY/height*100,bw/width*100,bh/height*100].map(x=>Math.round(x)),
      verify:true,
    });
  }
  // Avoid offering inset furniture as a second zone within the same detected boundary.
  candidates.sort((a,b)=>Number(b.type!=="unknown")-Number(a.type!=="unknown")||b.area-a.area);
  const zones=[];
  for(const {area,...c} of candidates) {
    if(zones.some(zone=>boxOverlap(zone.box,c.box)>.72)) continue;
    zones.push({...c,name:c.name??"Зона "+(zones.length+1)});
    if(zones.length===9) break;
  }
  return zones;
}

export function boxOverlap(a,b) {
  const dx=Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]);
  const dy=Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]);
  if(dx<=0||dy<=0) return 0;
  return dx*dy/Math.min(a[2]*a[3],b[2]*b[3]);
}
