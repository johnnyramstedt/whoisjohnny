// WhoIsJohnny? Nobodies: the machine.
// Every Nobody comes from its number. Same number, same figure, same name. Always.
// Used by the web page (index.html) and by the server code (functions/api).

var HEADS=['#9b9b9b','#e8832a','#18a3a3','#f2c6a0','#2f9e5b','#f3d34a','#e98c7b','#7aa7e8','#c7a3e8','#d9d9d9','#f08fb0','#8fd16a'];
var BODIES=['#a86a3d','#c93c2b','#222222','#e98c7b','#e8832a','#2f9e5b','#2f4fd0','#e8c92a','#18a3a3','#7a3fb0','#111111','#f08fb0'];
var HAIRC=['#1a1a1a','#6b4226','#e8832a','#18a3a3','#f08fb0','#f3d34a','#c93c2b','#2f4fd0'];
var PAPERS=['#fbfaf6','#f6efe0','#e8f1f0','#f4e6ea','#ece9f6','#fdf3c8','#e3eadf'];
var UID=0;
// Christmas Nobodies: numbers from 9001, shown as "X-mas 001" and so on.
// The first 44 (9001-9044) were made by hand. When fewer than 20 are left on the shelf, 20 more arrive
// (the server keeps the highest number and tells the page through setXmasMax).
export var XMAS_FROM=9001, XMAS_TO=9044;
var XMAS_FIRST=9044;
export function setXmasMax(m){ m=+m; if(m>XMAS_TO && m<=9999){ XMAS_TO=m; XC=null; } }
// Some are dressed as Santa, some are snowmen. After the first 44: every sixth new one is a Santa,
// every seventh a snowman (when both, Santa wins).
var SANTAS=[9011,9012,9020,9027,9034,9041], SNOWMEN=[9013,9014,9017,9024,9031,9038,9044];
export function isSanta(n){ return SANTAS.indexOf(n)>=0 || (n>XMAS_FIRST && n<=9999 && (n-XMAS_FIRST)%6===0); }
export function isSnowman(n){ return SNOWMEN.indexOf(n)>=0 || (n>XMAS_FIRST && n<=9999 && (n-XMAS_FIRST)%7===0 && (n-XMAS_FIRST)%6!==0); }
// Set XMAS_ON to false to put the Christmas Nobodies away: not shown and not up for adoption.
// The ones already adopted still show on the Adopted page and the world map, and their own pages still work.
// Set to true to bring them back.
export var XMAS_ON=false;
export function isXmas(n){ return n>=XMAS_FROM && n<=XMAS_TO; }

// ---- Advent calendar --------------------------------------------------------
// X-mas 001-014 are out already. From 1 December one more opens every day at midnight Helsinki time:
// door 1 = X-mas 015 ... door 23 = X-mas 037, and on Christmas Eve (door 24) the last seven come together.
export var ADVENT_YEAR=2026;
// The calendar is switched off for now: every Christmas Nobody is out. Set to true to bring the doors back.
export var ADVENT_ON=false;
export function adventDoor(n){ if(!isXmas(n) || n<9015 || n>XMAS_FIRST) return 0; return Math.min(24, n-9014); }
export function adventDoorNobodies(d){ var out=[]; for(var n=9015;n<=XMAS_FIRST;n++) if(adventDoor(n)===d) out.push(n); return out; }
export function doorOpensAt(d){ return Date.UTC(ADVENT_YEAR,11,d,0,0,0)-2*3600*1000; } // 00:00 in Helsinki (UTC+2 in December)
export function xmasOpenAt(n){ var d=adventDoor(n); return d ? doorOpensAt(d) : 0; }
export function xmasOpen(n, now){ if(!ADVENT_ON) return true; return (now==null?Date.now():now) >= xmasOpenAt(n); }
var XBODIES=['#c93c2b','#2f7a3f','#b8262b','#1f5c33','#ffffff','#c93c2b','#2f7a3f'];
var XPAPERS=['#e8f1f0','#eef3f6','#f4e6ea','#e3eadf','#fbfaf6'];
var XHATS=['santa','antlers','elf','santa','star','santa','elf','antlers','santa','star','santa','santa','top','top',
  'elf','star','top','antlers','santa','santa','elf','antlers','star','top','santa','elf','santa','antlers','star','elf',
  'top','santa','santa','star','antlers','elf','star','top','star','santa','santa','antlers','santa','top'];
// Hat for a Christmas Nobody: from the hand-made list for the first 44, then picked from the number.
function xhat(n){ var i=n-XMAS_FROM; if(i<XHATS.length) return XHATS[i]; if(isSanta(n)) return 'santa';
  return ['santa','antlers','elf','star','top','santa','elf','star'][Math.floor(rng(n*31+7)()*8)]; }
function rng(seed){var a=(seed*2654435761)>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function figure(seed){
  if(isSnowman(seed)) return snowman(seed);
  var r=rng(seed*7919+13);
  var f=function(a,b){return a+r()*(b-a)};
  var pick=function(a){return a[Math.floor(r()*a.length)]};
  var int=function(n){return Math.floor(r()*n)};
  var ink='#1a1a1a',id='f'+(UID++);
  var head=pick(HEADS),body=pick(BODIES),tries=0;
  while(body===head&&tries++<8)body=pick(BODIES);
  var hairC=pick(HAIRC),paper=pick(PAPERS);
  var X=isXmas(seed), xr=rng(seed*31+7);
  if(X){ body=XBODIES[Math.floor(xr()*XBODIES.length)]; if(body===head)body='#2f7a3f'; paper=XPAPERS[Math.floor(xr()*XPAPERS.length)]; }
  var SA=isSanta(seed); if(SA){ body='#c93c2b'; head=['#f2c6a0','#e98c7b'][seed%2]; paper=['#e8f1f0','#eef3f6'][seed%2]; }
  var R=f(36,50),cx=100,cy=f(88,100),shape=int(5);
  var vs=[1,1,1.15,.85,1.05][shape];
  var top=cy-R*vs,btm=cy+R*vs;
  var s='<svg viewBox="0 0 200 266" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Digital figure">';

  /* body */
  if(X){ s+='<g transform="translate(9 22) scale(.91)">'; for(var sn=0;sn<26;sn++) s+='<circle cx="'+(xr()*200).toFixed(1)+'" cy="'+(xr()*262).toFixed(1)+'" r="'+(1.6+xr()*2.6).toFixed(1)+'" fill="#ffffff" stroke="#b9c7d0" stroke-width="1"/>'; }
  var bt=btm-9,bb=238,bw=f(58,96),bshape=int(4),bodyEl,clipEl,pts;
  var cxl=cx-bw/2,cxr=cx+bw/2;
  if(bshape===0)pts=[cx-bw*.4,bt,cx+bw*.4,bt,cx+bw*.55,bb,cx-bw*.55,bb];
  else if(bshape===1)pts=[cxl,bt,cxr,bt,cxr,bb,cxl,bb];
  else if(bshape===3)pts=[cx-bw*.3,bt,cx+bw*.3,bt,cx+bw*.38,bb,cx-bw*.38,bb];
  if(bshape===2){
    var ery=(bb-bt)/2,erx=bw*.62,ecy=bt+ery;
    bodyEl='<ellipse cx="'+cx+'" cy="'+ecy.toFixed(1)+'" rx="'+erx.toFixed(1)+'" ry="'+ery.toFixed(1)+'" fill="'+body+'" stroke="'+ink+'" stroke-width="3"/>';
    clipEl='<ellipse cx="'+cx+'" cy="'+ecy.toFixed(1)+'" rx="'+erx.toFixed(1)+'" ry="'+ery.toFixed(1)+'"/>';
  }else{
    var ps=pts.map(function(v,i){return (i%2?'':'')+v.toFixed(1)}).join(' ');
    var pp='';for(var i=0;i<pts.length;i+=2)pp+=pts[i].toFixed(1)+','+pts[i+1].toFixed(1)+' ';
    bodyEl='<polygon points="'+pp+'" fill="'+body+'" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"/>';
    clipEl='<polygon points="'+pp+'"/>';
  }
  /* legs */
  if(r()>.4){
    var lx=bw*f(.14,.24);
    s+='<path d="M'+(cx-lx)+' '+(bb-4)+' L'+(cx-lx)+' 260 M'+(cx+lx)+' '+(bb-4)+' L'+(cx+lx)+' 260 M'+(cx-lx-9)+' 260 L'+(cx-lx+3)+' 260 M'+(cx+lx-3)+' 260 L'+(cx+lx+9)+' 260" stroke="'+ink+'" stroke-width="4" stroke-linecap="round" fill="none"/>';
  }
  /* arms */
  var arm=int(4),ay=bt+16,ax=bw*.5;
  function limb(x1,y1,x2,y2){return '<path d="M'+x1.toFixed(1)+' '+y1.toFixed(1)+' L'+x2.toFixed(1)+' '+y2.toFixed(1)+'" stroke="'+ink+'" stroke-width="4" stroke-linecap="round"/><circle cx="'+x2.toFixed(1)+'" cy="'+y2.toFixed(1)+'" r="5" fill="'+head+'" stroke="'+ink+'" stroke-width="2.5"/>'}
  if(arm===0)s+=limb(cx-ax,ay,cx-ax-18,ay+46)+limb(cx+ax,ay,cx+ax+18,ay+46);
  else if(arm===1)s+=limb(cx-ax,ay,cx-ax-18,ay+46)+limb(cx+ax,ay,cx+ax+22,ay-26);
  else if(arm===2)s+=limb(cx-ax,ay,cx-ax-20,ay-24)+limb(cx+ax,ay,cx+ax+20,ay-24);
  /* body + pattern */
  s+=bodyEl;
  var pat=int(5); if(SA) pat=0;
  if(pat>0){
    s+='<clipPath id="'+id+'">'+clipEl+'</clipPath><g clip-path="url(#'+id+')" opacity=".42" stroke="'+(r()>.5?'#ffffff':ink)+'" fill="none">';
    if(pat===1){for(var y=bt+8;y<bb;y+=16)s+='<path d="M0 '+y.toFixed(1)+' H200" stroke-width="5"/>'}
    else if(pat===2){for(var y2=bt+10;y2<bb;y2+=16)for(var x2=cx-60+((y2/16|0)%2)*8;x2<cx+60;x2+=16)s+='<circle cx="'+x2.toFixed(1)+'" cy="'+y2.toFixed(1)+'" r="3" fill="#fff" stroke="none"/>'}
    else if(pat===3){for(var k=0;k<6;k++){var yy=bt+10+k*((bb-bt)/6)+r()*5;s+='<path d="M'+(cx-70)+' '+yy.toFixed(1)+' Q '+cx+' '+(yy+14+r()*10).toFixed(1)+' '+(cx+70)+' '+(yy-4).toFixed(1)+'" stroke-width="2"/>'}}
    else{for(var x3=cx-70;x3<cx+70;x3+=14)s+='<path d="M'+x3+' '+bt+' V'+bb+'" stroke-width="5"/>'}
    s+='</g>';
  }
  /* chest extra */
  var ex=int(5);
  if(ex===1){for(var b=0;b<3;b++)s+='<circle cx="'+cx+'" cy="'+(bt+34+b*17)+'" r="3.6" fill="#fff" stroke="'+ink+'" stroke-width="2"/>'}
  else if(ex===2)s+='<polygon points="'+cx+','+(bt+14)+' '+(cx+8)+','+(bt+28)+' '+(cx+5)+','+(bt+62)+' '+cx+','+(bt+68)+' '+(cx-5)+','+(bt+62)+' '+(cx-8)+','+(bt+28)+'" fill="#c93c2b" stroke="'+ink+'" stroke-width="2.4" stroke-linejoin="round"/>';
  else if(ex===3)s+='<polygon points="'+cx+','+(bt+20)+' '+(cx-20)+','+(bt+10)+' '+(cx-20)+','+(bt+30)+' '+cx+','+(bt+20)+' '+(cx+20)+','+(bt+10)+' '+(cx+20)+','+(bt+30)+'" fill="#f3d34a" stroke="'+ink+'" stroke-width="2.4" stroke-linejoin="round"/>';
  else if(ex===4)s+='<rect x="'+(cx+bw*.1)+'" y="'+(bt+34)+'" width="18" height="16" fill="#fff" stroke="'+ink+'" stroke-width="2.4"/>';

  /* santa suit: white trim at the hem, a black belt with a gold buckle */
  if(SA){ s+='<g clip-path="url(#'+id+'c)"><clipPath id="'+id+'c">'+clipEl+'</clipPath><rect x="0" y="'+(bb-18)+'" width="200" height="22" fill="#ffffff" stroke="'+ink+'" stroke-width="3"/><rect x="0" y="'+((bt+bb)/2-6).toFixed(1)+'" width="200" height="13" fill="#1a1a1a"/><path d="M'+cx+' '+(bt+2)+' V'+(bb-18)+'" stroke="#ffffff" stroke-width="9"/></g>';
    s+='<rect x="'+(cx-10)+'" y="'+((bt+bb)/2-9).toFixed(1)+'" width="20" height="19" rx="2" fill="none" stroke="#f3d34a" stroke-width="4"/>'; }
  /* christmas scarf */
  if(X && !SA && xr()<.6){ var sc=['#c93c2b','#f3d34a','#ffffff','#2f7a3f'][Math.floor(xr()*4)]; if(sc===body)sc='#f3d34a';
    s+='<rect x="'+(cx-bw*.42).toFixed(1)+'" y="'+(bt-2).toFixed(1)+'" width="'+(bw*.84).toFixed(1)+'" height="13" rx="5" fill="'+sc+'" stroke="'+ink+'" stroke-width="2.6"/><path d="M'+(cx+bw*.18).toFixed(1)+' '+(bt+8).toFixed(1)+' l6 34 l12 -2 l-5 -32 Z" fill="'+sc+'" stroke="'+ink+'" stroke-width="2.6" stroke-linejoin="round"/>'; }
  /* ears */
  if(int(3)===0){var er0=f(7,11);s+='<circle cx="'+(cx-R*1.02)+'" cy="'+(cy+4)+'" r="'+er0.toFixed(1)+'" fill="'+head+'" stroke="'+ink+'" stroke-width="3"/><circle cx="'+(cx+R*1.02)+'" cy="'+(cy+4)+'" r="'+er0.toFixed(1)+'" fill="'+head+'" stroke="'+ink+'" stroke-width="3"/>'}

  /* hair behind head */
  var hat=r()<.2?pick(['beanie','top','crown']):null;
  if(X) hat=xhat(seed);
  var hair=int(8);
  var hs='stroke="'+ink+'" stroke-width="2.6" stroke-linejoin="round"';
  if(hair===1){
    for(var k1=0;k1<8;k1++){var a1=(-165+k1*(150/7))*Math.PI/180,len=f(16,30),bx1=cx+Math.cos(a1)*R*.98*(shape===3?1.2:shape===2?.8:1),by1=cy+Math.sin(a1)*R*vs*.98;
      var tx1=cx+Math.cos(a1)*(R+len),ty1=cy+Math.sin(a1)*(R*vs+len),px=-Math.sin(a1)*8,py=Math.cos(a1)*8;
      s+='<polygon points="'+(bx1-px).toFixed(1)+','+(by1-py).toFixed(1)+' '+tx1.toFixed(1)+','+ty1.toFixed(1)+' '+(bx1+px).toFixed(1)+','+(by1+py).toFixed(1)+'" fill="'+hairC+'" '+hs+'/>'}
  }else if(hair===2){
    s+='<path d="M'+(cx-R*.92)+' '+(cy-R*.3)+' L'+(cx-R*1.08)+' '+(btm+30)+' M'+(cx+R*.92)+' '+(cy-R*.3)+' L'+(cx+R*1.08)+' '+(btm+30)+'" stroke="'+hairC+'" stroke-width="18" stroke-linecap="round" fill="none"/>';
    s+='<path d="M'+(cx-R*.92)+' '+(cy-R*.3)+' L'+(cx-R*1.08)+' '+(btm+30)+' M'+(cx+R*.92)+' '+(cy-R*.3)+' L'+(cx+R*1.08)+' '+(btm+30)+'" stroke="'+ink+'" stroke-width="2" stroke-linecap="round" fill="none" opacity=".35"/>';
  }else if(hair===3){
    for(var k2=0;k2<7;k2++){var a2=(-170+k2*(160/6))*Math.PI/180;s+='<circle cx="'+(cx+Math.cos(a2)*(R+4)*(shape===3?1.15:shape===2?.8:1)).toFixed(1)+'" cy="'+(cy+Math.sin(a2)*(R*vs+4)).toFixed(1)+'" r="'+f(10,14).toFixed(1)+'" fill="'+hairC+'" '+hs+'/>'}
  }else if(hair===6){
    var mh=f(26,40);s+='<polygon points="'+(cx-10)+','+(top+10)+' '+(cx-14)+','+(top-mh*.5)+' '+(cx-5)+','+(top-mh*.35)+' '+cx+','+(top-mh)+' '+(cx+6)+','+(top-mh*.35)+' '+(cx+14)+','+(top-mh*.55)+' '+(cx+10)+','+(top+10)+'" fill="'+hairC+'" '+hs+'/>';
  }else if(hair===7){
    for(var k3=0;k3<6;k3++){var a3=(-160+k3*(140/5))*Math.PI/180;s+='<path d="M'+(cx+Math.cos(a3)*R*1.02).toFixed(1)+' '+(cy+Math.sin(a3)*R*vs*1.02).toFixed(1)+' L'+(cx+Math.cos(a3)*(R+16)).toFixed(1)+' '+(cy+Math.sin(a3)*(R*vs+16)).toFixed(1)+'" stroke="'+ink+'" stroke-width="3.4" stroke-linecap="round"/>'}
  }

  /* head */
  var n=20,hp='';
  for(var q=0;q<n;q++){
    var a=q/n*Math.PI*2,c=Math.cos(a),sn=Math.sin(a),x,y;
    if(shape===0){x=c*R;y=sn*R}
    else if(shape===1){x=(c<0?-1:1)*Math.pow(Math.abs(c),.5)*R;y=(sn<0?-1:1)*Math.pow(Math.abs(sn),.5)*R}
    else if(shape===2){x=c*R*.8;y=sn*R*1.15}
    else if(shape===3){x=c*R*1.2;y=sn*R*.85}
    else{x=c*R*(1+.12*sn);y=sn*R*(1+.1*sn)}
    hp+=(cx+x+(r()-.5)*4).toFixed(1)+','+(cy+y+(r()-.5)*4).toFixed(1)+' ';
  }
  s+='<polygon points="'+hp+'" fill="'+head+'" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"/>';

  /* hair in front */
  if(hair===4&&!hat){s+='<path d="M'+(cx-R*.98)+' '+(cy-R*.1)+' Q '+(cx-R)+' '+(top-8)+' '+cx+' '+(top-10)+' Q '+(cx+R)+' '+(top-8)+' '+(cx+R*.98)+' '+(cy-R*.1)+' L'+(cx+R*.7)+' '+(cy-R*.45)+' Q '+cx+' '+(cy-R*.7)+' '+(cx-R*.7)+' '+(cy-R*.45)+' Z" fill="'+hairC+'" '+hs+'/>'}
  else if(hair===5&&!hat){s+='<path d="M'+cx+' '+(top+4)+' q -8 -20 8 -26 q 12 4 0 16" stroke="'+hairC+'" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M'+cx+' '+(top+4)+' q -8 -20 8 -26 q 12 4 0 16" stroke="'+ink+'" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".5"/>'}

  /* eyes */
  var et=int(6),ey=cy-R*vs*.12,sp=R*f(.3,.48),erad=f(5.5,10),eyes=[];
  function eye(x,y,rad,white){
    var o='';
    if(white){o+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+rad.toFixed(1)+'" fill="#fff" stroke="'+ink+'" stroke-width="2.4"/>';
      o+='<circle cx="'+(x+(r()-.5)*rad*.7).toFixed(1)+'" cy="'+(y+(r()-.5)*rad*.7).toFixed(1)+'" r="'+(rad*f(.32,.55)).toFixed(1)+'" fill="'+ink+'"/>'}
    else o+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(rad*.55).toFixed(1)+'" fill="'+ink+'"/>';
    return o;
  }
  if(et===0){s+=eye(cx-sp,ey,erad,true)+eye(cx+sp,ey,erad,true);eyes=[[cx-sp,erad],[cx+sp,erad]]}
  else if(et===1){var big=f(12,17);s+=eye(cx,ey,big,true);eyes=[[cx,big]]}
  else if(et===2){var sm=f(4.8,6.5);s+=eye(cx-sp*1.2,ey+3,sm,true)+eye(cx,ey-6,sm,true)+eye(cx+sp*1.2,ey+3,sm,true);eyes=[[cx-sp*1.2,sm],[cx,sm],[cx+sp*1.2,sm]]}
  else if(et===3){s+=eye(cx-sp,ey,erad,false)+eye(cx+sp,ey,erad,false);eyes=[[cx-sp,erad*.6],[cx+sp,erad*.6]]}
  else if(et===4){
    s+=eye(cx-sp,ey,erad,true)+eye(cx+sp,ey,erad,true);
    [cx-sp,cx+sp].forEach(function(x){s+='<path d="M'+(x-erad-1.2).toFixed(1)+' '+ey.toFixed(1)+' A'+(erad+1.2).toFixed(1)+' '+(erad+1.2).toFixed(1)+' 0 0 1 '+(x+erad+1.2).toFixed(1)+' '+ey.toFixed(1)+' Z" fill="'+head+'" stroke="'+ink+'" stroke-width="2.4" stroke-linejoin="round"/>'});
    eyes=[[cx-sp,erad],[cx+sp,erad]];
  }else{var e1=erad*1.5,e2=erad*.7;s+=eye(cx-sp,ey,e1,true)+eye(cx+sp,ey,e2,true);eyes=[[cx-sp,e1],[cx+sp,e2]]}
  /* glasses */
  var gl=false;if((et===0||et===3||et===5)&&r()<.32){gl=true;
    var gt=int(3),gc=r()<.5?ink:'#d12b2b',g1=eyes[0],g2=eyes[1];
    if(gt===1){s+='<rect x="'+(g1[0]-g1[1]-5).toFixed(1)+'" y="'+(ey-g1[1]-5).toFixed(1)+'" width="'+(2*g1[1]+10).toFixed(1)+'" height="'+(2*g1[1]+10).toFixed(1)+'" fill="none" stroke="'+gc+'" stroke-width="3"/><rect x="'+(g2[0]-g2[1]-5).toFixed(1)+'" y="'+(ey-g2[1]-5).toFixed(1)+'" width="'+(2*g2[1]+10).toFixed(1)+'" height="'+(2*g2[1]+10).toFixed(1)+'" fill="none" stroke="'+gc+'" stroke-width="3"/>'}
    else{s+='<circle cx="'+g1[0].toFixed(1)+'" cy="'+ey.toFixed(1)+'" r="'+(g1[1]+5).toFixed(1)+'" fill="none" stroke="'+gc+'" stroke-width="'+(gt===2?4.5:3)+'"/><circle cx="'+g2[0].toFixed(1)+'" cy="'+ey.toFixed(1)+'" r="'+(g2[1]+5).toFixed(1)+'" fill="none" stroke="'+gc+'" stroke-width="'+(gt===2?4.5:3)+'"/>'}
    s+='<path d="M'+(g1[0]+g1[1]+5).toFixed(1)+' '+ey.toFixed(1)+' L'+(g2[0]-g2[1]-5).toFixed(1)+' '+ey.toFixed(1)+'" stroke="'+gc+'" stroke-width="3"/>';
  }
  /* brows */
  var br=int(4);
  if(br>0){eyes.forEach(function(e,i){var bx=e[0],by=ey-e[1]-9,w=e[1]+3;
    if(br===1)s+='<path d="M'+(bx-w)+' '+(by+2)+' Q '+bx+' '+(by-7)+' '+(bx+w)+' '+(by+2)+'" stroke="'+ink+'" stroke-width="3" fill="none" stroke-linecap="round"/>';
    else if(br===2){var d=(i<eyes.length/2)?1:-1;s+='<path d="M'+(bx-w)+' '+(by-d*3)+' L'+(bx+w)+' '+(by+d*5)+'" stroke="'+ink+'" stroke-width="3.2" stroke-linecap="round"/>'}
    else s+='<path d="M'+(bx-w)+' '+by+' L'+(bx+w)+' '+by+'" stroke="'+ink+'" stroke-width="3" stroke-linecap="round"/>'})}
  /* nose */
  var nt=int(4),ny=cy+R*vs*.1;
  if(nt===1)s+='<path d="M'+cx+' '+(ny-6)+' L'+(cx-3)+' '+(ny+7)+' L'+(cx+4)+' '+(ny+7)+'" stroke="'+ink+'" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  else if(nt===2)s+='<circle cx="'+cx+'" cy="'+ny+'" r="3.4" fill="'+ink+'"/>';
  else if(nt===3)s+='<polygon points="'+cx+','+(ny-6)+' '+(cx-6)+','+(ny+6)+' '+(cx+6)+','+(ny+6)+'" fill="#e98c7b" stroke="'+ink+'" stroke-width="2.2" stroke-linejoin="round"/>';
  /* freckles */
  if(r()<.2){for(var fr=0;fr<6;fr++)s+='<circle cx="'+(cx-18+fr*7+r()*3).toFixed(1)+'" cy="'+(ny+3+(fr%2)*5).toFixed(1)+'" r="1.7" fill="'+ink+'" opacity=".6"/>'}
  /* mouth */
  var mt=int(8),my=cy+R*vs*f(.4,.55),mw=R*f(.34,.66);
  var mx1=cx-mw,mx2=cx+mw;
  if(mt===0)s+='<path d="M'+mx1+' '+my+' Q '+cx+' '+(my+mw*.9)+' '+mx2+' '+my+'" stroke="'+ink+'" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
  else if(mt===1)s+='<path d="M'+mx1+' '+my+' L'+mx2+' '+(my+f(-2,3))+'" stroke="'+ink+'" stroke-width="3.2" stroke-linecap="round"/>';
  else if(mt===2){s+='<path d="M'+mx1+' '+my+' Q '+cx+' '+(my+mw*1.3)+' '+mx2+' '+my+' Z" fill="#fff" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"/><path d="M'+(mx1+4)+' '+(my+1.5)+' H'+(mx2-4)+'" stroke="'+ink+'" stroke-width="1.8"/>'}
  else if(mt===3){s+='<path d="M'+mx1+' '+my+' q '+(mw/4)+' -8 '+(mw/2)+' 0 t '+(mw/2)+' 0 t '+(mw/2)+' 0 t '+(mw/2)+' 0" stroke="'+ink+'" stroke-width="3" fill="none" stroke-linecap="round"/>'}
  else if(mt===4)s+='<ellipse cx="'+cx+'" cy="'+(my+2)+'" rx="'+f(4,7).toFixed(1)+'" ry="'+f(5,9).toFixed(1)+'" fill="'+ink+'"/>';
  else if(mt===5)s+='<path d="M'+mx1+' '+(my+8)+' Q '+cx+' '+(my-mw*.7)+' '+mx2+' '+(my+8)+'" stroke="'+ink+'" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
  else if(mt===6){s+='<rect x="'+(cx-7)+'" y="'+(my+4)+'" width="15" height="'+f(11,17).toFixed(1)+'" rx="7" fill="#e86a8a" stroke="'+ink+'" stroke-width="2.4"/><path d="M'+mx1+' '+my+' Q '+cx+' '+(my+mw*.9)+' '+mx2+' '+my+'" stroke="'+ink+'" stroke-width="3.2" fill="none" stroke-linecap="round"/>'}
  else{s+='<path d="M'+mx1+' '+my+' Q '+cx+' '+(my+mw*.9)+' '+mx2+' '+my+'" stroke="'+ink+'" stroke-width="3.2" fill="none" stroke-linecap="round"/><rect x="'+(cx-3.5)+'" y="'+(my+1)+'" width="7" height="8" fill="#fff" stroke="'+ink+'" stroke-width="2"/>'}
  /* santa beard and moustache */
  if(SA){ var bw2=R*.95, by0=cy+R*vs*.05, bp='M'+(cx-bw2)+' '+by0;
    for(var bi=0;bi<=6;bi++){ var bx=cx-bw2+bi*(2*bw2/6), byy=by0+R*.55+Math.sin(bi/6*Math.PI)*R*.75; bp+=' Q '+(bx-bw2/6).toFixed(1)+' '+(byy+10).toFixed(1)+' '+bx.toFixed(1)+' '+byy.toFixed(1); }
    bp+=' L'+(cx+bw2)+' '+by0+' Q '+cx+' '+(by0+14)+' '+(cx-bw2)+' '+by0+' Z';
    s+='<path d="'+bp+'" fill="#ffffff" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"/>';
    var my2=cy+R*vs*.28; s+='<path d="M'+cx+' '+my2+' q -10 -10 -24 -2 q 8 10 24 4 q 16 6 24 -4 q -14 -8 -24 2 Z" fill="#ffffff" stroke="'+ink+'" stroke-width="2.6" stroke-linejoin="round"/>';
    s+='<circle cx="'+cx+'" cy="'+(cy+R*vs*.12)+'" r="6" fill="#e86a6a" stroke="'+ink+'" stroke-width="2.4"/>'; }
  /* cheeks */
  if(r()<.3){s+='<circle cx="'+(cx-R*.62)+'" cy="'+(my-5)+'" r="7" fill="#f06a8a" opacity=".5"/><circle cx="'+(cx+R*.62)+'" cy="'+(my-5)+'" r="7" fill="#f06a8a" opacity=".5"/>'}

  /* hats */
  if(hat==='beanie'){
    var hc=pick(BODIES);s+='<path d="M'+(cx-R*.98)+' '+(top+R*.36)+' Q '+(cx-R*.95)+' '+(top-R*.6)+' '+cx+' '+(top-R*.66)+' Q '+(cx+R*.95)+' '+(top-R*.6)+' '+(cx+R*.98)+' '+(top+R*.36)+' Z" fill="'+hc+'" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"/><rect x="'+(cx-R*1.02)+'" y="'+(top+R*.16)+'" width="'+(R*2.04)+'" height="'+(R*.2)+'" fill="'+hc+'" stroke="'+ink+'" stroke-width="3"/><circle cx="'+cx+'" cy="'+(top-R*.7)+'" r="8" fill="#fff" stroke="'+ink+'" stroke-width="2.6"/>';
  }else if(hat==='top'){
    s+='<rect x="'+(cx-24)+'" y="'+(top-36)+'" width="48" height="40" fill="#1a1a1a" stroke="'+ink+'" stroke-width="3"/><rect x="'+(cx-24)+'" y="'+(top-6)+'" width="48" height="8" fill="#c93c2b"/><rect x="'+(cx-38)+'" y="'+(top+2)+'" width="76" height="8" rx="3" fill="#1a1a1a" stroke="'+ink+'" stroke-width="3"/>';
  }else if(hat==='crown'){
    s+='<polygon points="'+(cx-26)+','+(top+4)+' '+(cx-26)+','+(top-22)+' '+(cx-13)+','+(top-8)+' '+cx+','+(top-26)+' '+(cx+13)+','+(top-8)+' '+(cx+26)+','+(top-22)+' '+(cx+26)+','+(top+4)+'" fill="#f3d34a" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"/>';
  }
  else if(hat==='santa'){
    s+='<path d="M'+(cx-R*.95)+' '+(top+R*.3)+' Q '+(cx-R*.6)+' '+(top-R*1.1)+' '+(cx+R*.25)+' '+(top-R*.95)+' Q '+(cx+R*1.05)+' '+(top-R*.8)+' '+(cx+R*1.3)+' '+(top+R*.15)+' L'+(cx+R*.95)+' '+(top+R*.3)+' Z" fill="#c93c2b" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"/>';
    s+='<rect x="'+(cx-R*1.05)+'" y="'+(top+R*.12)+'" width="'+(R*2.1)+'" height="'+(R*.32)+'" rx="'+(R*.16)+'" fill="#fff" stroke="'+ink+'" stroke-width="3"/><circle cx="'+(cx+R*1.32)+'" cy="'+(top+R*.22)+'" r="10" fill="#fff" stroke="'+ink+'" stroke-width="2.6"/>';
  }else if(hat==='elf'){
    s+='<polygon points="'+(cx-R*.9)+','+(top+R*.3)+' '+(cx+R*.15)+','+(top-R*1.15)+' '+(cx+R*.9)+','+(top+R*.3)+'" fill="#2f7a3f" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"/><rect x="'+(cx-R)+'" y="'+(top+R*.12)+'" width="'+(R*2)+'" height="'+(R*.26)+'" fill="#c93c2b" stroke="'+ink+'" stroke-width="3"/><circle cx="'+(cx+R*.15)+'" cy="'+(top-R*1.38)+'" r="7" fill="#f3d34a" stroke="'+ink+'" stroke-width="2.4"/>';
  }else if(hat==='antlers'){
    var aS='stroke="#7a4a26" stroke-width="6" stroke-linecap="round" fill="none"';
    s+='<path d="M'+(cx-R*.45)+' '+(top+6)+' L'+(cx-R*.75)+' '+(top-34)+' M'+(cx-R*.62)+' '+(top-16)+' L'+(cx-R*1.05)+' '+(top-26)+' M'+(cx-R*.7)+' '+(top-28)+' L'+(cx-R*.42)+' '+(top-44)+'" '+aS+'/>';
    s+='<path d="M'+(cx+R*.45)+' '+(top+6)+' L'+(cx+R*.75)+' '+(top-34)+' M'+(cx+R*.62)+' '+(top-16)+' L'+(cx+R*1.05)+' '+(top-26)+' M'+(cx+R*.7)+' '+(top-28)+' L'+(cx+R*.42)+' '+(top-44)+'" '+aS+'/>';
    s+='<circle cx="'+cx+'" cy="'+(cy+R*vs*.1)+'" r="7" fill="#d12b2b" stroke="'+ink+'" stroke-width="2.4"/>';
  }else if(hat==='star'){
    var st='';for(var si=0;si<10;si++){var sa=-Math.PI/2+si*Math.PI/5,sr=si%2?9:22;st+=(cx+Math.cos(sa)*sr).toFixed(1)+','+(top-20+Math.sin(sa)*sr).toFixed(1)+' '}
    s+='<path d="M'+cx+' '+(top+2)+' V'+(top-6)+'" stroke="'+ink+'" stroke-width="3"/><polygon points="'+st+'" fill="#f3d34a" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"/>';
  }
  if(X) s+='</g>';
  s+='</svg>';
  return {svg:s,paper:paper,traits:{hat:hat,eyes:et,hair:hair,body:bshape,glasses:gl}};
}


// Looks of each snowman. The first two are fixed; the rest are picked from the number.
function snowParams(seed){
  if(seed===9013) return {top:1,coal:1,smile:1,up:1,scarf:'#c93c2b',band:'#c93c2b',paper:'#e8f1f0'};
  if(seed===9014) return {top:0,coal:0,smile:0,up:0,scarf:'#2f4fd0',paper:'#eef3f6'};
  var r=rng(seed*97+3), pk=function(a){return a[Math.floor(r()*a.length)]};
  var top=r()<.5, coal=r()<.5, smile=r()<.6, up=r()<.5;
  var scarf=pk(['#c93c2b','#2f4fd0','#2f7a3f','#f3d34a','#e8832a','#8a4fc2']);
  return {top:top,coal:coal,smile:smile,up:up,scarf:scarf,band:scarf==='#f3d34a'?'#c93c2b':scarf,paper:pk(XPAPERS)};
}

// A snowman: three snowballs, coal eyes, a carrot nose, a top hat, a scarf, stick arms.
function snowman(seed){
  var xr=rng(seed*31+7), ink='#1a1a1a', W='#ffffff';
  var P=snowParams(seed), scarf=P.scarf, paper=P.paper;
  var s='<svg viewBox="0 0 200 266" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Digital figure">';
  s+='<g transform="translate(9 22) scale(.91)">';
  for(var sn=0;sn<26;sn++) s+='<circle cx="'+(xr()*200).toFixed(1)+'" cy="'+(xr()*262).toFixed(1)+'" r="'+(1.6+xr()*2.6).toFixed(1)+'" fill="#ffffff" stroke="#b9c7d0" stroke-width="1"/>';
  var st='stroke="'+ink+'" stroke-width="3"';
  /* stick arms */
  var aS='stroke="#7a4a26" stroke-width="5" stroke-linecap="round" fill="none"';
  if(P.up) s+='<path d="M62 150 L22 128 M36 136 L30 118 M138 150 L178 128 M164 136 L170 118" '+aS+'/>';
  else s+='<path d="M62 152 L24 170 M38 163 L26 152 M138 150 L176 112 M160 128 L176 128" '+aS+'/>';
  /* snowballs */
  s+='<ellipse cx="100" cy="214" rx="56" ry="44" fill="'+W+'" '+st+'/>';
  s+='<ellipse cx="100" cy="150" rx="42" ry="36" fill="'+W+'" '+st+'/>';
  s+='<circle cx="100" cy="88" r="34" fill="'+W+'" '+st+'/>';
  /* coal buttons */
  [138,156,174,198,222].forEach(function(y){ s+='<circle cx="100" cy="'+y+'" r="4.6" fill="'+ink+'"/>'; });
  /* scarf */
  s+='<rect x="64" y="112" width="72" height="14" rx="6" fill="'+scarf+'" '+st+' stroke-linejoin="round"/><path d="M118 122 l4 36 l13 -2 l-5 -34 Z" fill="'+scarf+'" '+st+' stroke-linejoin="round"/>';
  /* face */
  if(P.coal){ s+='<circle cx="88" cy="80" r="4.6" fill="'+ink+'"/><circle cx="112" cy="80" r="4.6" fill="'+ink+'"/>'; }
  else { s+='<circle cx="88" cy="80" r="8" fill="#fff" stroke="'+ink+'" stroke-width="2.4"/><circle cx="90" cy="81" r="3.6" fill="'+ink+'"/><circle cx="112" cy="80" r="8" fill="#fff" stroke="'+ink+'" stroke-width="2.4"/><circle cx="114" cy="81" r="3.6" fill="'+ink+'"/>'; }
  s+='<polygon points="100,88 132,95 100,98" fill="#e8832a" stroke="'+ink+'" stroke-width="2.4" stroke-linejoin="round"/>';
  if(P.smile) [84,92,100,108,116].forEach(function(x,i){ s+='<circle cx="'+x+'" cy="'+(106+Math.abs(i-2)*-1.6+3).toFixed(1)+'" r="2.4" fill="'+ink+'"/>'; });
  else s+='<path d="M88 108 L112 107" stroke="'+ink+'" stroke-width="3.2" stroke-linecap="round"/>';
  /* hat */
  if(P.top) s+='<rect x="76" y="20" width="48" height="40" fill="#1a1a1a" '+st+'/><rect x="76" y="50" width="48" height="8" fill="'+P.band+'"/><rect x="62" y="56" width="76" height="9" rx="3" fill="#1a1a1a" '+st+'/>';
  else s+='<path d="M68 68 Q 70 30 100 28 Q 130 30 132 68 Z" fill="'+scarf+'" '+st+' stroke-linejoin="round"/><rect x="64" y="60" width="72" height="12" fill="'+scarf+'" '+st+'/><circle cx="100" cy="26" r="8" fill="#fff" stroke="'+ink+'" stroke-width="2.6"/>';
  s+='</g></svg>';
  return {svg:s,paper:paper,traits:{hat:P.top?'top':'beanie',eyes:P.coal?3:0,hair:0,body:2,glasses:false,snowman:true}};
}

// ---- Names ---------------------------------------------------------------
// Invented names, built from syllables. Each number gets its own name.
var ON=['b','d','f','g','k','l','m','n','p','r','s','t','v','z','j','h','w'];
var VO=['a','e','i','o','u'];
var MID=['b','d','g','k','l','m','n','p','r','s','t','v','z','bb','dd','gg','kk','ll','mm','nn','pp','tt','zz','nk','mp','nd','lk','rt','sk','nt'];
var EN=['','n','k','s','l','p','t','m'];
var NM=ON.length*VO.length*MID.length*VO.length*EN.length, NA=48271;
var BAD=['fuk','fuc','kak','nig','neg','cum','dik','dic','fag','pis','kun','sex','tit','nazi','put','merd','pask','kus','fitt','kuk','pen','kaka','poo','pee','anal','rap','gay','jap','nik','kok','pip','vit','kil','dum','sat','pak','haram','mut','ass','bum','gip','kik','label','bak','desi','hitl','pot','lul','huor','hor','pim','pud','muj','pic','bit','dil','tet','tum','vag','jiz','wan','nonk','dodd','tamp','pute','hure','fot','dong','nob','papp','mamm','bab','sus','pus','tak','mus','lol'];
function okName(s){ s=s.toLowerCase(); for(var k=0;k<BAD.length;k++) if(s.indexOf(BAD[k])>=0) return false; return true; }
function cap(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
function name2(i){ var e=EN[i%EN.length]; i=Math.floor(i/EN.length); var v2=VO[i%5]; i=Math.floor(i/5); var m=MID[i%MID.length]; i=Math.floor(i/MID.length); var v1=VO[i%5]; i=Math.floor(i/5); return cap(ON[i%ON.length]+v1+m+v2+e); }
function name3(i){ var v3=VO[i%5]; i=Math.floor(i/5); var m2=MID[i%MID.length]; i=Math.floor(i/MID.length); var v2=VO[i%5]; i=Math.floor(i/5); var m=MID[i%MID.length]; i=Math.floor(i/MID.length); var v1=VO[i%5]; i=Math.floor(i/5); return cap(ON[i%ON.length]+v1+m+v2+m2+v3); }
export function nameOf(n){
  var i=((n*NA)+12345)%NM, s=name2(i);
  if(okName(s)) return s;
  for(var t=0;t<13;t++){ s=name3(i+NM*t); if(okName(s)) return s; }
  return s;
}
export function pad(n){ return String(n).padStart(3,'0'); }
export function label(n){ return isXmas(n) ? 'X-mas '+pad(n-XMAS_FROM+1) : 'No. '+pad(n); }

// ---- Traits and rarity ---------------------------------------------------
// "1 in N" = how often the trait turned up among 3000 test Nobodies.
var RAR={"h:Mohawk":10,"e:Sleepy eyes":6,"e:Odd eyes":6,"h:Bowl cut":10,"h:Top hat":14,"h:Bristles":10,"e:Cyclops":6,"h:Bald":10,"e:Two eyes":6,"h:Long hair":11,"e:Dot eyes":6,"g:Glasses":6,"h:Spikes":10,"h:Beanie":15,"h:Curls":10,"e:Three eyes":6,"h:Crown":14,"h:Curl":10};
var HAIRN=['Bald','Spikes','Long hair','Curls','Bowl cut','Curl','Mohawk','Bristles'];
var HATN={crown:'Crown',top:'Top hat',beanie:'Beanie',santa:'Santa hat',elf:'Elf hat',antlers:'Antlers',star:'Star'};
var XN=0, XC=null;
function xodds(key){
  if(!XC){ XC={}; XN=XMAS_TO-XMAS_FROM+1;
    for(var n=XMAS_FROM;n<=XMAS_TO;n++){ var k;
      if(isSnowman(n)){ XC.snowman=(XC.snowman||0)+1; k='sm:'+(snowParams(n).top?'top':'beanie'); }
      else if(isSanta(n)){ XC.santasuit=(XC.santasuit||0)+1; continue; }
      else k=xhat(n);
      XC[k]=(XC[k]||0)+1; } }
  return (XC[key]||0)+' of '+XN;
}
var EYEN=['Two eyes','Cyclops','Three eyes','Dot eyes','Sleepy eyes','Odd eyes'];
export function traitsOf(n){
  var t=figure(n).traits, h=t.hat?HATN[t.hat]:HAIRN[t.hair];
  if(isSnowman(n)) return [{label:'Christmas edition',text:'1 of '+(XMAS_TO-XMAS_FROM+1)},{label:'Snowman',text:xodds('snowman')},{label:h,text:xodds('sm:'+t.hat)}];
  if(isSanta(n)) return [{label:'Christmas edition',text:'1 of '+(XMAS_TO-XMAS_FROM+1)},{label:'Santa suit',text:xodds('santasuit')},{label:EYEN[t.eyes],odds:RAR['e:'+EYEN[t.eyes]]}];
  if(isXmas(n)){ var xo=[{label:'Christmas edition',text:'1 of '+(XMAS_TO-XMAS_FROM+1)},{label:h,text:xodds(t.hat)},{label:EYEN[t.eyes],odds:RAR['e:'+EYEN[t.eyes]]}]; if(t.glasses) xo.push({label:'Glasses',odds:RAR['g:Glasses']}); return xo; }
  var out=[{label:h,odds:RAR['h:'+h]},{label:EYEN[t.eyes],odds:RAR['e:'+EYEN[t.eyes]]}];
  if(t.glasses) out.push({label:'Glasses',odds:RAR['g:Glasses']});
  return out;
}

// ---- One Nobody ----------------------------------------------------------
var CACHE={};
export function nobody(n){
  if(!CACHE[n]){ var f=figure(n); CACHE[n]={no:n,num:pad(n),label:label(n),xmas:isXmas(n),name:nameOf(n),svg:f.svg,paper:f.paper,src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(f.svg)}; }
  return CACHE[n];
}

// ---- Cities for the world map ---------------------------------------------
// [city, country, latitude, longitude]. A city not on this list is still kept, it just gets no dot.
export var CITIES=[['Helsinki','Finland',60.17,24.94],['Porvoo','Finland',60.39,25.66],['Turku','Finland',60.45,22.27],['Tampere','Finland',61.5,23.76],['Stockholm','Sweden',59.33,18.07],['Gothenburg','Sweden',57.71,11.97],['Oslo','Norway',59.91,10.75],['Copenhagen','Denmark',55.68,12.57],['Tallinn','Estonia',59.44,24.75],['Berlin','Germany',52.52,13.4],['Hamburg','Germany',53.55,9.99],['Amsterdam','Netherlands',52.37,4.9],['London','United Kingdom',51.51,-0.13],['Paris','France',48.86,2.35],['Madrid','Spain',40.42,-3.7],['Barcelona','Spain',41.39,2.17],['Lisbon','Portugal',38.72,-9.14],['Rome','Italy',41.9,12.5],['Milan','Italy',45.46,9.19],['Vienna','Austria',48.21,16.37],['Zurich','Switzerland',47.38,8.54],['Warsaw','Poland',52.23,21.01],['Prague','Czechia',50.08,14.44],['Athens','Greece',37.98,23.73],['Istanbul','Turkey',41.01,28.98],['Dubai','UAE',25.2,55.27],['Mumbai','India',19.08,72.88],['Singapore','Singapore',1.35,103.82],['Hong Kong','China',22.32,114.17],['Shanghai','China',31.23,121.47],['Seoul','South Korea',37.57,126.98],['Tokyo','Japan',35.68,139.69],['Osaka','Japan',34.69,135.5],['Sydney','Australia',-33.87,151.21],['Melbourne','Australia',-37.81,144.96],['Auckland','New Zealand',-36.85,174.76],['Cape Town','South Africa',-33.92,18.42],['Lagos','Nigeria',6.52,3.38],['Nairobi','Kenya',-1.29,36.82],['Cairo','Egypt',30.04,31.24],['New York','USA',40.71,-74.01],['Los Angeles','USA',34.05,-118.24],['San Francisco','USA',37.77,-122.42],['Chicago','USA',41.88,-87.63],['Austin','USA',30.27,-97.74],['Toronto','Canada',43.65,-79.38],['Vancouver','Canada',49.28,-123.12],['Mexico City','Mexico',19.43,-99.13],['São Paulo','Brazil',-23.55,-46.63],['Buenos Aires','Argentina',-34.6,-58.38],['Reykjavík','Iceland',64.15,-21.94],['Espoo','Finland',60.21,24.66],['Vantaa','Finland',60.29,25.04],['Oulu','Finland',65.01,25.47],['Vaasa','Finland',63.1,21.62],['Jyväskylä','Finland',62.24,25.75],['Kuopio','Finland',62.89,27.68],['Lahti','Finland',60.98,25.66],['Malmö','Sweden',55.6,13.0],['Uppsala','Sweden',59.86,17.64],['Bergen','Norway',60.39,5.32],['Riga','Latvia',56.95,24.11],['Vilnius','Lithuania',54.69,25.28],['Dublin','Ireland',53.35,-6.26],['Edinburgh','United Kingdom',55.95,-3.19],['Manchester','United Kingdom',53.48,-2.24],['Brussels','Belgium',50.85,4.35],['Munich','Germany',48.14,11.58],['Budapest','Hungary',47.5,19.04],['Kyiv','Ukraine',50.45,30.52],['Bucharest','Romania',44.43,26.1],['Johannesburg','South Africa',-26.2,28.05],['Accra','Ghana',5.6,-0.19],['Delhi','India',28.61,77.21],['Bangalore','India',12.97,77.59],['Bangkok','Thailand',13.76,100.5],['Jakarta','Indonesia',-6.2,106.85],['Manila','Philippines',14.6,120.98],['Beijing','China',39.9,116.4],['Taipei','Taiwan',25.03,121.57],['Ho Chi Minh City','Vietnam',10.82,106.63],['Tel Aviv','Israel',32.09,34.78],['Rio de Janeiro','Brazil',-22.91,-43.17],['Bogotá','Colombia',4.71,-74.07],['Lima','Peru',-12.05,-77.04],['Santiago','Chile',-33.45,-70.67],['Montreal','Canada',45.5,-73.57],['Miami','USA',25.76,-80.19],['Seattle','USA',47.61,-122.33],['Boston','USA',42.36,-71.06],['Brisbane','Australia',-27.47,153.03],['Perth','Australia',-31.95,115.86],['Wellington','New Zealand',-41.29,174.78],['Bracebridge, Ontario','Canada',45.04,-79.31]];
// Finnish towns with both a Finnish and a Swedish name: [Finnish, Swedish, lat, lon].
// Both names land on the same dot and the same line: "Helsinki / Helsingfors".
var FI_SV=[['Helsinki','Helsingfors',60.17,24.94],['Espoo','Esbo',60.21,24.66],['Vantaa','Vanda',60.29,25.04],['Turku','Åbo',60.45,22.27],
 ['Tampere','Tammerfors',61.5,23.76],['Oulu','Uleåborg',65.01,25.47],['Vaasa','Vasa',63.1,21.62],['Porvoo','Borgå',60.39,25.66],['Lahti','Lahtis',60.98,25.66],
 ['Lappeenranta','Villmanstrand',61.06,28.19],['Pori','Björneborg',61.49,21.8],['Kokkola','Karleby',63.84,23.13],['Pietarsaari','Jakobstad',63.67,22.7],
 ['Hämeenlinna','Tavastehus',60.99,24.46],['Lohja','Lojo',60.25,24.07],['Kirkkonummi','Kyrkslätt',60.12,24.44],['Sipoo','Sibbo',60.38,25.27],
 ['Kauniainen','Grankulla',60.21,24.73],['Raasepori','Raseborg',60.0,23.43],['Tammisaari','Ekenäs',59.97,23.44],['Hanko','Hangö',59.83,22.95],
 ['Loviisa','Lovisa',60.46,26.23],['Naantali','Nådendal',60.47,22.03],['Parainen','Pargas',60.3,22.3],['Kaarina','S:t Karins',60.41,22.37],
 ['Rauma','Raumo',61.13,21.51],['Uusikaupunki','Nystad',60.8,21.41],['Maarianhamina','Mariehamn',60.1,19.94],['Tornio','Torneå',65.85,24.15],
 ['Kristiinankaupunki','Kristinestad',62.27,21.38],['Närpiö','Närpes',62.47,21.34],['Mikkeli','S:t Michel',61.69,27.27],['Savonlinna','Nyslott',61.87,28.88],
 ['Hyvinkää','Hyvinge',60.63,24.86],['Järvenpää','Träskända',60.47,25.09],['Kerava','Kervo',60.4,25.1],['Tuusula','Tusby',60.4,24.99],
 ['Mustasaari','Korsholm',63.11,21.68],['Kemi','Kemi',65.74,24.56],['Rovaniemi','Rovaniemi',66.5,25.73],['Joensuu','Joensuu',62.6,29.76]];
var SV_OF={};
FI_SV.forEach(function(r){ if(r[1]!==r[0]) SV_OF[r[0]]=r[1]; if(!CITIES.some(function(c){return c[0]===r[0];})) CITIES.push([r[0],'Finland',r[2],r[3]]); });
// Other names people write for cities in the list (Swedish, local spellings).
var CITY_ALIAS={'borga':'Porvoo','abo':'Turku','jyvaskyla':'Jyväskylä','göteborg':'Gothenburg','goteborg':'Gothenburg','köpenhamn':'Copenhagen','københavn':'Copenhagen','lissabon':'Lisbon','rom':'Rome','wien':'Vienna','zürich':'Zurich','prag':'Prague','warszawa':'Warsaw','bryssel':'Brussels','münchen':'Munich','new york city':'New York','nyc':'New York','la':'Los Angeles','reykjavik':'Reykjavík','montréal':'Montreal','sao paulo':'São Paulo'};
FI_SV.forEach(function(r){ CITY_ALIAS[r[1].toLowerCase()]=r[0]; });
// The one name a city is shown under, whichever way it was written: "Helsinki / Helsingfors", "Bracebridge, Ontario".
export function cityLabel(name){ var r=cityRow(name); if(r) return SV_OF[r[0]] ? r[0]+' / '+SV_OF[r[0]] : r[0];
  var t=String(name||'').trim().replace(/\s+/g,' '); return t.charAt(0).toUpperCase()+t.slice(1); }
export function cityRow(name){ var k=String(name||'').trim().replace(/\s+/g,' ').toLowerCase(); if(CITY_ALIAS[k]) k=CITY_ALIAS[k].toLowerCase(); for(var i=0;i<CITIES.length;i++) if(CITIES[i][0].toLowerCase()===k) return CITIES[i]; return null; }

// ---- World map (drawn from public-domain Natural Earth data) --------------
export var MAP_SVG='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="394" viewBox="0 0 1000 394.4"><path d="M334,456L334,457L333,458L327,458L321,458L317,457L317,457L316,456L322,456L328,457L330,456L332,454ZM58,454L52,454L49,454L47,452L47,452L45,452L47,451L52,451L55,452L57,453ZM374,450L378,451L379,453L380,454L380,456L375,456L371,457L366,458L360,458L353,458L350,457L350,456L356,455L358,454L360,453L361,452L363,451L365,450L366,450L370,450ZM163,438L167,438L170,437L169,438L166,439L162,439L159,438L160,437ZM151,437L155,438L154,438L150,438L146,437L148,437ZM225,433L228,434L231,433L233,435L231,434L227,435L224,434L220,435L217,434L216,433L217,432L221,433ZM310,430L310,432L310,433L309,434L306,434L302,435L299,435L300,434L297,434L294,434L292,434L292,432L295,431L296,431L300,431L301,430L301,429L301,426L302,425L305,425L306,426L307,427L308,428L309,429ZM0,469L0,469L0,469L0,469L3,467L8,468L8,468L9,468L10,467L10,467L11,467L11,467L12,467L16,468L19,467L20,467L28,466L30,467L32,467L36,468L44,469L50,470L61,470L69,470L81,470L87,471L95,470L102,470L103,468L92,468L83,467L81,466L73,466L74,464L75,463L76,462L75,461L71,460L69,459L64,459L71,459L78,458L82,459L86,458L91,457L93,456L92,455L89,454L85,454L79,454L74,453L68,453L67,452L63,451L61,450L60,447L61,447L64,448L68,448L73,447L75,449L80,448L83,448L87,447L90,446L94,446L94,445L93,444L94,443L97,442L99,443L103,443L106,442L110,442L114,442L118,441L121,440L124,440L126,440L128,440L133,440L136,440L140,440L144,440L148,440L152,440L156,440L160,440L164,440L167,440L170,439L174,439L177,440L180,439L183,438L185,439L186,440L188,441L191,440L194,441L198,441L201,442L205,442L209,442L213,442L217,442L220,442L222,441L220,440L219,439L215,439L214,438L213,437L212,435L214,435L218,436L221,435L225,436L227,437L229,438L232,438L236,437L240,437L243,436L246,437L250,437L252,435L254,436L258,437L261,436L263,437L267,438L270,438L274,438L276,437L277,436L280,438L284,437L286,438L288,439L292,438L295,438L298,437L301,437L305,436L308,436L311,436L313,435L314,433L313,432L312,431L311,430L310,429L310,428L310,427L310,426L311,425L312,424L313,423L312,421L312,420L313,419L315,418L316,417L318,416L321,416L322,414L323,414L325,413L328,413L329,412L331,411L334,411L336,410L337,409L339,409L341,410L340,411L337,412L336,412L334,412L332,412L330,413L328,413L326,414L326,415L326,416L327,417L326,418L323,418L321,419L320,420L318,421L318,422L318,423L320,424L322,425L324,426L326,427L326,428L327,429L328,430L329,431L330,433L330,434L330,435L331,436L331,438L330,439L328,440L324,440L323,441L321,442L317,443L313,444L310,444L306,445L304,446L299,446L294,446L290,446L285,446L286,448L290,448L294,449L295,450L292,451L288,450L284,451L283,452L283,453L286,454L287,455L291,456L296,457L302,457L306,458L310,459L317,460L324,460L329,461L334,462L337,463L338,464L342,464L346,463L351,462L357,461L362,460L369,460L375,461L381,461L383,460L387,459L394,459L399,459L404,458L410,458L416,457L421,456L419,456L418,454L418,454L412,454L406,454L401,454L400,453L401,451L402,450L406,450L410,449L414,448L417,447L420,446L424,446L427,445L429,445L434,445L438,445L441,444L444,444L447,443L451,442L454,441L456,440L457,439L454,438L455,437L457,436L460,436L463,435L466,434L468,433L469,432L471,431L475,431L476,432L479,432L480,431L481,430L484,431L485,432L488,432L492,431L495,431L498,431L499,432L502,431L505,431L508,430L511,430L514,429L517,429L520,428L522,427L524,428L526,428L528,429L530,430L533,430L534,428L537,428L541,428L542,429L544,428L547,428L550,427L553,427L556,428L560,428L561,429L563,430L566,429L569,429L572,429L575,429L578,429L581,428L583,428L586,427L589,427L591,426L592,424L594,424L597,424L598,425L600,426L603,425L605,426L607,427L610,426L611,425L614,425L616,424L619,424L622,423L625,422L627,422L629,421L632,421L634,420L636,420L639,420L641,419L642,418L644,417L646,417L649,416L651,416L654,416L656,416L659,417L659,418L661,419L663,420L666,420L668,421L671,422L673,422L676,422L678,420L680,421L683,421L686,422L688,422L691,422L694,425L694,426L693,427L690,428L688,429L689,430L692,430L691,431L690,432L689,433L691,434L694,434L697,434L699,432L700,431L701,430L703,430L704,429L705,427L707,427L710,427L713,427L716,426L717,425L718,424L720,423L722,422L725,422L726,421L728,420L730,420L733,420L735,420L738,420L741,420L743,419L744,417L745,418L747,419L749,420L752,420L754,420L757,420L760,420L762,420L764,420L766,420L768,420L772,420L774,420L777,420L779,419L780,418L782,418L786,415L787,416L790,416L791,418L795,419L798,419L800,419L803,419L806,419L808,418L810,417L813,417L816,416L818,417L819,418L821,419L824,418L826,419L829,420L833,420L836,420L838,419L840,418L842,418L845,418L848,419L850,418L853,418L855,418L858,419L860,418L863,418L866,418L869,418L872,417L874,417L875,416L875,415L877,416L877,417L878,418L879,419L882,419L885,419L889,419L891,419L895,419L897,419L901,419L904,419L906,420L906,421L907,422L910,422L913,423L917,424L921,424L924,425L927,425L928,424L931,424L933,425L936,426L939,426L942,427L944,428L947,428L949,429L952,430L955,430L958,430L961,430L965,430L968,430L971,431L974,432L976,432L975,434L974,434L972,436L972,437L970,438L967,438L965,439L961,440L960,441L958,442L956,443L955,444L954,445L954,446L954,447L956,448L956,450L958,450L963,451L964,452L959,452L955,453L949,453L947,455L946,456L945,457L944,458L948,459L949,460L951,461L955,462L959,463L963,464L969,465L970,466L978,467L979,467L981,468L989,467L995,468L1000,469L1000,483L500,483L0,483ZM312,383L315,384L319,385L318,387L315,387L314,386L313,387L311,388L308,387L306,387L303,386L299,385L296,383L293,380L295,381L299,382L302,384L304,382L305,380L307,379L309,380L310,381ZM337,375L340,376L339,378L335,378L334,377L331,379L330,377L333,376L336,376ZM695,371L691,372L691,370L691,369L691,368L693,369L696,370L696,370ZM904,347L906,348L908,347L910,347L912,347L912,350L911,351L911,353L910,353L908,354L907,354L906,354L904,352L904,350L902,348L902,346ZM981,347L981,348L983,347L984,348L984,349L983,351L981,353L980,354L981,355L979,355L976,356L976,358L974,361L972,362L970,363L968,363L966,362L963,362L962,361L964,359L968,356L969,355L971,354L974,353L975,351L976,349L978,349L978,347L980,346ZM985,334L987,337L987,335L988,336L989,338L991,338L993,339L994,338L996,338L995,340L994,342L992,342L992,343L992,344L991,345L990,346L989,348L987,349L986,348L985,348L987,346L986,344L983,343L983,342L985,341L985,339L985,337L984,335L984,335L983,334L981,331L980,329L980,329L982,330L984,331ZM964,295L963,296L962,295L960,294L958,292L956,290L956,289L957,289L958,290L960,291L960,292L963,294ZM995,281L996,282L996,284L994,284L993,284L992,282L994,282L995,282ZM1000,279L998,280L996,280L996,280L997,279L998,279L1000,278L1000,279ZM0,278L0,278L0,278L0,279L0,279L0,279L0,279L0,278ZM966,279L965,279L964,278L964,277ZM964,275L965,277L964,277L963,277L963,276L963,274ZM639,271L639,274L640,276L640,277L639,278L638,276L638,277L638,279L638,280L637,281L637,283L636,286L635,290L633,296L632,299L631,303L628,303L626,304L624,304L622,303L622,301L621,299L620,297L620,295L621,292L622,292L622,291L623,289L624,287L623,286L622,284L622,282L623,280L623,278L625,278L626,278L627,277L629,277L630,276L632,274L633,272L633,271L634,272L636,270L636,268L637,267L638,268L638,269ZM899,272L900,274L902,273L902,274L904,275L904,276L904,278L904,280L905,280L906,283L906,284L907,286L910,287L912,289L913,290L913,291L915,292L916,295L917,295L918,296L919,296L919,298L921,300L922,301L924,304L925,306L925,307L925,309L926,311L926,314L926,315L925,318L925,319L925,321L923,324L921,325L920,327L919,329L919,331L918,332L917,334L916,336L917,337L915,338L912,338L909,339L908,340L906,342L904,340L902,340L903,338L901,339L899,341L896,340L895,340L893,340L891,339L889,337L888,335L888,334L886,332L884,332L884,331L884,329L882,331L880,331L882,330L882,328L883,327L883,325L880,327L879,328L878,330L876,329L876,328L874,326L872,324L873,324L869,322L867,322L865,321L860,321L856,322L853,323L850,323L847,324L845,325L844,326L843,327L841,328L839,328L837,327L835,328L833,328L831,329L830,329L829,330L828,331L826,331L824,331L821,329L820,328L820,327L821,326L821,326L821,325L822,323L821,321L820,318L819,317L820,315L818,313L818,312L817,311L817,309L815,307L815,306L816,307L815,304L816,305L817,306L817,305L816,303L816,302L815,301L815,299L816,299L816,297L816,296L817,294L817,296L818,294L821,293L822,292L824,291L825,291L826,291L828,290L830,290L830,289L831,289L833,289L836,288L837,287L838,285L840,284L840,283L840,281L842,279L843,281L844,281L843,279L844,278L845,279L845,276L847,275L848,274L849,274L849,273L850,273L850,272L852,272L853,272L855,273L856,275L858,275L860,275L859,273L861,271L862,270L862,270L863,268L864,267L866,268L868,267L868,266L866,265L868,264L869,265L871,266L873,267L874,266L876,267L877,266L878,267L879,266L880,268L880,269L879,270L878,270L878,271L877,273L876,274L876,275L878,276L881,277L882,278L884,280L885,280L886,281L887,282L889,282L891,282L892,280L892,279L893,277L894,275L893,274L893,273L893,271L893,269L894,269L894,268L894,266L895,265L895,264L896,263L897,264L897,266L898,266L898,268L899,269L899,270ZM950,262L951,263L949,263L948,262L950,262ZM835,262L834,262L830,260L833,259L834,260L835,261ZM947,261L946,261L944,260L943,260L944,259L945,259L946,260ZM949,260L949,260L947,258L946,256L947,256L948,259ZM846,261L843,262L843,262L843,261L844,259L847,258L847,257L850,257L852,257L853,256L854,257L853,257L850,259L847,259ZM827,256L828,256L830,256L831,258L828,258L826,258L824,258L825,257L827,257ZM841,256L841,257L837,258L833,258L833,257L835,256L837,257L839,257ZM944,256L944,257L942,256L940,255L939,254L940,254L941,254L943,256ZM938,254L937,254L936,253L935,252L935,252L936,253ZM802,252L807,252L808,251L813,253L814,254L818,255L821,256L818,258L815,256L813,257L810,256L807,256L804,255L802,254L801,255L796,254L795,252L793,252L794,250L798,250L800,251L801,251ZM874,250L873,252L872,250L873,249L874,248L874,249ZM933,252L932,252L931,251L930,250L929,248L930,247L930,248L931,249L932,250L933,251ZM922,248L921,249L920,250L919,250L917,251L916,251L914,250L912,249L912,248L915,249L916,249L917,247L917,247L917,249L919,248L920,248L921,246L921,245L922,245L923,245L923,247ZM853,243L852,244L850,243L850,242L853,242ZM862,242L863,244L861,243L859,243L857,243L855,243L856,241L859,241ZM925,246L924,246L924,245L923,244L922,243L920,242L918,241L919,240L921,241L922,242L923,242L924,244L925,244ZM873,236L873,241L876,243L878,240L882,238L884,238L887,239L889,240L892,240L896,242L902,244L904,245L905,247L906,248L910,250L911,252L908,252L909,254L911,256L913,259L915,258L915,260L917,260L916,261L919,262L918,263L917,263L916,262L914,262L911,261L909,260L907,258L906,256L902,254L900,255L898,256L898,258L896,259L895,259L892,259L889,256L886,256L886,257L882,257L883,254L885,254L884,251L883,248L878,246L875,246L871,243L870,244L869,245L869,244L869,242L867,241L870,240L872,240L871,239L867,239L866,238L864,237L862,236L866,235L868,234L872,235ZM848,229L846,232L844,233L841,232L836,232L834,233L833,235L836,237L837,236L843,235L842,236L841,236L840,238L838,239L840,242L840,243L842,246L842,248L841,249L840,248L841,246L838,247L837,246L838,245L836,243L836,241L834,241L834,245L834,249L833,249L832,248L832,246L832,243L831,243L830,241L831,239L831,237L833,233L833,232L836,230L838,230L841,231L845,231L847,229ZM857,230L857,233L856,232L855,234L857,235L856,236L855,234L854,230L854,228L855,227L856,229L857,229ZM794,250L791,250L788,247L785,245L784,243L782,241L780,239L778,235L776,233L775,230L774,228L771,226L770,224L768,222L765,220L765,218L766,218L771,219L773,221L775,223L777,224L780,228L782,228L785,229L786,232L788,233L787,235L789,236L790,236L790,238L791,240L793,240L795,242L794,245ZM827,228L830,231L827,231L826,233L826,236L824,237L824,240L823,244L822,243L819,245L818,243L816,243L814,242L811,243L810,242L808,242L806,241L806,238L804,237L803,235L803,232L803,230L805,228L807,229L809,228L809,226L810,225L814,225L816,222L817,221L818,220L821,218L823,216L824,214L825,214L827,215L827,217L829,217L831,218L831,219L829,220L829,221L827,222L826,224L828,227ZM851,210L851,212L851,213L850,216L850,213L848,214L849,216L848,218L845,216L844,214L845,213L843,212L842,213L841,213L839,214L839,213L840,211L842,210L843,209L844,210L846,210L846,208L848,208L848,206L851,208L851,209ZM726,216L723,217L722,214L721,210L723,206L724,208L726,210L727,212L727,215ZM331,205L328,206L328,205L329,204L329,203L330,203L331,203ZM844,205L843,206L842,207L842,208L840,206L840,206L841,205L842,203L843,203L843,205L845,202ZM829,207L825,210L827,208L829,206L830,204L832,202L832,204L831,206ZM838,200L840,201L842,201L842,202L841,203L839,204L839,203L839,202ZM849,200L849,203L847,202L847,203L848,204L847,205L846,203L846,203L845,201L847,202L847,200L845,198L848,198ZM838,197L837,199L836,198L834,196L837,196ZM837,182L839,183L840,182L840,183L839,184L840,186L840,188L838,189L838,191L838,194L840,194L841,194L844,195L844,196L845,197L845,198L842,197L841,196L841,197L839,195L836,195L835,195L835,194L836,193L835,192L835,193L834,192L833,190L833,188L834,189L834,184L835,182ZM318,183L317,183L315,183L313,183L313,182L314,182L316,182L317,182ZM286,184L286,184L284,184L282,183L283,182L284,182L284,182L286,182L288,183L288,184ZM298,178L301,178L301,178L303,178L305,179L306,179L306,180L308,180L308,180L309,181L310,182L309,183L308,182L307,182L306,182L305,183L304,183L304,182L303,182L302,184L301,184L301,183L299,183L298,183L296,183L295,183L293,182L293,181L296,182L298,182L299,181L298,180L298,179L296,179L297,178ZM806,181L804,183L802,182L802,180L803,178L806,177L808,178L808,179L807,180ZM68,180L68,181L67,180L67,180L66,179L67,178L67,178L67,177L67,177L67,177L68,178L69,178L69,178L70,179L70,179L69,180ZM66,176L66,176L65,176L65,175L65,175L65,175L66,175L67,176ZM64,174L64,175L63,175L63,174ZM62,174L62,174L62,174L61,174L60,174L60,173L61,173L61,173ZM57,172L57,172L56,172L56,172L57,172L57,172ZM279,170L280,171L282,171L283,171L286,173L287,174L288,174L290,175L290,176L292,176L294,177L294,178L292,178L290,178L288,178L284,178L286,177L285,176L283,176L282,175L281,173L280,173L277,173L276,172L273,172L272,171L273,170L270,170L268,172L267,172L266,172L265,173L264,172L265,172L266,171L267,170L269,169L271,169L271,169L274,169L276,169ZM285,167L284,167L283,166L282,165L283,163L284,163L285,166ZM836,170L835,172L834,170L834,168L835,165L837,163L839,164L838,166ZM284,159L281,160L281,159L282,159L284,159ZM286,159L286,161L285,161L285,160L284,158L284,158ZM874,138L874,139L873,141L872,140L870,141L869,142L868,142L868,140L869,139L871,139L872,138ZM596,134L594,135L594,136L594,136L592,137L590,137L590,136L591,136L591,136L592,135L594,135ZM566,134L567,135L570,135L572,135L572,136L573,135L573,136L569,136L569,136L565,135ZM543,127L542,129L542,130L542,132L540,130L538,130L534,129L535,127L538,128L541,127ZM526,119L527,121L527,124L526,124L524,125L523,124L523,121L523,120L524,120ZM892,130L890,132L891,134L890,136L886,137L881,137L877,140L875,139L875,137L870,138L867,139L864,139L867,141L865,146L863,147L862,146L862,144L860,143L859,141L862,140L864,138L866,137L868,135L874,134L877,135L880,130L882,131L886,128L887,127L889,124L888,121L890,119L893,118L894,122L894,124L892,127ZM526,116L526,118L524,118L524,116L524,115L526,114ZM900,111L902,111L904,110L904,113L900,114L898,117L893,115L892,118L889,118L888,115L890,113L893,113L894,109L894,107L898,110ZM323,104L325,104L328,104L326,105L325,106L322,104L321,104L322,103ZM328,97L327,97L323,96L321,95L322,94L325,95L328,96ZM157,98L156,99L151,98L150,97L148,96L147,95L144,94L143,93L143,92L146,93L148,93L151,94L152,94L153,96L156,97ZM344,92L342,95L344,94L346,95L345,96L347,96L349,96L351,96L350,98L352,98L353,100L354,101L352,104L351,104L350,103L350,101L349,101L346,103L344,103L346,102L344,101L341,101L335,101L335,100L337,99L335,98L338,97L341,92L342,91L345,90L346,90L346,91ZM131,83L134,83L133,86L136,88L134,88L133,87L132,86L130,85L130,84L130,83ZM899,92L902,97L898,96L896,100L899,103L899,105L896,103L895,106L894,103L894,101L894,98L895,96L895,92L893,89L894,85L896,84L895,83L896,82L897,84L898,87L898,90ZM481,88L476,90L472,89L474,86L473,84L477,81L479,80L481,80L484,82L483,84L483,86ZM535,79L534,81L531,80L530,78L534,77ZM75,75L72,76L71,75L70,74L73,73L74,72L76,72L77,73ZM492,70L489,73L492,73L494,73L494,75L491,78L494,78L497,82L499,82L500,85L501,86L505,87L504,89L503,89L504,91L502,92L498,92L493,93L492,92L490,94L487,93L485,94L484,94L488,91L490,90L486,90L485,89L488,88L487,86L487,85L491,85L492,83L490,82L486,81L486,80L487,79L486,78L484,80L484,77L483,76L484,73L486,70L488,71ZM40,67L38,67L36,67L35,66L38,66L40,66ZM280,61L279,62L278,62L277,61L277,61L278,60L279,60ZM272,59L269,61L267,61L267,60L269,58L272,58ZM23,56L25,57L26,56L29,57L31,58L31,58L29,58L27,58L26,57L23,57L23,57ZM263,51L264,52L265,52L267,52L270,53L273,54L273,56L276,55L277,56L275,57L271,56L269,55L266,57L262,58L261,56L258,57L260,55L260,53L261,51ZM460,49L459,50L462,52L458,54L450,56L448,57L444,56L437,56L440,54L433,53L438,52L438,52L432,51L434,49L438,49L443,51L447,49L450,50L455,48ZM289,47L286,47L285,46L287,44L289,44L291,44L291,46L291,46ZM636,119L638,121L639,121L640,122L638,122L637,124L637,125L636,126L636,127L637,129L639,130L641,131L645,131L650,131L650,130L649,128L650,125L648,124L648,122L646,122L647,120L650,120L652,120L650,118L649,116L647,117L647,119L646,117L646,116L646,115L646,114L643,114L641,111L640,110L640,109L642,110L642,108L645,107L647,108L648,105L647,103L644,103L642,103L639,104L636,104L635,106L632,106L630,109L632,112L632,114L635,117ZM1000,53L1000,53L996,54L993,54L995,55L997,58L998,58L998,60L998,60L993,60L985,62L982,62L978,64L974,66L973,67L969,65L962,67L961,66L958,67L954,67L953,69L950,72L950,73L953,73L953,77L950,77L949,80L950,81L945,82L944,86L940,86L940,89L936,92L934,90L933,86L932,79L933,76L935,74L936,73L940,72L945,68L950,66L955,63L957,60L954,60L952,62L945,65L942,62L935,63L928,67L931,69L924,70L920,70L920,68L916,68L913,69L904,68L895,69L886,75L875,81L880,82L881,83L884,84L886,83L889,83L893,86L893,88L890,91L890,94L889,99L885,103L884,105L880,108L876,111L875,113L871,114L869,114L867,113L864,115L863,116L862,116L861,117L860,118L860,120L859,120L858,121L857,122L855,122L854,123L854,124L854,124L855,125L856,126L859,129L860,131L860,134L858,136L856,136L854,138L851,138L851,136L852,134L850,131L852,131L850,128L849,128L849,128L848,129L848,128L847,128L846,127L847,126L848,126L848,125L848,124L848,123L846,123L845,122L841,123L839,124L836,125L838,124L837,123L839,121L838,120L835,120L832,122L831,124L828,124L826,126L828,128L830,128L830,129L832,130L836,128L838,129L840,129L840,131L836,132L835,133L832,134L831,136L834,138L835,141L837,143L839,145L838,147L837,148L838,150L839,150L839,153L838,155L836,155L834,158L832,162L830,165L826,168L822,170L819,170L817,172L816,171L814,172L811,173L808,174L807,177L805,177L804,175L805,174L801,173L800,173L796,176L794,178L794,180L796,183L798,187L801,189L802,191L804,196L803,201L801,203L798,204L796,207L792,209L791,208L792,206L790,204L787,204L786,202L785,199L782,198L780,198L780,196L778,196L778,199L776,203L775,206L776,208L777,208L778,210L779,213L781,214L782,215L784,216L784,216L786,218L787,220L787,222L787,223L787,224L788,226L788,226L790,229L790,230L788,230L785,228L782,226L781,224L780,222L779,220L778,218L779,216L778,215L777,214L776,213L775,211L774,210L773,212L773,210L773,208L774,206L773,204L774,202L773,200L774,197L772,195L772,192L771,189L770,186L768,188L765,190L763,189L762,189L762,185L762,183L760,180L760,178L758,178L756,176L756,174L756,173L755,172L754,170L751,170L752,171L751,173L750,172L749,173L748,172L747,172L747,173L745,173L742,174L742,176L740,177L736,179L733,182L731,184L728,186L728,187L727,188L724,189L723,189L722,191L723,195L723,197L722,200L722,204L720,205L719,207L720,208L717,208L716,210L715,211L713,209L711,205L710,202L709,201L708,198L707,194L707,193L704,189L703,184L702,180L702,177L702,174L698,176L696,175L692,172L693,171L693,170L689,168L687,167L686,165L684,163L679,163L675,163L671,164L666,163L662,162L659,162L658,158L657,158L655,158L652,160L648,159L646,157L643,156L641,153L639,150L638,150L636,149L635,150L633,150L634,151L634,152L634,154L636,156L637,157L637,158L639,159L639,160L639,161L640,162L640,163L641,164L641,164L641,162L642,161L642,161L643,162L643,163L643,165L643,166L644,166L644,167L646,166L648,166L650,166L652,164L654,163L656,161L656,160L657,160L657,161L656,162L657,164L658,166L659,167L661,167L663,168L664,169L665,170L666,171L666,171L665,173L665,174L664,175L662,176L661,176L661,177L660,178L660,180L660,181L659,181L657,182L657,183L656,184L655,184L654,184L654,185L652,186L651,186L649,187L648,187L646,188L645,189L645,190L642,191L638,192L635,194L634,194L633,194L632,196L630,196L627,196L627,196L626,197L625,197L625,198L624,198L623,198L621,198L620,197L620,195L620,194L619,192L618,191L619,191L619,190L619,189L619,188L618,187L618,186L617,185L616,184L614,181L614,179L612,177L610,177L609,174L608,172L608,171L607,168L606,166L604,166L603,164L603,164L602,162L602,162L601,160L599,157L598,155L596,155L597,154L597,153L597,152L597,151L596,152L596,155L595,156L594,156L593,156L592,154L590,150L590,151L591,154L593,156L595,161L596,162L597,164L599,167L598,167L599,169L602,172L602,172L603,175L603,175L603,178L604,182L605,182L607,183L608,186L609,189L610,190L614,193L616,195L617,196L618,197L620,198L620,199L620,200L619,201L620,201L621,202L621,203L622,204L624,204L626,204L630,203L632,202L633,202L634,202L636,202L637,202L638,201L640,201L641,200L642,200L642,201L642,202L642,204L641,205L640,208L639,211L637,214L635,218L633,222L629,225L626,228L622,230L620,232L617,236L616,237L616,238L614,239L613,240L612,240L611,242L610,244L610,245L609,246L608,250L608,251L610,252L610,253L609,255L609,256L609,257L610,259L611,261L612,262L612,263L612,266L613,268L613,273L613,274L612,276L611,278L610,280L607,281L604,282L601,285L600,286L598,288L597,288L596,290L598,292L598,294L598,295L599,295L599,297L598,299L599,299L598,300L597,301L595,302L592,304L590,305L591,306L591,306L591,308L590,310L590,312L589,313L588,315L587,315L586,316L585,318L583,320L580,323L578,324L576,326L573,327L572,327L572,328L570,327L568,328L566,327L564,328L563,327L560,328L557,329L556,330L554,330L553,329L552,329L551,328L551,328L551,327L551,326L550,324L551,323L551,321L549,319L547,316L547,316L545,313L543,311L542,308L542,306L541,304L540,300L540,296L540,295L538,294L537,291L536,288L535,286L533,284L532,281L532,280L533,277L534,275L534,273L535,271L535,270L537,268L538,267L538,265L538,263L537,262L536,260L536,259L536,258L537,257L536,254L535,252L534,251L534,250L534,249L533,247L531,244L528,242L526,239L524,236L524,235L525,235L526,232L526,230L526,230L527,227L527,225L526,223L525,222L524,221L524,221L524,220L521,221L520,221L519,222L516,221L515,220L514,218L512,216L510,216L507,216L505,216L503,217L498,218L497,219L494,220L492,219L491,219L489,219L487,219L484,219L482,220L479,221L478,221L478,221L475,220L472,218L470,216L468,214L467,214L465,213L464,212L464,211L463,209L462,207L461,206L460,206L460,205L459,204L459,203L458,203L456,202L455,201L455,200L455,200L454,200L454,199L453,197L454,196L452,193L451,192L452,192L454,190L454,188L454,187L455,186L455,183L455,180L454,179L455,178L454,176L453,175L453,174L453,172L454,172L455,170L455,169L456,167L457,166L458,165L459,164L459,162L460,160L462,159L464,156L465,155L468,155L470,153L471,152L473,150L473,147L474,144L474,143L476,141L479,140L481,138L483,136L484,134L486,134L487,135L490,135L493,136L494,136L497,134L500,134L501,132L504,132L509,131L513,131L515,131L517,130L520,130L521,131L523,131L526,130L528,130L528,131L531,130L531,131L529,132L529,133L530,134L530,136L528,138L529,139L530,140L531,141L532,141L535,142L536,142L539,142L542,144L544,146L546,147L550,148L553,149L554,148L556,147L555,145L556,144L558,142L560,142L564,143L564,144L566,144L566,144L569,145L570,146L574,146L576,146L579,147L580,148L582,147L584,146L586,146L588,146L589,147L589,146L592,147L594,147L595,147L596,146L596,146L596,144L597,142L597,141L598,141L598,139L600,137L600,137L600,135L600,134L599,132L600,132L599,132L596,131L594,133L590,133L588,132L585,131L584,133L582,133L580,131L577,132L575,129L573,127L574,125L573,124L576,121L580,121L581,119L586,119L590,117L593,117L598,116L602,118L606,120L610,119L612,119L615,118L616,117L615,115L614,114L612,114L611,113L607,110L604,109L602,108L604,107L606,105L605,104L609,103L609,102L606,102L604,103L602,104L600,104L597,105L597,106L599,107L601,107L601,108L598,108L594,110L592,110L593,108L590,107L591,107L593,106L592,105L588,105L588,104L585,104L584,105L582,108L582,108L581,109L580,108L579,112L578,113L577,115L578,117L578,118L580,119L580,119L577,119L576,120L573,122L572,120L572,120L571,120L569,120L566,120L568,122L566,122L565,122L563,121L563,122L563,123L565,124L564,125L565,126L567,127L567,129L564,128L565,129L563,130L564,132L562,132L560,131L559,129L559,127L558,126L556,124L556,123L555,123L555,122L554,122L554,120L554,118L554,117L554,117L553,117L552,116L551,115L549,114L547,113L544,112L542,110L543,110L541,109L541,108L540,108L539,109L538,108L538,107L538,107L539,107L536,106L534,107L534,109L534,109L535,111L538,112L539,114L542,117L544,117L545,117L544,118L547,119L549,120L551,121L551,122L551,123L549,121L547,121L546,123L548,124L547,125L546,125L545,128L544,128L544,127L544,126L545,125L544,123L543,122L542,122L541,120L539,120L538,119L536,119L534,117L531,116L529,114L528,111L527,111L525,110L523,110L522,112L521,112L518,114L513,113L509,114L508,115L508,117L506,119L502,119L502,120L500,122L499,124L500,126L499,127L498,129L496,129L494,131L490,132L488,131L486,132L485,133L484,133L483,132L482,131L479,130L478,131L477,131L475,131L476,129L475,127L474,127L474,126L474,124L475,123L475,122L476,120L476,119L475,118L475,117L475,115L474,114L478,112L481,112L485,112L488,113L490,113L495,113L496,111L497,106L494,103L492,101L488,100L487,98L491,97L496,98L495,95L497,96L504,94L504,92L507,91L509,91L511,90L513,86L517,85L519,85L520,84L522,84L522,85L524,83L524,82L524,81L522,79L522,76L523,76L524,75L526,74L527,74L529,73L529,74L528,75L529,76L530,76L530,78L529,77L527,79L528,81L528,82L530,82L530,83L533,83L535,82L538,83L539,84L541,83L545,82L549,81L552,81L552,82L555,82L555,81L559,80L558,78L558,76L560,74L562,73L565,75L567,75L568,73L568,71L567,72L565,70L565,69L568,68L572,68L575,68L578,68L581,66L578,65L573,65L568,66L564,67L562,66L559,65L560,62L558,59L560,58L562,56L569,53L570,52L570,51L566,50L562,51L559,53L559,54L555,57L550,59L548,63L550,65L552,66L550,70L547,70L546,75L544,77L541,77L539,79L536,80L535,77L533,74L531,70L529,68L523,71L520,72L516,70L515,68L514,61L516,59L524,57L529,54L534,50L541,45L546,43L553,39L559,38L564,38L568,36L573,36L578,36L587,38L583,38L586,40L589,39L594,41L601,41L612,45L614,46L614,48L611,49L607,50L594,48L592,48L597,50L597,54L601,55L603,56L603,55L601,53L603,52L610,54L612,53L610,51L617,49L619,49L622,50L624,48L621,46L623,44L621,43L628,44L630,45L626,46L626,47L629,48L633,48L634,46L640,44L649,42L651,42L648,44L652,44L654,43L659,43L663,42L666,44L670,42L667,40L668,39L676,40L680,41L690,44L692,43L689,41L689,41L686,40L687,39L685,37L685,36L690,34L692,31L694,30L702,31L702,33L700,35L701,36L702,38L702,42L705,43L703,45L698,49L701,50L702,48L705,48L706,46L708,45L707,44L708,42L705,41L704,40L707,37L703,35L708,33L707,31L709,31L710,32L709,35L712,36L711,34L715,32L721,32L726,34L724,32L724,29L728,28L735,28L741,28L739,26L742,25L745,25L751,23L758,23L759,22L766,22L768,22L775,21L780,21L781,20L783,19L790,18L795,18L791,19L797,20L798,21L800,20L808,20L815,22L817,23L816,24L813,25L806,26L804,27L807,28L811,28L814,28L815,30L816,29L821,28L830,29L831,30L842,31L842,28L848,29L853,29L857,30L858,32L857,33L860,36L865,37L867,34L872,35L876,34L882,35L884,34L888,35L886,32L890,31L915,33L918,34L925,36L936,36L942,36L944,38L944,40L947,40L951,40L956,40L961,40L966,40L971,42L974,42L972,40L973,39L982,39L988,39L996,40L1000,42L1000,53ZM0,42L0,42L0,42L7,44L14,47L14,48L16,49L15,47L23,47L28,50L25,51L21,52L21,54L20,55L17,55L15,54L11,53L10,52L8,51L4,52L3,51L4,50L0,50L2,52L0,53L0,53L0,42ZM234,41L232,42L229,41L226,42L223,40L225,40L227,38L230,39L232,40L233,40ZM1000,36L1000,36L997,37L996,36L1000,35L1000,36ZM0,35L0,35L0,35L0,36L0,35ZM0,35L0,34L3,34L7,35L6,36L4,36L0,36ZM248,40L248,43L252,41L256,43L255,45L257,47L260,45L262,42L262,39L266,39L270,40L274,41L274,42L272,44L274,46L274,47L268,49L265,49L262,48L261,50L258,52L257,53L254,55L250,55L248,57L248,58L245,59L241,61L238,64L237,66L237,70L241,70L242,73L244,75L248,74L253,75L255,76L257,78L261,78L264,80L268,80L271,80L271,82L272,85L274,88L278,91L280,90L282,87L280,83L278,81L283,80L286,78L287,76L287,74L285,72L282,70L285,67L284,64L283,60L285,60L290,60L292,61L295,60L297,61L301,62L302,64L307,64L307,66L308,70L310,70L312,72L316,70L319,67L321,66L323,68L326,72L329,75L328,77L332,78L334,80L339,81L341,82L342,84L344,84L345,85L345,88L343,90L341,90L337,91L333,94L328,94L323,94L318,94L316,94L313,96L310,97L306,101L302,103L305,103L309,99L315,97L319,96L322,98L319,100L320,103L321,105L324,106L329,106L332,103L332,105L334,106L330,108L324,109L322,110L318,112L316,112L316,110L321,108L316,108L314,108L314,109L311,110L308,111L305,112L304,114L303,114L303,116L304,117L305,117L305,116L306,117L306,118L304,118L302,118L300,118L299,119L298,119L295,120L299,119L300,120L296,120L294,120L294,120L294,121L294,121L294,123L292,125L292,124L291,124L290,124L291,125L291,126L292,127L291,128L289,130L289,130L290,128L288,127L288,124L287,126L288,128L286,127L288,128L288,131L289,131L289,132L290,134L288,137L285,137L283,139L282,139L280,140L280,141L277,143L275,144L274,146L274,148L274,150L275,152L276,154L276,155L278,159L278,160L277,162L277,163L276,164L274,163L274,162L273,161L272,159L270,157L270,156L270,154L270,152L267,150L266,150L264,151L263,151L262,150L260,149L257,149L254,149L252,149L251,150L252,150L252,151L252,152L252,152L251,152L250,152L248,152L245,151L243,151L241,150L239,151L237,151L234,154L232,155L230,156L230,157L230,159L230,160L230,161L230,161L230,161L229,164L229,166L228,170L228,171L229,172L229,174L230,176L232,178L232,180L234,181L236,182L238,183L240,182L242,182L244,181L246,181L248,180L248,178L249,176L249,175L251,174L254,174L256,174L258,173L259,174L259,175L257,177L257,179L257,179L257,180L256,183L255,182L255,182L255,182L255,182L255,183L255,184L255,185L255,186L255,186L254,187L254,188L254,188L253,189L254,190L254,189L255,190L255,190L256,189L257,189L257,189L257,189L259,190L260,189L261,189L261,189L262,189L263,189L263,189L264,189L265,189L266,189L266,190L267,190L268,191L269,192L269,192L269,192L269,194L268,194L268,196L268,197L268,198L268,199L268,199L267,200L268,201L267,202L267,202L268,203L268,204L269,206L271,207L272,208L272,208L273,208L273,208L274,209L275,209L276,208L278,207L279,207L280,207L280,207L282,207L283,208L284,208L285,209L286,209L289,207L290,207L290,206L290,204L292,202L294,202L294,202L296,202L298,201L299,200L301,199L302,199L302,200L302,201L302,201L300,202L301,203L301,204L300,206L301,208L302,208L303,206L302,205L302,203L305,202L305,200L306,200L307,202L309,202L310,203L310,204L313,204L316,204L318,205L320,205L321,204L321,204L325,204L328,204L326,204L327,206L329,206L331,207L331,210L333,209L334,210L336,211L338,213L338,214L339,214L340,216L341,217L344,217L345,217L347,216L350,217L351,218L353,218L356,221L356,222L357,222L358,223L360,228L361,228L361,230L359,233L360,234L365,234L365,237L367,235L371,236L375,238L377,239L376,241L379,240L385,241L389,241L393,244L397,247L399,248L401,248L402,248L403,252L404,254L402,258L401,260L397,264L395,267L393,270L392,270L392,272L392,277L391,281L391,283L390,284L390,288L387,291L386,294L384,295L383,297L380,297L376,298L374,299L371,300L368,302L365,305L365,307L365,309L365,312L364,313L362,314L359,319L357,322L355,323L354,326L352,327L350,329L347,330L345,330L344,330L341,329L339,329L338,328L338,329L341,331L341,333L342,334L342,336L340,339L335,341L330,341L327,341L327,343L327,345L327,346L326,347L323,348L320,347L319,347L320,350L321,351L323,350L324,352L321,352L319,354L318,357L318,358L315,358L313,360L312,362L315,364L318,364L317,367L313,369L312,372L309,373L308,374L309,377L311,379L310,379L307,378L306,379L303,380L303,383L302,383L298,382L295,380L292,378L291,377L292,375L290,373L290,368L291,366L294,364L290,363L292,360L293,356L296,357L298,351L296,350L295,354L294,353L294,349L295,344L297,342L296,340L296,336L297,336L298,332L300,328L302,323L301,319L302,317L301,314L303,310L304,305L304,299L305,293L305,288L304,284L302,283L301,282L296,279L291,276L289,274L288,272L288,271L286,267L283,262L280,257L279,255L278,253L276,252L274,250L275,249L274,246L275,244L277,243L278,241L278,240L277,241L275,240L276,239L275,236L276,236L277,234L278,232L278,231L279,231L281,229L280,229L282,228L281,227L282,226L284,226L285,224L286,223L285,222L285,220L285,218L285,217L285,215L284,213L283,212L282,211L283,210L282,210L282,209L280,208L279,208L278,209L277,210L277,210L276,211L278,212L277,213L277,213L275,213L275,212L274,212L274,212L273,211L272,211L271,210L270,210L270,211L270,210L268,210L267,209L268,209L268,208L267,208L266,207L265,207L265,206L264,205L264,206L264,207L263,206L262,206L262,205L262,204L262,203L261,203L262,202L261,202L260,200L259,200L258,199L256,197L257,197L257,197L257,197L257,196L256,196L256,197L254,197L253,196L252,196L250,196L250,195L248,195L246,195L245,194L244,193L241,190L239,189L237,188L235,188L233,190L232,190L230,189L228,188L225,187L223,187L220,186L218,184L217,184L215,183L212,182L211,181L208,180L207,178L206,176L207,176L207,176L208,175L208,174L207,172L206,171L205,170L203,167L200,165L199,163L196,162L196,162L196,160L195,159L193,158L193,156L191,156L190,154L188,153L188,152L187,150L186,148L186,147L184,146L183,146L181,145L181,146L181,147L181,150L182,151L184,153L185,153L185,153L186,154L186,154L187,156L188,157L188,158L190,159L191,162L192,163L192,164L193,166L194,166L195,167L196,168L196,169L195,170L194,170L194,168L192,167L190,165L188,165L188,162L188,161L187,160L185,159L184,159L184,159L182,158L180,156L181,156L182,156L183,155L183,154L181,152L179,151L178,149L177,148L176,145L175,143L174,142L172,140L171,140L171,139L169,139L168,138L166,138L165,137L165,136L162,133L160,129L160,128L158,127L156,125L156,123L154,121L155,119L155,117L154,114L155,112L156,107L155,103L154,101L154,99L154,99L158,100L159,102L160,102L160,99L159,97L158,97L153,94L151,93L146,92L144,90L145,88L141,87L141,84L137,82L137,81L136,80L133,79L133,77L129,74L128,72L125,72L120,72L117,71L111,68L109,67L104,66L100,67L95,65L91,64L88,65L89,67L87,67L84,67L82,68L78,69L78,67L79,65L82,64L82,63L78,65L76,66L72,68L74,70L72,72L68,73L66,74L65,75L61,76L60,78L57,79L55,79L52,80L49,80L47,81L42,82L42,82L45,80L48,80L50,78L54,78L55,77L59,75L60,74L62,73L62,71L64,70L60,70L60,70L58,71L56,70L56,71L54,69L52,70L50,70L50,69L50,68L48,67L45,67L43,66L41,65L41,64L38,62L40,61L42,59L43,58L45,58L47,58L49,57L51,57L53,56L53,55L51,54L53,53L52,53L49,54L48,55L46,54L42,54L38,54L36,52L33,51L37,50L43,48L45,48L45,50L51,50L49,48L45,47L43,46L40,44L37,43L38,42L43,42L47,41L47,39L50,38L53,38L58,36L61,37L65,35L69,36L71,37L72,36L77,36L77,37L81,38L84,37L90,38L95,38L97,39L101,38L105,39L108,40L114,40L118,42L121,42L123,41L127,40L131,40L135,39L139,38L141,40L143,39L144,38L146,38L151,40L154,38L155,40L158,40L159,39L162,39L167,41L173,42L177,42L180,42L184,43L180,45L185,45L192,45L194,44L198,46L200,45L198,44L200,43L203,42L205,42L207,43L210,44L213,44L218,45L222,45L226,45L226,43L229,43L233,44L233,46L235,44L237,44L238,41L235,40L232,39L232,36L236,34L239,34L242,35L246,38L243,40ZM183,30L181,32L188,31L192,32L195,31L197,32L199,34L201,33L199,30L201,30L204,30L207,31L209,34L210,36L214,38L220,39L219,40L215,40L216,41L215,42L210,42L206,41L202,41L197,42L189,43L185,43L184,42L180,41L177,41L174,39L176,39L180,38L184,38L188,38L182,37L176,37L172,37L171,36L177,35L173,35L168,34L171,32L172,31L180,30ZM210,29L207,31L203,29L204,29L208,29ZM288,30L288,31L285,31L282,31L279,31L278,31L275,30L275,29L277,28L283,29ZM260,30L262,32L264,30L271,28L276,31L276,33L281,32L284,31L290,33L294,34L294,35L299,34L302,36L309,37L311,38L314,41L309,42L315,44L320,45L324,47L328,48L327,50L322,53L319,52L315,49L311,49L311,51L314,52L317,54L318,54L320,57L319,59L316,58L309,56L313,59L316,60L316,61L309,60L303,58L299,57L300,56L296,55L292,54L292,54L284,55L282,54L284,52L289,52L294,52L294,50L294,49L298,46L297,45L296,44L292,43L286,42L288,41L285,40L283,39L281,38L279,39L274,40L264,39L258,38L254,38L251,37L254,36L250,35L249,33L252,30L254,29L262,28ZM221,28L224,29L230,28L230,29L228,30L232,32L231,34L227,35L224,35L222,34L215,32L215,31L221,31L218,30ZM899,30L895,30L889,30L888,30L891,28L895,28L898,29ZM241,31L238,33L235,33L233,31L233,29L235,28L237,27L243,27L248,28L244,31ZM165,35L158,36L157,35L150,34L151,33L153,30L156,29L153,27L162,26L166,27L173,27L176,28L179,29L176,30L169,32L165,34ZM919,25L915,26L911,26L906,24L906,24L912,24ZM240,25L238,26L234,26L231,25L232,24L236,23L239,24ZM903,23L901,26L890,25L886,26L880,24L882,22L886,22L893,22ZM226,20L228,22L229,23L227,25L223,25L220,25L220,23L215,23L215,21L218,21L222,20L226,20ZM199,22L200,23L203,22L206,22L206,24L205,25L195,25L188,27L184,27L184,26L189,24L177,25L173,24L177,22L179,21L187,22L192,23L197,24L193,21L196,20L198,20ZM660,37L658,37L649,37L648,36L643,35L643,33L646,33L646,31L651,29L649,28L655,26L654,25L661,23L670,22L679,21L684,20L689,20L691,21L689,22L680,23L671,24L662,27L658,30L654,32L654,35ZM237,19L240,20L246,20L248,21L247,22L250,23L252,23L256,23L260,24L264,23L270,23L275,23L278,24L278,25L276,26L272,26L269,26L261,27L255,27L251,26L243,25L242,24L242,22L239,21L233,21L230,20L231,19ZM177,18L177,20L175,21L172,21L167,22L162,22L159,22L163,20L169,18L173,18ZM239,18L238,18L233,18L232,17L238,17L240,18ZM194,18L189,18L185,17L187,16L191,16L195,17ZM569,17L562,18L558,18L559,17L558,16L564,15L565,16ZM195,15L192,16L187,16L187,15L190,14L192,14ZM234,16L230,17L227,16L226,15L226,14L230,14L231,14L234,16ZM222,16L223,17L219,17L214,16L208,16L210,15L207,14L207,13L212,13L220,14ZM792,16L776,17L781,13L784,13L786,13L793,15ZM551,12L560,14L553,15L551,17L549,18L548,20L544,20L538,18L541,17L536,17L531,14L529,12L536,11L538,12L542,12L543,11L547,11ZM571,10L576,11L572,12L564,13L556,12L555,12L551,11L548,10L557,9L561,10L564,9ZM642,10L638,10L636,10L635,11L632,11L629,10L631,10L624,9L630,9L634,9L635,10L636,9L639,8L643,9ZM778,14L772,14L764,14L759,13L757,11L753,10L760,8L766,8L772,9L778,12ZM258,12L262,13L258,14L253,16L248,16L242,16L239,14L239,14L241,13L236,13L233,12L231,11L233,9L235,8L238,8L237,8L243,8L247,9L252,10L256,10ZM310,2L317,3L323,3L328,4L328,4L321,6L314,6L312,7L318,7L312,9L307,9L302,12L296,12L295,13L286,13L290,13L288,14L290,15L288,16L284,17L282,18L278,19L279,19L284,19L284,20L276,22L269,21L261,21L257,21L251,21L251,20L256,19L255,17L256,17L264,18L260,16L256,16L258,14L263,14L264,13L260,12L258,10L266,10L268,11L273,10L266,10L257,10L252,9L249,8L246,7L246,6L250,5L253,5L258,5L262,4L266,4L269,5L271,3L275,3L280,2L288,2L290,2L298,2L304,2ZM425,1L442,4L437,5L426,5L411,5L413,5L423,5L431,6L436,5L439,6L436,8L443,7L456,6L464,6L466,8L455,10L453,10L444,11L451,11L448,13L445,14L445,18L449,19L444,20L440,20L445,22L446,24L442,24L446,27L440,27L443,28L442,29L438,30L434,30L438,32L438,33L432,32L431,32L435,33L438,35L440,37L435,38L432,36L429,35L430,37L427,38L434,38L438,38L430,41L423,43L415,44L412,44L409,45L405,48L399,50L397,50L393,51L389,52L387,53L387,55L386,57L381,59L382,61L381,64L380,66L376,66L371,64L366,64L363,63L361,60L356,56L355,55L355,52L351,50L352,48L350,47L353,43L357,42L358,41L359,39L356,40L354,40L352,41L348,40L348,38L349,37L352,36L357,37L352,36L350,34L347,35L345,34L348,32L346,31L344,29L341,26L337,25L337,24L330,22L324,22L316,22L310,22L306,21L302,19L309,18L314,18L303,18L296,16L297,15L307,14L317,13L318,12L311,11L313,10L323,8L327,7L326,6L332,5L341,5L350,5L353,6L360,4L367,5L370,6L376,6L370,5L370,4L379,2L389,2L393,1L402,1Z" fill="#dcd8cc"/></svg>';

// ---- Stories ---------------------------------------------------------------
// One short story per Nobody. Later litters fall back to a shared line on the page.
var STORIES={
1:'Raised both arms once to say something. Forgot what. Kept the arms up anyway.',
2:'Wears a tie every day in case there is a meeting. There has never been a meeting.',
3:'Has a name tag. Nobody has read it. Raskut prefers it that way.',
4:'Bought a top hat for a special occasion. Is still waiting for the occasion.',
5:'Has one eye and sees everything. Has decided not to mention most of it.',
6:'Sticks its tongue out at Mondays. Mondays have not noticed.',
7:'Practised a smile for three weeks. This is the result.',
8:'Was surprised once in 2019. Has not fully recovered.',
9:'Very happy. Does not know why. Has stopped asking.',
10:'The hair does this by itself. Jikkem has tried talking to it.',
11:'Wears a beanie indoors. Says it helps with thinking. Has not thought of anything yet.',
12:'Stands very straight. Was told to once. Nobody said it could stop.',
13:'Reads the terms and conditions. All of them. Every time.',
14:'Laughs at jokes a little too early. Sometimes before they are told.',
15:'Three eyes, one beanie. Has made peace with the maths.',
16:'Rolled here. Does not remember from where.',
17:'Is not angry. This is just the face. Please stop asking.',
18:'Is not sad. Is simply done with the week. It is Tuesday.',
19:'Works in middle management. Of what, nobody knows.',
20:'Has heard about fun. Remains unconvinced.',
21:'Dressed up for a party. The party was last week.',
22:'Found the crown on the ground. Nobody has claimed it. Bizidi has stopped looking.',
23:'Worries about things that have not happened yet. Is right about some of them.',
24:'Thinks it left the oven on. Does not have an oven.',
25:'Was in a band once. The band does not remember.',
26:'Royalty, apparently. Has not been told of what.',
27:'Has a curl that points at things. Bugegi does not agree with it.',
28:'Tall hat, long hair, three eyes. Takes up more room than planned.',
29:'Takes very long naps. Woke up for this, though.',
30:'Looks at you with one eye. That is plenty.',
31:'Sticks its tongue out in every photo. Every single one.',
32:'Wore its best tie to the dentist. The dentist noticed.',
33:'Started yawning in 2024. Is still yawning. Pacing itself.',
34:'Reads the small print with big glasses. Has found nothing yet.',
35:'One eye, one curl, one opinion. Keeps all three to itself.',
36:'Had a fright in 2021. The hair stayed that way.',
37:'Round in shape and in outlook. Rolls with things.',
38:'Looks like it has a plan. Does not have a plan.',
39:'Counts sheep at night. Gets three times as many.',
40:'Formal on the bottom. Not on top. Has its reasons.',
41:'Saw the price of coffee. Has looked like this ever since.',
42:'Top hat, tongue out. Elegant, but only up to a point.',
43:'The crown floats. Nuntut does not know how. Nobody has asked the crown.',
44:'Wears polka dots to funerals. Has been to none.',
45:'Arms up. Not a robbery. Just a stretch that went on.',
46:'Named Happes. Not especially happy. Not especially anything.',
47:'Just remembered something embarrassing from 2009. Right now, actually.',
48:'Sat down once. Has not seen a reason to get up.',
49:'Wears a beanie indoors. Has never been cold. Likes to be ready.',
50:'Last one on the first shelf. Wears the top hat to make up for it.',
9001:'Was told it would snow. It did. Zobi has not commented.',
9002:'Applied to pull a sleigh. Was not called back. Still smiling about it, which is worse.',
9003:'Worked one season in a workshop. Made one thing. Will not say what.',
9004:'Saw Santa once. Has looked like this ever since.',
9005:'Was the top of a tree for eleven years. Now retired. Keeps the star on, just in case.',
9006:'Waits by the chimney every year. Does not have a chimney.',
9007:'Keeps the naughty list. Has not checked it twice. Once seemed enough.',
9008:'Reindeer on weekends. Accountant during the week. Nobody has asked which is the real one.',
9009:'Ate the cookies that were left out. They were not for Rumpo. Rumpo knew that.',
9010:'Thinks it is the brightest thing in the room. In a dark room, this is correct.',
9011:'Got the suit for one party in 2019. Has not found a reason to take it off.',
9012:'Is not Santa. Has stopped saying so. It only made the children sadder.',
9013:'Built on a Tuesday. Expects to leave in April. Has made no other plans.',
9014:'Wears a hat in case it gets cold. It has never once been warm.',
9015:'Wraps presents for a living. Has never been told what is inside.',
9016:'Hangs the star every year. Nobody has ever asked who takes it down.',
9017:'Stands in the same garden as last year. Is not the same snowman. Does not mention it.',
9018:'Has antlers. Has been asked to pull a sleigh. Declined politely.',
9019:'Arrived early for Christmas. Is still waiting.',
9020:'Wears the suit on weekdays too. Finds it saves time.',
9021:'Counts the days in the calendar. Ate the chocolate on the first one.',
9022:'Sings carols alone. Knows only the first verse of each.',
9023:'Is the tallest one on the tree. Has not been told it is the top.',
9024:'Was given a carrot. Has been looking after it.',
9025:'Has been on the nice list for nine years. Would like to see the other list once.',
9026:'Makes toys. Has not finished one. Is very close.',
9027:'Says ho ho ho quietly, in case it disturbs anyone.',
9028:'Wears antlers to parties. Is never invited to parties.',
9029:'Shines brightest at night. Is mostly awake during the day.',
9030:'Does not melt in the sun. Has not been tested.',
9031:'Was built by a family. Is now in the neighbours garden. Nobody saw it move.',
9032:'Checks the chimney every evening. Has not found anything.',
9033:'Delivers letters to the North Pole. Has read none of them.',
9034:'Is sure the beard is real. Will not say more.',
9035:'Sat on the roof all night. Saw nothing. Is going back tonight.',
9036:'Wears the star on Sundays. The rest of the week it is in a drawer.',
9037:'Was an elf for one season. Still has the hat. Still has the shoes.',
9038:'Stands very still. People think this is because it is a snowman.',
9039:'Leaves milk out for someone. Drinks it in the morning.',
9040:'Opened one present early. Has wrapped it again. Feels fine about it.',
9041:'Has a list. Has checked it twice. Is checking it a third time.',
9042:'Pulls the sleigh in practice. There is no sleigh yet.',
9043:'Knows exactly where the presents are hidden. Has told nobody.',
9044:'The last snowman. Is not sure what that means. Is staying put.'
};
// The first 44 Christmas Nobodies have their own story. The ones after get a line made from their number.
var XS_A=['Has been waiting by the window since November.','Came for the Christmas party.','Wrapped one present.','Was asked to guard the tree.','Arrived with the first snow.','Has a bell. Uses it rarely.','Was found behind the gingerbread.','Knows every carol.','Brought a candle.','Was the last one on the sleigh.','Counts the days.','Hung up a sock.'];
var XS_B=['Has not moved since.','Nobody knows who it is for.','Takes the job very seriously.','Will leave in January. Maybe.','Sings the first line only.','Is not sure what happens next.','Says it is enough.','Is waiting for someone to notice.','Keeps it to itself.','Seems happy about it.','Did not ask anyone.','Is staying for the holidays.'];
export function storyOf(n){ if(STORIES[n]) return STORIES[n]; if(n>XMAS_FIRST && isXmas(n)){ var r=rng(n*131+5); return XS_A[Math.floor(r()*XS_A.length)]+' '+XS_B[Math.floor(r()*XS_B.length)]; } return null; }
