// Shared character rig for every episode of "Chhoti Chhoti Baatein".
// Arjun and Meera are defined ONCE here so their faces and outfits are identical in all videos.
const NS='http://www.w3.org/2000/svg';
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
function rnd(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));const k=(t,a,b)=>cl((t-a)/(b-a));
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;const eo=x=>1-Math.pow(1-x,3);const lerp=(a,b,x)=>a+(b-a)*x;

const MEERA={name:'meera',long:true,hair:'#3b2418',skin:'#c68a5e',skin2:'#b27a50',top:'#f3e7cd',top2:'#ead9b8',jeans:'#3f61a0',shoe:'#f4efe6'};
const ARJUN={name:'arjun',hood:true,pack:true,hair:'#17130f',skin:'#e0aa7c',skin2:'#cf9868',top:'#232633',top2:'#1b1d28',jeans:'#34528c',shoe:'#e9e5dc'};

const KABIR={name:'kabir',neat:true,glasses:true,tote:false,trim:'#a8452f',hair:'#2a1a12',skin:'#c68a5e',skin2:'#b27a50',top:'#d2603f',top2:'#bd5236',jeans:'#2f3b58',shoe:'#f4efe6'};
function makeClosed(parent){const u=el('g',{filter:'url(#sh)'},parent);el('rect',{x:-6,y:-590,width:12,height:630,rx:6,fill:'#c8ccdc'},u);el('path',{d:'M0,36 q0,34 -30,34',fill:'none',stroke:'#7a5137','stroke-width':14,'stroke-linecap':'round'},u);el('path',{d:'M0,-566 L36,-150 Q0,-126 -36,-150Z',fill:'#11131c'},u);el('rect',{x:-38,y:-330,width:76,height:16,rx:8,fill:'#2a2e40'},u);return u;}
function person(parent,o){
  const g=el('g',{filter:'url(#sh)'},parent);const P={root:g,o};
  if(o.long)el('path',{d:'M-112,-650 Q-122,-770 0,-776 Q122,-770 112,-650 L120,-420 Q60,-400 0,-404 Q-60,-400 -120,-420Z',fill:o.hair},g);
  if(o.pack)el('rect',{x:-122,y:-560,width:244,height:230,rx:60,fill:'#7a5137'},g);
  P.legL=el('g',{},g);el('rect',{x:-30,y:0,width:60,height:270,rx:22,fill:o.jeans},P.legL);el('ellipse',{cx:-4,cy:272,rx:46,ry:20,fill:o.shoe},P.legL);
  P.legR=el('g',{},g);el('rect',{x:-30,y:0,width:60,height:270,rx:22,fill:o.jeans},P.legR);el('ellipse',{cx:4,cy:272,rx:46,ry:20,fill:o.shoe},P.legR);
  P.armL=el('g',{},g);el('rect',{x:-28,y:-10,width:56,height:124,rx:28,fill:o.top2},P.armL);P.foreL=el('g',{transform:'translate(0,100)'},P.armL);el('rect',{x:-28,y:-16,width:56,height:120,rx:28,fill:o.top2},P.foreL);el('circle',{cx:0,cy:104,r:30,fill:o.skin},P.foreL);
  P.body=el('g',{},g);
  el('rect',{x:-104,y:-552,width:208,height:286,rx:64,fill:o.top},P.body);
  if(o.hood){el('path',{d:'M-78,-552 Q0,-486 78,-552 Q40,-600 0,-600 Q-40,-600 -78,-552Z',fill:'#15171f'},P.body);el('rect',{x:-58,y:-380,width:116,height:70,rx:22,fill:'#1a1c26'},P.body);el('path',{d:'M-22,-520 v70 M22,-520 v70',stroke:'#e8e4da','stroke-width':6,'stroke-linecap':'round'},P.body);el('path',{d:'M-86,-540 Q-96,-470 -90,-400',fill:'none',stroke:'#7a5137','stroke-width':16,'stroke-linecap':'round'},P.body);el('path',{d:'M86,-540 Q96,-470 90,-400',fill:'none',stroke:'#7a5137','stroke-width':16,'stroke-linecap':'round'},P.body);}
  else{const tr=o.trim||'#e3cfa6';el('path',{d:'M-50,-552 Q0,-506 50,-552',fill:'none',stroke:tr,'stroke-width':14,'stroke-linecap':'round'},P.body);el('rect',{x:-104,y:-300,width:208,height:34,rx:17,fill:tr},P.body);
    if(o.tote!==false){el('path',{d:'M-84,-540 Q-128,-440 -120,-330',fill:'none',stroke:'#c9b089','stroke-width':12,'stroke-linecap':'round'},P.body);el('rect',{x:-176,y:-340,width:112,height:130,rx:14,fill:'#f4ecd9'},P.body);el('path',{d:'M-120,-296 c-16,-20 -40,2 -20,22 l20,18 l20,-18 c20,-20 -4,-42 -20,-22Z',fill:'#e77a86'},P.body);}}
  P.armR=el('g',{},g);el('rect',{x:-28,y:-10,width:56,height:124,rx:28,fill:o.top2},P.armR);P.foreR=el('g',{transform:'translate(0,100)'},P.armR);el('rect',{x:-28,y:-16,width:56,height:120,rx:28,fill:o.top2},P.foreR);el('circle',{cx:0,cy:104,r:30,fill:o.skin},P.foreR);
  P.head=el('g',{},g);
  el('rect',{x:-24,y:-590,width:48,height:60,fill:o.skin2},P.head);
  el('circle',{cx:-96,cy:-650,r:20,fill:o.skin},P.head);el('circle',{cx:96,cy:-650,r:20,fill:o.skin},P.head);
  el('circle',{cx:0,cy:-660,r:100,fill:o.skin},P.head);
  if(o.long){el('path',{d:'M-104,-640 Q-112,-768 0,-772 Q112,-768 104,-640 Q96,-700 40,-726 Q-6,-690 -70,-690 Q-98,-676 -104,-640Z',fill:o.hair},P.head);el('circle',{cx:-98,cy:-622,r:9,fill:'#f2c14e'},P.head);el('circle',{cx:98,cy:-622,r:9,fill:'#f2c14e'},P.head);}
  else if(o.neat){el('path',{d:'M-104,-646 Q-114,-772 0,-776 Q114,-772 104,-646 Q92,-712 30,-722 Q-50,-728 -104,-646Z',fill:o.hair},P.head);}
  else{el('path',{d:'M-104,-650 Q-116,-742 -70,-764 L-78,-792 L-44,-772 L-34,-806 L-6,-776 L22,-808 L36,-774 L70,-790 L66,-758 Q116,-736 104,-650 Q94,-704 56,-716 Q10,-700 -40,-712 Q-90,-700 -104,-650Z',fill:o.hair},P.head);}
  P.face=el('g',{},P.head);
  P.cheekL=el('ellipse',{cx:-58,cy:-618,rx:22,ry:14,fill:'#f0767a',opacity:.25},P.face);P.cheekR=el('ellipse',{cx:58,cy:-618,rx:22,ry:14,fill:'#f0767a',opacity:.25},P.face);
  P.eyes=el('g',{},P.face);
  for(const sx of[-38,38]){el('ellipse',{cx:sx,cy:-656,rx:15,ry:20,fill:'#2a2030'},P.eyes);el('circle',{cx:sx+5,cy:-663,r:5.5,fill:'#fff'},P.eyes);}
  if(o.glasses)for(const sx of[-38,38]){el('circle',{cx:sx,cy:-656,r:30,fill:'none',stroke:'#1c1c24','stroke-width':6},P.face);}
  if(o.glasses)el('path',{d:'M-8,-658 h16',stroke:'#1c1c24','stroke-width':6},P.face);
  P.browL=el('path',{d:'M-56,-694 Q-38,-704 -20,-694',fill:'none',stroke:o.hair,'stroke-width':7,'stroke-linecap':'round'},P.face);
  P.browR=el('path',{d:'M20,-694 Q38,-704 56,-694',fill:'none',stroke:o.hair,'stroke-width':7,'stroke-linecap':'round'},P.face);
  P.mouth=el('path',{d:'',fill:'none',stroke:'#7a2f2f','stroke-width':6,'stroke-linecap':'round'},P.face);
  if(o.hood){P.hoodUp=el('path',{d:'M-124,-590 Q-136,-800 0,-806 Q136,-800 124,-590 Q110,-548 70,-548 L-70,-548 Q-110,-548 -124,-590Z M0,-752 a84,96 0 1 0 0.1,0Z','fill-rule':'evenodd',fill:'#232633',opacity:0},P.head);}
  P.back=el('g',{opacity:0},P.head);el('circle',{cx:0,cy:-662,r:104,fill:o.hair},P.back);if(o.long)el('path',{d:'M-112,-650 Q-122,-560 -100,-470 L100,-470 Q122,-560 112,-650Z',fill:o.hair},P.back);
  return P;
}
// natural blink: a quick close every few seconds, offset per character
function blinkAmt(t,off){const p=((t+off)%3.7);return p<0.07?1-p/0.07*0.9:p<0.14?0.1+(p-0.07)/0.07*0.9:1;}
function pose(P,p,G){
  const s=p.scale||1;
  P.root.setAttribute('transform',`translate(${p.x},${G-20+(p.y||0)}) rotate(${p.lean||0}) scale(${s*(p.sx||1)},${s*(p.sy||1)})`);
  P.root.setAttribute('opacity',p.opacity==null?1:p.opacity);
  P.legL.setAttribute('transform',`translate(-46,${-282-(p.liftL||0)})`);
  P.legR.setAttribute('transform',`translate(46,${-282-(p.liftR||0)})`);
  P.armL.setAttribute('transform',`translate(-96,-512) rotate(${p.armL||0})`);
  P.armR.setAttribute('transform',`translate(96,-512) rotate(${p.armR||0})`);
  if(P.foreL){P.foreL.setAttribute('transform',`translate(0,100) rotate(${p.elbowL||0})`);P.foreR.setAttribute('transform',`translate(0,100) rotate(${p.elbowR||0})`);
    // sleeves: the forearm wears whatever colour the clothes gave the upper arm
    for(const[u,f]of[[P.armL,P.foreL],[P.armR,P.foreR]]){const c=u.firstChild.getAttribute('fill');if(f.firstChild.getAttribute('fill')!==c)f.firstChild.setAttribute('fill',c);}}
  if(P.face)P.face.setAttribute('transform',`translate(${(p.turn||0)*16},0)`);
  if(P.back){const bk=p.back||0;P.back.setAttribute('opacity',bk);if(bk>0&&P.head.lastChild!==P.back)P.head.appendChild(P.back);}
  P.body.setAttribute('transform',`translate(0,${p.breath||0})`);
  P.head.setAttribute('transform',`translate(0,${(p.breath||0)*1.4}) rotate(${p.head||0} 0 -560) translate(0,${p.headY||0})`);
  const m=p.smile||0;P.mouth.setAttribute('d',`M-22,${-606-m*6} Q0,${-606+m*26} 22,${-606-m*6}`);
  const b=p.blink==null?1:p.blink;P.eyes.setAttribute('transform',`translate(${p.lookX||0},${p.lookY||0}) translate(0,-656) scale(1,${b}) translate(0,656)`);
  const sad=p.sad||0;P.browL.setAttribute('transform',`rotate(${-sad*16} -38 -696) translate(0,${-(p.brow||0)})`);P.browR.setAttribute('transform',`rotate(${sad*16} 38 -696) translate(0,${-(p.brow||0)})`);
  const bl=.25+(p.blush||0)*.6;P.cheekL.setAttribute('opacity',bl);P.cheekR.setAttribute('opacity',bl);
  if(P.hoodUp)P.hoodUp.setAttribute('opacity',p.hoodUp||0);
}
// where a hand is in scene coordinates (side 'L' or 'R' as seen by the viewer)
function handPos(p,side,G){const sx=side==='R'?96:-96;const a=((side==='R'?p.armR:p.armL)||0)*Math.PI/180,e=((side==='R'?p.elbowR:p.elbowL)||0)*Math.PI/180,L=(p.lean||0)*Math.PI/180,s=p.scale||1;
  const lx=(sx-100*Math.sin(a)-104*Math.sin(a+e))*s*(p.sx||1),ly=(-512+100*Math.cos(a)+104*Math.cos(a+e))*s*(p.sy||1);return{x:p.x+lx*Math.cos(L)-ly*Math.sin(L),y:G-20+(p.y||0)+lx*Math.sin(L)+ly*Math.cos(L)};}
function makeUmbrella(parent){const umb=el('g',{filter:'url(#sh)'},parent);const R=250,H=430;
  el('rect',{x:-6,y:-H-150,width:12,height:H+190,rx:6,fill:'#c8ccdc'},umb);el('path',{d:'M0,36 q0,34 -30,34',fill:'none',stroke:'#7a5137','stroke-width':14,'stroke-linecap':'round'},umb);
  let d=`M${-R},${-H} Q${-R},${-H-170} 0,${-H-180} Q${R},${-H-170} ${R},${-H}`;const n=4,w=2*R/n;for(let i=n;i>0;i--){const x1=-R+i*w,x0=x1-w;d+=` Q${(x0+x1)/2},${-H-44} ${x0},${-H}`;}
  el('path',{d:d+'Z',fill:'#11131c'},umb);for(let i=1;i<n;i++){const x=-R+i*w;el('path',{d:`M0,${-H-180} Q${x*.75},${-H-130} ${x},${-H}`,fill:'none',stroke:'#2a2e40','stroke-width':4},umb);}
  el('circle',{cx:0,cy:-H-184,r:9,fill:'#c8ccdc'},umb);return umb;}
