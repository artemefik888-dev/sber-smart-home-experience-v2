export const twoRooms = {
  bedroom:[0,0,3.4,3.88],
  living:[3.4,0,3.6,3.88],
  kitchen:[7,0,3.6,3.88],
  bath:[0,3.88,2.28,2.02],
  entry:[2.28,3.88,8.32,2.02],
  utility:[9.3,4.67,1.3,1.23],
};

const width = 1120;
const height = 682;
const transform = (x,y) => [34+x*99,31+y*99];
const percent = (x,y) => {
  const [px,py]=transform(x,y);
  return [(px/width*100).toFixed(2),(py/height*100).toFixed(2)];
};
const rect = (x,y,w,h,fill,options="") =>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+options+'/>';
const line = (x,y,a,b,options="") =>
  '<path d="M'+x+' '+y+'L'+a+' '+b+'" '+options+'/>';
const rounded='rx="5" stroke="#4a4436" stroke-opacity=".21" stroke-width="1"';
const pillow='rx="7" stroke="#837867" stroke-opacity=".29" stroke-width="1"';
const ovals = (x,y,rx,ry,color,options="") =>
  '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+color+'" '+options+'/>';
const figure = (x,y,angle,content) =>
  '<g transform="translate('+x+' '+y+') rotate('+angle+')" class="furniture">'+content+'</g>';
const plant = (x,y,size=1) => '<g transform="translate('+x+' '+y+') scale('+size+')" class="furniture">'+
  ovals(0,0,14,14,"#bda98d",rounded)+ovals(-5,-1,10,5,"#6c8060",'transform="rotate(-26)"')+
  ovals(4,3,10,5,"#546e50",'transform="rotate(28)"')+ovals(-2,-2,5,11,"#7e946c",'transform="rotate(-6)"')+
  ovals(5,-3,5,8,"#91a57f",'transform="rotate(53)"')+'</g>';
const armchair = (x,y,angle) => figure(x,y,angle,
  rect(0,0,60,62,"#8c9b7c",'rx="12"')+rect(8,8,44,48,"#a6b399",'rx="11"')+rect(7,0,47,13,"#64785c",'rx="5"'));
const topWindow = (start,end) => rect(start,-7,end-start,14,"#d4e7e2",'class="iso-window" stroke="#779591" stroke-width="2"')+
  line(start,0,end,0,'stroke="#779591" stroke-width="2"')+
  line((start+end)/2,-7,(start+end)/2,7,'stroke="#6e8c88" stroke-width="2"');
const radiator = (x,y,w) => rect(x,y,w,12,"url(#two-radiator)",'rx="2" stroke="#acaaa0" stroke-width="1"');
const door = (x,y,size,angle) => '<g class="two-door" transform="translate('+x+' '+y+') rotate('+angle+')">'+
  '<path d="M'+size+' 0A'+size+' '+size+' 0 0 0 0 -'+size+'" fill="none" stroke="#735f45" stroke-width="1.75" stroke-opacity=".68"/>'+
  line(0,0,0,-size,'stroke="#987e5f" stroke-width="4" stroke-linecap="round"')+'</g>';
const wall = (x,y,a,b) => line(x,y,a,b,'stroke="#a99d83" stroke-width="16"')+
  line(x,y,a,b,'stroke="#f1e8d7" stroke-width="10"');
const ends = (x,y,a,b) => line(x,y,a,b,'stroke="#6a6d5f" stroke-width="19"')+
  line(x,y,a,b,'stroke="#eeead8" stroke-width="12"');

const furnishings = {
  bedroom: rect(42,31,222,244,"url(#two-rug)",'rx="11"')+
    figure(80,24,0,rect(0,0,154,208,"#8a7b64",rounded)+rect(7,12,140,188,"#f0e8d9",pillow)+
    rect(7,83,140,117,"url(#two-linen)",pillow)+rect(10,71,134,26,"#b1ad90",pillow)+
    rect(14,22,60,42,"#f9f4e8",pillow)+rect(80,22,60,42,"#f9f4e8",pillow)+rect(0,0,154,12,"#887559",rounded))+
    figure(22,46,0,rect(0,0,40,39,"#b49772",rounded)+ovals(20,19,9,9,"#e7dac1",rounded))+
    figure(252,46,0,rect(0,0,42,39,"#b49772",rounded)+ovals(20,19,9,9,"#e7dac1",rounded))+
    figure(14,276,0,rect(0,0,64,91,"#c0ad8d",rounded)+line(3,30,61,30,'stroke="#a29177"')+
      line(3,61,61,61,'stroke="#a29177"'))+plant(301,144),
  living: rect(445,112,207,202,"url(#two-rug)",'rx="12"')+
    figure(368,68,0,rect(0,0,67,215,"#b6a893",'rx="10"')+rect(8,14,52,187,"#eee3cf",'rx="9"')+
      rect(7,9,50,13,"#d0c1a9",pillow)+rect(7,191,50,13,"#d0c1a9",pillow)+
      rect(8,22,15,166,"#bdae96",pillow)+line(24,105,56,105,'stroke="#b9aa90"')+
      rect(27,33,24,27,"#839176",pillow)+rect(30,153,23,27,"#aa8b76",pillow))+
    figure(501,169,17,ovals(31,23,40,24,"url(#two-table)",rounded)+rect(19,11,23,15,"#6c886d",'rx="1"')+
      ovals(43,26,8,8,"#e8dfc8",rounded))+
    armchair(574,68,29)+plant(657,43,1.25)+
    figure(648,188,0,rect(0,0,22,124,"#bca07b",rounded)+rect(1,23,8,78,"#3e4943",'rx="2"')+
      rect(9,45,5,35,"#838b7d",'rx="1"')),
  kitchen: figure(713,14,0,rect(0,0,323,62,"#c7beab",rounded)+rect(0,0,323,54,"#e3ded1",rounded)+
    rect(99,8,60,35,"#8a9994",rounded)+rect(102,11,54,28,"#b3c1b9",'rx="6"')+
    '<path d="M130 6v10h9" fill="none" stroke="#6a8177" stroke-width="3"/>'+
    rect(246,6,58,42,"#454f49",'rx="4"')+
    [[259,17],[290,17],[259,36],[290,36]].map(([x,y])=>ovals(x,y,7,7,"none",'stroke="#8c9790"')).join(""))+
    figure(984,83,0,rect(0,0,52,68,"#dfddcf",rounded)+line(10,33,42,33,'stroke="#a9a797" stroke-width="2"'))+
    figure(810,194,0,[[-19,7],[128,7],[-19,61],[128,61]].map(([x,y])=>
      rect(x,y,30,38,"#8f9f80",'rx="9"')).join("")+rect(0,0,141,108,"url(#two-table)",'rx="21" stroke="#987855"')+
      ovals(70,55,16,16,"#f4efdd",rounded)+ovals(70,55,8,8,"#83946e"))+plant(1020,332,.95),
  bath: figure(13,402,0,rect(0,0,64,161,"#e4e9e3",rounded)+rect(6,8,52,142,"#bbcfc8",'rx="15"')+
    rect(10,14,44,130,"#eff2e9",'rx="14"')+ovals(32,20,3,3,"#849e94"))+
    figure(119,405,0,rect(0,0,77,47,"#adbaa9",rounded)+ovals(38,23,31,15,"#f4f6ec",rounded)+
      ovals(38,23,4,4,"#9baea0"))+
    figure(121,520,0,rect(0,30,34,15,"#edf0e8",rounded)+ovals(17,15,17,22,"#f1f3ec",rounded)+
      ovals(17,14,10,15,"#c5d4c8")),
  entry: figure(562,524,0,rect(0,0,279,44,"#c0ab88",rounded)+
    [61,122,183,244].map(x=>line(x,3,x,41,'stroke="#9a8768"')).join(""))+
    rect(407,477,98,89,"url(#two-rug)",'rx="6"')+
    figure(773,393,0,rect(0,0,121,27,"#a6a08b",rounded)+rect(5,3,112,18,"#cac4a9",'rx="5"')),
  utility: figure(966,487,0,line(0,12,64,12,'stroke="#6c9387" stroke-width="5"')+
    line(0,33,64,33,'stroke="#ab8073" stroke-width="5"')+
    ovals(28,12,8,8,"#e4cf86",rounded)+ovals(36,33,8,8,"#e4cf86",rounded)+rect(7,46,61,22,"#d4d7ca",rounded)),
};

const definitions = '<defs>'+
  '<pattern id="two-wood" width="114" height="34" patternUnits="userSpaceOnUse"><rect width="114" height="34" fill="#dac5a3"/>'+
  '<path d="M0 0h114v17H0z" fill="#ddc9a7"/><path d="M0 17h114M0 34h114M21 0v17M75 17v17" stroke="#bda37b" stroke-width=".8"/>'+
  '<path d="M0 5h77m-47 6h64m-80 13h79m-60 5h43" stroke="#b89a70" stroke-opacity=".35" stroke-width=".7"/></pattern>'+
  '<pattern id="two-stone" width="27" height="27" patternUnits="userSpaceOnUse"><rect width="27" height="27" fill="#cccfbe"/>'+
  '<path d="M0 0h27M0 0v27" stroke="#b5bbab" stroke-width="1"/><path d="M3 22q6-1 9-8t11-10" stroke="#e5e8d9" fill="none"/></pattern>'+
  '<pattern id="two-rug" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#bcb397"/>'+
  '<path d="M0 2h8M0 6h8" stroke="#d9cfb1" stroke-width="1.3"/></pattern>'+
  '<pattern id="two-linen" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#c9c5a8"/>'+
  '<path d="M0 1h5M0 4h5" stroke="#d6d1b6" stroke-width=".65"/></pattern>'+
  '<pattern id="two-radiator" width="7" height="12" patternUnits="userSpaceOnUse"><rect width="7" height="12" fill="#e2e4d6"/><path d="M3 0v12" stroke="#b2b3a4"/></pattern>'+
  '<linearGradient id="two-table" x2="0" y2="1"><stop stop-color="#d2b692"/><stop offset="1" stop-color="#ad8963"/></linearGradient>'+
  '<linearGradient id="two-room-light" x2="0" y2="1"><stop stop-color="#fff3cc" stop-opacity=".38"/><stop offset=".76" stop-color="#fff3cc" stop-opacity="0"/></linearGradient>'+
  '</defs>';
const pixels = room => twoRooms[room].map(n=>99*n);
const surfaces = Object.keys(twoRooms).map(room=>{
  const stone=["bath","utility","kitchen"].includes(room);
  return rect(...pixels(room),stone?"url(#two-stone)":"url(#two-wood)",'data-floor="'+room+'"')+
    (stone?"":rect(...pixels(room),"url(#two-room-light)"));
}).join("");
const structure = [
  [0,0,87,0],[238,0,421,0],[624,0,768,0],[951,0,1049,0],
  [0,-8,0,590],[1049,-8,1049,590],[0,584,411,584],[507,584,1049,584],
].map(points=>ends(...points)).join("")+
  [[337,0,337,384],[693,0,693,384],[0,384,237,384],[322,384,366,384],[454,384,718,384],
    [810,384,1049,384],[226,384,226,471],[226,550,226,584],[922,462,1049,462],[922,462,922,529],[922,577,922,584]]
    .map(points=>wall(...points)).join("")+
  topWindow(87,238)+topWindow(421,624)+topWindow(768,951)+radiator(96,11,130)+radiator(440,11,166)+radiator(781,12,113)+
  door(237,384,85,0)+door(366,384,88,0)+door(718,384,92,0)+door(226,471,79,90)+
  door(922,529,48,90)+door(411,584,96,0)+
  '<path d="M459 635v-26m-7 8 7-8 7 8" fill="none" stroke="#2a5948" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+
  '<text x="470" y="639" fill="#2a5948" font-size="17" font-weight="700" dominant-baseline="middle">Вход</text>';
const contents = Object.values(furnishings).join("");

export const twoLabels = {
  bedroom:[1.45,2.41], living:[5.54,2.22], kitchen:[8.72,1.91],
  bath:[1.20,4.39], entry:[6.96,4.75], utility:[9.89,6.17],
};
const keyAnchors = {
  entry:{door:[5.19,5.79],switch:[4.06,5.29],motion:[5.8,3.95]},
  bedroom:{switch:[3.25,3.67],heat:[2.33,.29]},
  living:{switch:[4.72,3.69],heat:[6.12,.27]},
  kitchen:{water:[8.32,.79],switch:[8.27,3.68]},
  bath:{water:[.96,5.55],switch:[2.10,4.46]},
  utility:{valve:[9.81,4.82]},
};

export function renderTwoPlan(active) {
  const area = twoRooms[active] && rect(...pixels(active),"#7dce9235",'stroke="#38805a" stroke-width="4"');
  return {
    width,height, absolute:percent,
    label(room) { return percent(...twoLabels[room]); },
    keyPoint(room,kind) { const xy=keyAnchors[room]?.[kind]; return xy && percent(...xy); },
    point(room,fx=.5,fy=.5) {
      const [x,y,w,h]=twoRooms[room];
      return percent(x+w*fx,y+h*fy);
    },
    markup:'<svg class="iso-art two-plan-art" viewBox="0 0 '+width+' '+height+
      '" role="img" aria-label="Типовая схема 2-комнатной квартиры. Вход снизу ведёт в прихожую, из неё открываются двери во все помещения.">'+
      definitions+'<g transform="translate(34 31)">'+surfaces+(area||"")+contents+structure+'</g></svg>',
  };
}
