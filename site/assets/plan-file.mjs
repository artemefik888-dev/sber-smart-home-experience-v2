const decoded = new Map();
const renderCache = new Map();
let database;

function storage() {
  if (!database) database=new Promise((resolve,reject)=>{
    const request=indexedDB.open("sber-v2-plan-files",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("sources");
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  return database;
}
async function source(id, data) {
  const db=await storage();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("sources",data?"readwrite":"readonly");
    const store=tx.objectStore("sources");
    const request=data ? store.put(data,id) : store.get(id);
    tx.oncomplete=()=>resolve(request.result);
    tx.onerror=()=>reject(tx.error);
    tx.onabort=()=>reject(tx.error);
  });
}

async function inspectPdf(blob) {
  const pdfjs=await import("./pdf-viewer/pdf.mjs");
  const vendor=new URL("./pdf-viewer/",import.meta.url);
  pdfjs.GlobalWorkerOptions.workerSrc=new URL("pdf.worker.mjs",vendor).href;
  return pdfjs.getDocument({
    data:new Uint8Array(await blob.arrayBuffer()), isEvalSupported:false,
    cMapUrl:new URL("cmaps/",vendor).href, cMapPacked:true,
    standardFontDataUrl:new URL("standard_fonts/",vendor).href,
    wasmUrl:new URL("wasm/",vendor).href,
  }).promise;
}
export function sheetScore(text) {
  const compact=text.toLocaleLowerCase("ru").replace(/\s+/g," ");
  const signals = [
    [/содержание проекта|ведомость чертежей|состав дизайн-проекта/,-20],
    [/после перепланиров|планировочное решение|план после монтаж/,12],
    [/план расстановк.{0,15}мебели|план мебели/,10],
    [/план монтажа|монтажный план|план перегородок/,6],
    [/обмерочный план|обмерный чертёж|исходный план/,3],
    [/демонтаж|электрик|розеток|экспликация светильников/,-4],
  ];
  return signals.reduce((sum,[pattern,amount])=>sum+(pattern.test(compact)?amount:0),0);
}

async function suggestSheet(pdf) {
  const labels=await pdf.getPageLabels().catch(()=>null);
  let suggested=1,best=0;
  for (let n=1;n<=pdf.numPages;n++) {
    const page=await pdf.getPage(n);
    const text=await page.getTextContent().catch(()=>({items:[]}));
    const score=sheetScore(text.items.map(item=>item.str||"").join(" "));
    if (score>best) { best=score; suggested=n; }
  }
  return { suggested, matched:best>0, labels };
}
export async function importPlan(file) {
  if (file.size>100*1024*1024) throw new Error("Файл больше 100 МБ. Выберите отдельный лист или экспорт схемы.");
  const ext=file.name.split(".").at(-1).toLowerCase();
  if (!["pdf","jpg","jpeg","png"].includes(ext)) throw new Error("Выберите PDF, JPG или PNG.");
  const type=ext==="pdf"?"pdf":"image";
  const id=crypto.randomUUID();
  let data={ id,type,name:file.name,pages:1,page:1,suggested:1,matched:false,labels:null };
  if (type==="pdf") {
    const pdf=await inspectPdf(file);
    data={...data,pages:pdf.numPages,...await suggestSheet(pdf)};
    data.page=data.suggested;
    decoded.set(id,pdf);
  } else {
    const bitmap=await createImageBitmap(file);
    bitmap.close();
  }
  await source(id,file);
  return data;
}
async function produce(meta) {
  const blob=await source(meta.id);
  if (!blob) throw new Error("Исходный файл доступен в браузере, где его открывали.");
  if (meta.type==="image") {
    const bitmap=await createImageBitmap(blob);
    const preview={ url:URL.createObjectURL(blob),width:bitmap.width,height:bitmap.height };
    bitmap.close();
    return preview;
  }
  const pdf=decoded.get(meta.id) ?? await inspectPdf(blob);
  decoded.set(meta.id,pdf);
  const page=await pdf.getPage(meta.page);
  const native=page.getViewport({scale:1});
  const viewport=page.getViewport({scale:Math.min(2,1400/Math.max(native.width,native.height))});
  const canvas=document.createElement("canvas");
  canvas.width=Math.ceil(viewport.width);
  canvas.height=Math.ceil(viewport.height);
  await page.render({canvas, canvasContext:canvas.getContext("2d"),viewport}).promise;
  const bitmap=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
  if (!bitmap) throw new Error("Лист не удалось показать. Выберите другой.");
  return { url:URL.createObjectURL(bitmap),width:canvas.width,height:canvas.height,orientation:page.rotate };
}
export function loadPlanPreview(meta) {
  const key=meta.id+":"+meta.page;
  if (!renderCache.has(key)) {
    if (renderCache.size>=7) {
      const first=renderCache.keys().next().value;
      renderCache.get(first).then(previous=>URL.revokeObjectURL(previous.url),()=>{});
      renderCache.delete(first);
    }
    renderCache.set(key,produce(meta).catch(error=>{ renderCache.delete(key); throw error; }));
  }
  return renderCache.get(key);
}

export async function analyzePlanLocally(meta) {
  const {analyzePixels}=await import("./plan-pilot.mjs");
  const preview=await loadPlanPreview(meta);
  const response=await fetch(preview.url);
  const bitmap=await createImageBitmap(await response.blob());
  const scale=Math.min(1,920/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement("canvas");
  canvas.width=Math.round(bitmap.width*scale);
  canvas.height=Math.round(bitmap.height*scale);
  const context=canvas.getContext("2d",{willReadFrequently:true});
  context.fillStyle="white";
  context.fillRect(0,0,canvas.width,canvas.height);
  context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close();
  let labels=[];
  if(meta.type==="pdf") {
    const page=await decoded.get(meta.id).getPage(meta.page);
    const viewport=page.getViewport({scale:1});
    labels=(await page.getTextContent()).items.filter(item=>item.str?.trim()).map(item=>{
      const [x,y]=viewport.convertToViewportPoint(item.transform[4]+item.width/2,item.transform[5]+item.height/2);
      return {text:item.str,x:x/viewport.width,y:y/viewport.height};
    });
  }
  const pixels=context.getImageData(0,0,canvas.width,canvas.height);
  return {page:meta.page,sourceId:meta.id,width:preview.width,height:preview.height,method:meta.type==="pdf"?
    "Контуры листа и подписи из PDF":"Контуры изображения",zones:analyzePixels(pixels.data,canvas.width,canvas.height,labels)};
}
