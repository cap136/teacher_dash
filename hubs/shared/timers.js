/* =====================================================================
   Teacher Dash timers: one timer engine for every page.

   A timer "preset" is a source + a style + options:
     source  "day"      follows the clock and your school day (Day wheel plan)
             "manual"   a quick timer you start, pause and add time to
             "routine"  a short list of steps, each with its own minutes
     style   wedge, ring, pie, bar, timeline, jar, battery, digital,
             words, clock, firstthen, tokens, steps

   Presets are made in Timer Studio (hubs/timers/). They are saved on this
   device (td:timerPresets) and published to every device in
   settings/YOUR-GITHUB-NAME-timers.js when GitHub is connected.
   Copies of the template have no timers file, so they start with the
   starter presets.

   TDTimer.mount(el, presetOrId, {controls:true|false}) -> {set(preset), destroy()}
   ===================================================================== */
(function(){
if(window.TDTimer)return;
const me=(document.currentScript&&document.currentScript.src)||"";
const BASE=me.replace(/hubs\/shared\/timers\.js(\?.*)?$/,"");
const HOST=/^([^.]+)\.github\.io$/i.exec(location.hostname);
const NAME=HOST?HOST[1].toLowerCase():"";
const FILE="settings/"+(NAME||"my")+"-timers.js";
if(NAME&&document.readyState==="loading")document.write('<script src="'+BASE+FILE+"?v="+Math.floor(Date.now()/60000)+'" onerror="this.remove()"><\/script>');

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const jget=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const uid=()=>Math.random().toString(36).slice(2,9);
const pic=(p,cls)=>window.TDPics?TDPics.html(p||"⭐",cls||"tdpic"):`<span class="${cls||"tdpic"}">${esc(p||"⭐")}</span>`;
const isImg=p=>/^(https?:|data:image|\.\.?\/|\/)/i.test(p||"");
const toMin=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||"");return m?+m[1]*60+ +m[2]:null};
const nice=sec=>{const m=Math.floor(sec/60);let h=Math.floor(m/60)%24;const ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+String(m%60).padStart(2,"0")+" "+ap};
const mmss=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(r).padStart(2,"0")};
const wordsLeft=s=>{s=Math.ceil(s);if(s<=0)return "Time's up!";if(s<60)return s+" second"+(s===1?"":"s")+" left";const m=Math.ceil(s/60);if(m<60)return m+" minute"+(m===1?"":"s")+" left";const h=Math.floor(m/60),r=m%60;return h+" hour"+(h>1?"s":"")+(r?" "+r+" min":"")+" left"};

/* ---------- styles and their options ---------- */
const STYLES={
 wedge:{n:"Red wedge",e:"🔴",fam:"Clock-style",d:"Like a Time Timer: the colored wedge shrinks as time runs out."},
 ring:{n:"Ring",e:"⭕",fam:"Clock-style",d:"A ring that empties, with the time in the middle."},
 pie:{n:"Activity wheel",e:"🎡",fam:"Clock-style",d:"Every activity or step as a slice, with a hand pointing to now."},
 clock:{n:"Real clock",e:"🕒",fam:"Numbers and clocks",d:"An analog clock with the time left shaded on its face."},
 digital:{n:"Big numbers",e:"🔢",fam:"Numbers and clocks",d:"A giant countdown, like 4:59."},
 words:{n:"Words",e:"💬",fam:"Numbers and clocks",d:"\"5 minutes left\" in big, friendly words."},
 bar:{n:"Shrinking bar",e:"▬",fam:"Bars and strips",d:"A bar that empties (or fills) as time goes by."},
 timeline:{n:"Timeline strip",e:"📏",fam:"Bars and strips",d:"Activities in a row, sized by time, with a Now line."},
 jar:{n:"Jar",e:"🫙",fam:"Bars and strips",d:"A jar that drains (or fills) as time goes by."},
 battery:{n:"Battery",e:"🔋",fam:"Bars and strips",d:"Battery bars go out one by one."},
 firstthen:{n:"First, then",e:"1️⃣",fam:"Picture steps",d:"First card with its timer, then the next card."},
 tokens:{n:"Token board",e:"⭐",fam:"Picture steps",d:"Tokens light up as time passes, or one per finished step."},
 steps:{n:"Picture steps",e:"🪜",fam:"Picture steps",d:"Each step in a row; done steps get a check."}
};
const COLORS=["#e2453c","#ff8a00","#f2c200","#2bb673","#1e88e5","#5b3c88","#d81b60","#1d1626"];
const OPT_DEF={color:"#e2453c",warn:1,warnColor:"#f2c200",label:true,digits:true,next:true,chime:true,speak:false,dir:"empty",
 face:"fit",ticks:"auto",nums:true,count:"all",pics:true,names:false,hand:true,fade:true,tokens:5,token:"⭐",perStep:false,cells:5,size:1,bg:"none",controls:true,autoNext:true};
/* which options each style uses (the Studio shows only these) */
const USES={
 wedge:["face","ticks","nums","color"],ring:["color","dir"],pie:["count","pics","names","hand","fade"],clock:["color","nums"],
 digital:["color"],words:[],bar:["dir","color"],timeline:["count","pics","names","fade"],jar:["dir","color"],battery:["cells","color"],
 firstthen:["color"],tokens:["tokens","token","perStep"],steps:["count","pics","names"]
};

/* ---------- starter presets (what a fresh copy of the template starts with) ---------- */
const STARTERS=[
 {id:"s-left",name:"Time left in this activity",emoji:"⏳",source:"day",style:"wedge",opts:{face:"fit"}},
 {id:"s-day",name:"Our day wheel",emoji:"🎡",source:"day",style:"pie",opts:{pics:true,digits:false}},
 {id:"s-next3",name:"Next 3 activities",emoji:"📏",source:"day",style:"timeline",opts:{count:"3",names:true}},
 {id:"s-ftday",name:"First, then (by the clock)",emoji:"1️⃣",source:"day",style:"firstthen",opts:{}},
 {id:"s-5",name:"5-minute timer",emoji:"🔴",source:"manual",min:5,label:"Timer",pic:"⏱️",style:"wedge",opts:{face:"60",warn:1}},
 {id:"s-work",name:"Work, then break",emoji:"✏️",source:"manual",min:10,label:"Work",pic:"✏️",then:{what:"Break",pic:"🧸"},style:"firstthen",opts:{}},
 {id:"s-clean",name:"Clean up",emoji:"🧹",source:"manual",min:3,label:"Clean up",pic:"🧹",style:"jar",opts:{color:"#1e88e5"}},
 {id:"s-stars",name:"Earn 5 stars",emoji:"⭐",source:"manual",min:10,label:"Work time",pic:"✏️",style:"tokens",opts:{tokens:5,token:"⭐"}},
 {id:"s-big",name:"Big countdown",emoji:"🔢",source:"manual",min:2,label:"Line up",pic:"🚶",style:"digital",opts:{color:"#1d1626"}},
 {id:"s-batt",name:"Battery break",emoji:"🔋",source:"manual",min:5,label:"Break",pic:"🧸",style:"battery",opts:{cells:5,color:"#2bb673"}},
 {id:"s-hands",name:"Wash hands",emoji:"🧼",source:"routine",style:"steps",steps:[{what:"Wet hands",pic:"💧",min:0.5},{what:"Soap",pic:"🧼",min:0.5},{what:"Scrub",pic:"🙌",min:0.5},{what:"Rinse",pic:"🚰",min:0.5},{what:"Dry",pic:"🧻",min:0.5}],opts:{autoNext:true,speak:true,names:true}},
 {id:"s-arrive",name:"Morning arrival",emoji:"🎒",source:"routine",style:"steps",steps:[{what:"Hang up backpack",pic:"🎒",min:2},{what:"Wash hands",pic:"🧼",min:2},{what:"Breakfast",pic:"🥣",min:10},{what:"Morning work",pic:"✏️",min:10}],opts:{autoNext:false,names:true}}
];
function presets(){const l=jget("td:timerPresets",null);if(Array.isArray(l))return l;if(Array.isArray(window.TD_TIMERS))return JSON.parse(JSON.stringify(window.TD_TIMERS));return JSON.parse(JSON.stringify(STARTERS))}
function savePresets(l){const ok=jset("td:timerPresets",l);publishSoon();return ok}
function find(id){return presets().find(p=>p.id===id)||null}
const opts=P=>Object.assign({},OPT_DEF,(P&&P.opts)||{});

/* ---------- the day plan, in seconds since midnight ---------- */
function dayPlan(){
 if(window.TDDay&&TDDay.laid){const d=TDDay.laid();return{S:d.S*60,E:d.E*60,segs:d.L.map(x=>({what:x.what,pic:x.pic,a:x.a*60,b:x.b*60}))}}
 const c=Object.assign({},window.TEACHER_DASH||{},jget("td:cfg",{}));const S=(c.schedule||[]).map(x=>({what:x.what,pic:x.pic,a:toMin(x.start)*60,b:toMin(x.end)*60})).filter(x=>x.a>=0&&x.b>x.a).sort((x,y)=>x.a-y.a);
 return{S:S.length?S[0].a:28800,E:S.length?S[S.length-1].b:52200,segs:S}}
const nowSec=()=>{const d=new Date();return d.getHours()*3600+d.getMinutes()*60+d.getSeconds()+d.getMilliseconds()/1000};

/* ---------- a running timer: works the same for manual and routine ---------- */
function steps(P){if(P.source==="routine")return (P.steps||[]).filter(s=>+s.min>0).map(s=>({what:s.what||"",pic:s.pic||"",sec:Math.round(+s.min*60)}));
 return[{what:P.label||P.name||"Timer",pic:P.pic||"⏱️",sec:Math.round((+P.min||5)*60)}]}
function newRun(){return{idx:0,acc:0,at:0}}
const running=r=>!!r.at;
function stepElapsed(r){return r.acc+(r.at?(Date.now()-r.at)/1000:0)}
/* move on through finished steps (when Auto next is on) */
function settle(P,r,O,onEnd){const S=steps(P);let moved=false;
 while(r.idx<S.length){const e=stepElapsed(r);if(e<S[r.idx].sec)break;
  if(!O.autoNext&&P.source==="routine"&&r.idx<S.length-1){if(!r.held){r.held=true;onEnd&&onEnd(S[r.idx],S[r.idx+1])}break}
  const over=e-S[r.idx].sec;const was=S[r.idx];r.idx++;r.acc=over;if(r.at)r.at=Date.now();r.held=false;moved=true;onEnd&&onEnd(was,S[r.idx]);
  if(r.idx>=S.length){r.at=0;r.acc=0;break}}
 return moved}

/* ---------- the model every style draws from ---------- */
function model(P,r){
 if(P.source==="day"){const D=dayPlan(),t=nowSec();const segs=D.segs;let i=segs.findIndex(x=>t>=x.a&&t<x.b);const nx=segs.find(x=>x.a>t)||null;
  const before=t<D.S,after=segs.length?t>=segs[segs.length-1].b:true;
  const cur=i>=0?segs[i]:null;
  return{kind:"day",segs,S:D.S,E:D.E,t,idx:i>=0?i:(nx?segs.indexOf(nx):segs.length),cur,next:i>=0?segs[i+1]||null:nx,left:cur?cur.b-t:0,total:cur?cur.b-cur.a:1,before,after,run:true,empty:!segs.length}}
 const S=steps(P);let a=0;const segs=S.map(s=>{const o={what:s.what,pic:s.pic,a,b:a+s.sec};a=o.b;return o});
 const i=Math.min(r.idx,segs.length);const cur=segs[i]||null;const e=cur?Math.min(stepElapsed(r),cur.b-cur.a):0;const t=cur?cur.a+e:a;
 const then=P.source==="manual"&&P.then&&(P.then.what||P.then.pic)?{what:P.then.what,pic:P.then.pic,a:a,b:a}:null;
 return{kind:P.source,segs,S:0,E:a,t,idx:i,cur,next:cur?(segs[i+1]||then):null,left:cur?(cur.b-cur.a)-e:0,total:cur?cur.b-cur.a:1,before:!running(r)&&i===0&&r.acc===0,after:i>=segs.length,run:running(r),held:!!r.held,empty:!segs.length}}

/* ---------- drawing ---------- */
function colorNow(M,O){return M.cur&&O.warn>0&&M.left<=O.warn*60&&M.left>0?O.warnColor:O.color}
const frac=M=>M.cur?Math.max(0,Math.min(1,M.left/M.total)):0;
function polar(cx,cy,r,a){return[cx+r*Math.sin(a),cy-r*Math.cos(a)]}
function arcPath(cx,cy,r,a0,a1){if(a1-a0>=Math.PI*2-1e-4)return `M${cx} ${cy-r} A${r} ${r} 0 1 1 ${cx-0.01} ${cy-r} Z`;const[x0,y0]=polar(cx,cy,r,a0),[x1,y1]=polar(cx,cy,r,a1);return `M${cx} ${cy} L${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1-a0>Math.PI?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`}
/* the window of activities a style shows ("all", or N starting with now) */
function windowSegs(M,O){if(O.count==="all"||!M.segs.length)return M.segs.map((x,i)=>({...x,i}));const n=Math.max(1,+O.count||3);let i=M.cur?M.idx:(M.next?M.segs.indexOf(M.next):M.after?M.segs.length-n:0);i=Math.max(0,Math.min(i,M.segs.length-n));return M.segs.slice(i,i+n).map((x,k)=>({...x,i:i+k}))}
const PAL=["#5b8def","#f4a340","#46b07a","#e2607a","#9b6fd1","#3bb8c4","#e6c229","#7d8b99","#ef7d4f","#58a55c"];

const DRAW={
 wedge(M,O){const R=90,sixty=O.face==="60";const span=sixty?3600:M.total;const f=M.cur?Math.max(0,Math.min(1,M.left/span)):0;const c=colorNow(M,O);
  let ticks="",nums="";const tk=O.ticks==="none"?0:(sixty?60:Math.min(60,Math.max(4,Math.round(M.total/60))));
  for(let k=0;k<tk;k++){const a=k/tk*Math.PI*2,big=sixty?k%5===0:true;const[x1,y1]=polar(100,100,R,a),[x2,y2]=polar(100,100,R-(big?9:4),a);ticks+=`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#333" stroke-width="${big?2:1}"/>`}
  if(O.nums&&sixty)for(let k=0;k<12;k++){const[x,y]=polar(100,100,R+11,-k/12*Math.PI*2);nums+=`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="11" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="currentColor">${k*5}</text>`}
  /* the wedge runs counterclockwise from 12, like a Time Timer */
  const wedge=f<=0?"":f>=0.999?`<circle cx="100" cy="100" r="${R}" fill="${c}"/>`:(()=>{const a=-f*Math.PI*2;const[x,y]=polar(100,100,R,a);return `<path d="M100 100 L100 ${100-R} A${R} ${R} 0 ${f>.5?1:0} 0 ${x.toFixed(2)} ${y.toFixed(2)} Z" fill="${c}"/>`})();
  return svgBox(`<circle cx="100" cy="100" r="${R+3}" fill="#fff" stroke="#333" stroke-width="2"/>${wedge}${ticks}${nums}<circle cx="100" cy="100" r="8" fill="#333"/>`,O.nums&&sixty?22:6)},
 ring(M,O){const R=80,f=frac(M),c=colorNow(M,O),C=2*Math.PI*R,shown=O.dir==="fill"?1-f:f;
  return `<div class="tt-ringwrap">${svgBox(`<circle cx="100" cy="100" r="${R}" fill="none" stroke="rgba(127,127,127,.22)" stroke-width="20"/><circle cx="100" cy="100" r="${R}" fill="none" stroke="${c}" stroke-width="20" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C*(1-shown)).toFixed(2)}" transform="rotate(-90 100 100)"/>`,6)}<div class="tt-ringmid">${M.cur?`<b>${mmss(M.left)}</b>`:""}</div></div>`},
 pie(M,O){const W=windowSegs(M,O);if(!W.length)return empty("No activities yet.");const S=W[0].a,E=W[W.length-1].b,span=E-S||1,R=94;const ang=s=>(s-S)/span*Math.PI*2;
  let svg=W.map(x=>`<path d="${arcPath(100,100,R,ang(x.a),ang(x.b))}" fill="${PAL[x.i%PAL.length]}" stroke="#fff" stroke-width="1.5" opacity="${O.fade&&M.t>=x.b?.35:1}"/>`).join("");
  if(O.hand&&M.t>=S&&M.t<=E){const[x,y]=polar(100,100,R+4,ang(M.t));svg+=`<line x1="100" y1="100" x2="${x.toFixed(2)}" y2="${y.toFixed(2)}" stroke="#222" stroke-width="3" stroke-linecap="round"/><circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="4" fill="#222"/>`}
  const lbl=(O.pics||O.names)?W.map(x=>{const fr=(x.b-x.a)/span,[px,py]=polar(100,100,R*.66,ang((x.a+x.b)/2));const s=Math.max(7,Math.min(W.length<=4?24:16,fr*120));return `<span class="tt-pl" style="left:${((px+6)/212*100).toFixed(2)}%;top:${((py+6)/212*100).toFixed(2)}%;--s:${s.toFixed(1)};opacity:${O.fade&&M.t>=x.b?.45:1}">${O.pics?pic(x.pic):""}${O.names?`<em>${esc(x.what)}</em>`:""}</span>`}).join(""):"";
  return `<div class="tt-piewrap">${svgBox(`<circle cx="100" cy="100" r="${R+2}" fill="#fff"/>${svg}`,6)}<div class="tt-pielbl">${lbl}</div></div>`},
 clock(M,O){const R=90,d=new Date(),c=colorNow(M,O);const mA=(d.getMinutes()+d.getSeconds()/60)/60*Math.PI*2,hA=((d.getHours()%12)+d.getMinutes()/60)/12*Math.PI*2;
  let shade="";if(M.cur&&M.left>0){const l=Math.min(M.left,3600);shade=`<path d="${arcPath(100,100,R-4,mA,mA+l/3600*Math.PI*2)}" fill="${c}" opacity=".55"/>`}
  let t="";for(let k=0;k<60;k++){const a=k/60*Math.PI*2,big=k%5===0;const[x1,y1]=polar(100,100,R,a),[x2,y2]=polar(100,100,R-(big?8:3),a);t+=`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#333" stroke-width="${big?2:.8}"/>`}
  if(O.nums)for(let k=1;k<=12;k++){const[x,y]=polar(100,100,R-18,k/12*Math.PI*2);t+=`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="14" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#1d1626">${k}</text>`}
  const[hx,hy]=polar(100,100,R*.5,hA),[mx,my]=polar(100,100,R*.78,mA);
  return svgBox(`<circle cx="100" cy="100" r="${R+3}" fill="#fff" stroke="#333" stroke-width="3"/>${shade}${t}<line x1="100" y1="100" x2="${hx.toFixed(2)}" y2="${hy.toFixed(2)}" stroke="#1d1626" stroke-width="6" stroke-linecap="round"/><line x1="100" y1="100" x2="${mx.toFixed(2)}" y2="${my.toFixed(2)}" stroke="#1d1626" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#1d1626"/>`,6)},
 digital(M,O){return `<div class="tt-digital" style="color:${colorNow(M,O)}">${M.cur?mmss(M.left):"0:00"}</div>`},
 words(M,O){const l=M.cur?M.left:0;return `<div class="tt-words" style="color:${colorNow(M,O)}">${l>0&&l<=30?"Almost done!":esc(wordsLeft(l))}</div>`},
 bar(M,O){const f=frac(M),w=O.dir==="fill"?1-f:f;return `<div class="tt-bar"><i style="width:${(w*100).toFixed(2)}%;background:${colorNow(M,O)}"></i></div>`},
 timeline(M,O){const W=windowSegs(M,O);if(!W.length)return empty("No activities yet.");const S=W[0].a,E=W[W.length-1].b,span=E-S||1;
  const pos=M.t>=S&&M.t<=E?(M.t-S)/span*100:null;
  return `<div class="tt-tl">${W.map(x=>`<div class="tt-tlb ${M.cur===M.segs[x.i]?"on":""}" style="flex:${x.b-x.a} 0 0;--c:${PAL[x.i%PAL.length]};opacity:${O.fade&&M.t>=x.b?.45:1}">${O.pics?pic(x.pic):""}${O.names?`<span>${esc(x.what)}</span>`:""}</div>`).join("")}${pos!=null?`<i class="tt-now" style="left:${pos.toFixed(2)}%"></i>`:""}</div>`},
 jar(M,O){const f=frac(M),lvl=O.dir==="fill"?1-f:f,c=colorNow(M,O);const top=30,bot=190,h=(bot-top)*lvl;
  return svgBox(`<defs><clipPath id="jarc"><path d="M55 30 h90 v12 q12 6 12 22 v112 q0 14 -14 14 h-86 q-14 0 -14 -14 v-112 q0 -16 12 -22z"/></clipPath></defs><g clip-path="url(#jarc)"><rect x="30" y="0" width="140" height="200" fill="#fff"/><rect x="30" y="${(bot-h).toFixed(1)}" width="140" height="${h.toFixed(1)}" fill="${c}" opacity=".85"/><path d="M30 ${(bot-h).toFixed(1)} q20 -6 35 0 t35 0 t35 0 t35 0" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/></g><path d="M55 30 h90 v12 q12 6 12 22 v112 q0 14 -14 14 h-86 q-14 0 -14 -14 v-112 q0 -16 12 -22z" fill="none" stroke="#333" stroke-width="4"/><rect x="50" y="18" width="100" height="14" rx="4" fill="#8a6d4b"/>`,4)},
 battery(M,O){const n=Math.max(2,Math.min(10,+O.cells||5)),on=M.cur?Math.ceil(frac(M)*n):0,c=on<=1&&M.cur?O.warnColor:O.color;
  return `<div class="tt-batt"><div class="tt-bcase">${Array.from({length:n},(_,k)=>`<i style="background:${n-k<=on?c:"transparent"}"></i>`).join("")}</div><span class="tt-bcap"></span></div>`},
 firstthen(M,O){if(!M.cur&&!M.next)return empty(M.after?"All done!":"Nothing yet.");const f=frac(M);
  return `<div class="tt-ft"><div class="tt-c on"><small>First</small>${M.cur?pic(M.cur.pic)+`<b>${esc(M.cur.what)}</b><span class="tt-mini"><i style="width:${(f*100).toFixed(1)}%;background:${colorNow(M,O)}"></i></span>`:`<b>Not yet</b>`}</div><div class="tt-arr">➜</div><div class="tt-c"><small>Then</small>${M.next?pic(M.next.pic)+`<b>${esc(M.next.what)}</b>`:`${pic("🎉")}<b>All done!</b>`}</div></div>`},
 tokens(M,O){let n,lit;if(O.perStep&&M.segs.length>1){n=M.segs.length;lit=Math.min(n,M.idx)}else{n=Math.max(1,Math.min(20,+O.tokens||5));lit=M.after?n:(M.cur?Math.floor((1-frac(M))*n+1e-6):0)}
  return `<div class="tt-tok" style="--n:${Math.min(n,10)}">${Array.from({length:n},(_,k)=>`<span class="${k<lit?"on":""}">${pic(O.token||"⭐")}</span>`).join("")}</div>`},
 steps(M,O){const W=windowSegs(M,O);if(!W.length)return empty("No steps yet.");
  return `<div class="tt-steps">${W.map(x=>{const done=M.t>=x.b||M.idx>x.i,on=M.idx===x.i;return `<div class="tt-st ${on?"on":""} ${done?"done":""}">${O.pics?pic(x.pic):""}${O.names?`<b>${esc(x.what)}</b>`:""}${on?`<span class="tt-mini"><i style="width:${(frac(M)*100).toFixed(1)}%;background:${colorNow(M,O)}"></i></span>`:""}${done?`<span class="tt-ck">✓</span>`:""}</div>`}).join("")}</div>`}
};
function svgBox(inner,pad){return `<svg class="tt-svg" viewBox="${-pad} ${-pad} ${200+pad*2} ${200+pad*2}" aria-hidden="true">${inner}</svg>`}
function empty(t){return `<div class="tt-empty">${esc(t)}</div>`}

function view(P,M,O){
 if(M.empty)return empty(P.source==="day"?"No school day yet. Add it with ✏️ Edit day on the Day wheel.":"No steps yet.");
 const top=O.label&&!["firstthen","steps"].includes(P.style)?(M.cur?`<div class="tt-lbl">${pic(M.cur.pic)}<b>${esc(M.cur.what)}</b></div>`:M.after?`<div class="tt-lbl">${pic("🎉")}<b>All done!</b></div>`:M.kind==="day"&&M.before&&M.next?`<div class="tt-lbl">${pic(M.next.pic)}<b>School starts at ${nice(M.next.a)}</b></div>`:""):"";
 const dig=O.digits&&!["digital","ring","words"].includes(P.style)&&M.cur?`<div class="tt-dig">${mmss(M.left)} <small>left</small></div>`:"";
 const nx=O.next&&!["firstthen","steps","timeline"].includes(P.style)&&M.next&&M.cur?`<div class="tt-next">Next: ${pic(M.next.pic)} ${esc(M.next.what)}${M.kind==="day"?" at "+nice(M.next.a):""}</div>`:"";
 const held=M.held?`<div class="tt-held">✅ Done? Tap <b>Next step</b>.</div>`:"";
 return `${top}<div class="tt-main tt-s-${P.style}">${(DRAW[P.style]||DRAW.wedge)(M,O)}</div>${dig}${held}${nx}`}

/* ---------- sounds ---------- */
let AC=null;function chime(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const c=AC;[0,.3,.6].forEach((t,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=[660,880,990][i];o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.22,c.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+t+.5);o.start(c.currentTime+t);o.stop(c.currentTime+t+.55)})}catch(e){}}
function say(t){try{if(t&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(t);u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(e){}}

/* ---------- mount a timer into a box ---------- */
function mount(el,P0,mo){mo=mo||{};let P=typeof P0==="string"?find(P0):P0;let r=newRun();let lastIdx=null,lastDayCur=null;
 el.classList.add("tt");
 const draw=()=>{if(!P){el.innerHTML=empty("This timer was deleted. Pick another one.");return}
  const O=opts(P);el.style.setProperty("--tt-size",O.size||1);el.dataset.bg=O.bg||"none";
  const ctl=P.source!=="day"&&mo.controls!==false&&O.controls!==false;
  el.innerHTML=`<div class="tt-view"></div>${ctl?`<div class="tt-ctl"><button type="button" data-t="go"></button><button type="button" data-t="plus">+1 min</button>${P.source==="routine"?`<button type="button" data-t="next">Next step ▶</button>`:""}<button type="button" data-t="reset">↺ Reset</button></div>`:""}`;
  el.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>act(b.dataset.t));
  el.querySelector(".tt-view").onclick=()=>{if(ctl)act("go")};
  tick(true)};
 const onEnd=(was,nx)=>{const O=opts(P);if(O.chime)chime();if(O.speak)say(nx?"Next, "+nx.what:"All done!")};
 const act=a=>{const S=steps(P);
  if(a==="go"){if(r.idx>=S.length){r=newRun()}if(r.at){r.acc=stepElapsed(r);r.at=0}else{r.at=Date.now();if(opts(P).speak&&r.acc===0&&S[r.idx])say(S[r.idx].what)}}
  if(a==="plus"&&r.idx<S.length){r.acc-=60}
  if(a==="next"&&r.idx<S.length){const was=S[r.idx];r.idx++;r.acc=0;r.held=false;if(r.at)r.at=Date.now();if(r.idx>=S.length)r.at=0;onEnd(was,S[r.idx])}
  if(a==="reset"){r=newRun()}
  tick(true)};
 const tick=force=>{if(!el.isConnected){clearInterval(iv);return}if(!P)return;const O=opts(P);
  if(P.source!=="day")settle(P,r,O,onEnd);
  const M=model(P,r);
  if(P.source==="day"){if(lastDayCur!==null&&M.cur!==lastDayCur&&M.cur&&(!lastDayCur||M.cur.a!==lastDayCur.a))onEnd(lastDayCur,M.cur);lastDayCur=M.cur}
  const v=el.querySelector(".tt-view");if(v)v.innerHTML=view(P,M,O);
  const g=el.querySelector('[data-t="go"]');if(g){const S=steps(P);g.textContent=r.at?"⏸ Pause":r.idx>=S.length?"↺ Again":(r.acc>0||r.idx>0)?"▶ Keep going":"▶ Start";g.classList.toggle("on",!r.at)}
  const nb=el.querySelector('[data-t="next"]');if(nb)nb.classList.toggle("hot",!!r.held)};
 const iv=setInterval(()=>tick(),500);
 draw();
 return{set(p){P=typeof p==="string"?find(p):p;r=newRun();draw()},redraw:draw,destroy(){clearInterval(iv)},run:()=>r}}

/* ---------- publishing presets to every device ---------- */
function gh(){let tok=jget("td:ghToken",""),repo=jget("td:ghRepo","");if(!repo&&NAME){const p=location.pathname.split("/").filter(Boolean)[0];if(p)repo=NAME+"/"+p}return{tok,repo,auto:jget("td:ghAuto",true),on:!!(tok&&repo)}}
function fileText(){return "/* MY TIMER PRESETS ("+(NAME||"my")+")\n   Made with Teacher Dash Timer Studio on "+new Date().toLocaleDateString()+".\n   Change them in Timer Studio (hubs/timers/). */\n\nwindow.TD_TIMERS = "+JSON.stringify(presets(),null,1)+";\n"}
let pt;function publishSoon(){const g=gh();if(g.on&&g.auto!==false){clearTimeout(pt);pt=setTimeout(publish,1500)}}
function publish(){const g=gh();if(!g.on)return Promise.resolve(false);const url="https://api.github.com/repos/"+g.repo+"/contents/"+FILE,H={"Accept":"application/vnd.github+json","Authorization":"Bearer "+g.tok};
 note("busy");return fetch(url,{headers:H}).then(r=>r.status===404?{}:r.json()).then(j=>fetch(url,{method:"PUT",headers:H,body:JSON.stringify({message:"Update timer presets from Timer Studio",content:btoa(unescape(encodeURIComponent(fileText()))),sha:j.sha})})).then(r=>{note(r.ok?"ok":"err");return r.ok}).catch(()=>{note("err");return false})}
function note(s){document.dispatchEvent(new CustomEvent("tdtimer:publish",{detail:s}))}
function download(){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([fileText()],{type:"text/javascript"}));a.download=(NAME||"my")+"-timers.js";document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),500)}

/* ---------- styles ---------- */
const css=document.createElement("style");css.textContent=`
.tt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5em;min-height:0;height:100%;container-type:size;font-size:calc(16px * var(--tt-size,1));color:inherit;text-align:center}
.tt[data-bg=white]{background:#fff;color:#1d1626;border-radius:18px;padding:10px}.tt[data-bg=dark]{background:#14182b;color:#f1f4ff;border-radius:18px;padding:10px}.tt[data-bg=soft]{background:#f6f1fb;color:#1d1626;border-radius:18px;padding:10px}
.tt-view{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4em;cursor:default}
.tt-main{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
.tt-svg{height:100%;max-height:min(100cqh,100cqw);max-width:100%;aspect-ratio:1;display:block;overflow:visible}
.tt .tdpic,.tt img.tdpic{width:1.4em;height:1.4em;object-fit:contain;vertical-align:middle;display:inline-grid;place-items:center;line-height:1}
.tt-lbl{display:flex;align-items:center;gap:.4em;font:600 clamp(18px,6cqmin,46px) Fredoka,Nunito,sans-serif}.tt-lbl .tdpic{font-size:1.1em}
.tt-dig{font:700 clamp(16px,6cqmin,44px) Fredoka,Nunito,sans-serif}.tt-dig small{font-size:.6em;opacity:.7}
.tt-next{font-weight:800;font-size:clamp(13px,3.6cqmin,26px);opacity:.85}
.tt-held{font-weight:800;font-size:clamp(13px,3.6cqmin,24px);background:#fff4c2;color:#1d1626;border-radius:10px;padding:.2em .6em}
.tt-empty{opacity:.75;font-weight:800;padding:1em}
.tt-ringwrap,.tt-piewrap{position:relative;height:100%;max-height:min(100cqh,100cqw);aspect-ratio:1;max-width:100%}.tt-ringwrap .tt-svg,.tt-piewrap .tt-svg{width:100%;height:100%}
.tt-ringmid{position:absolute;inset:0;display:grid;place-items:center;font:700 clamp(18px,13cqmin,110px) Fredoka,Nunito,sans-serif}
.tt-pielbl{position:absolute;inset:0;pointer-events:none}.tt-pl{position:absolute;transform:translate(-50%,-50%);font-size:calc(var(--s) * .45cqmin);line-height:1;display:flex;flex-direction:column;align-items:center}
.tt-pl em{font-style:normal;font-weight:900;font-size:.42em;background:rgba(255,255,255,.85);color:#1d1626;border-radius:4px;padding:0 .2em;white-space:nowrap;max-width:9em;overflow:hidden;text-overflow:ellipsis}
.tt-digital{font:700 clamp(40px,min(34cqw,60cqh),420px)/1 Fredoka,Nunito,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.tt-words{font:700 clamp(28px,min(13cqw,26cqh),160px)/1.05 Fredoka,Nunito,sans-serif;max-width:95%}
.tt-bar{width:92%;height:clamp(40px,22cqh,160px);border:4px solid currentColor;border-radius:999px;overflow:hidden;background:rgba(127,127,127,.15)}.tt-bar i{display:block;height:100%;border-radius:999px;transition:width .5s linear}
.tt-tl{position:relative;display:flex;width:96%;height:clamp(70px,40cqh,260px);border:3px solid currentColor;border-radius:14px;overflow:visible;background:#fff}
.tt-tlb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.2em;background:color-mix(in srgb,var(--c) 35%,#fff);border-top:.5em solid var(--c);border-right:2px solid #fff;color:#1d1626;font-weight:800;font-size:clamp(11px,3cqmin,22px);overflow:hidden;min-width:1.5em}.tt-tlb .tdpic{font-size:1.8em}.tt-tlb.on{outline:4px solid #1d1626;outline-offset:-4px}
.tt-tlb:first-child{border-radius:11px 0 0 11px}.tt-tlb:last-of-type{border-radius:0 11px 11px 0;border-right:none}
.tt-now{position:absolute;top:-10px;bottom:-10px;width:5px;margin-left:-2px;background:#e2453c;border-radius:3px}
.tt-batt{display:flex;align-items:center;width:min(90cqw,105cqh);aspect-ratio:2.3;max-height:100%}.tt-bcase{flex:1;height:100%;border:6px solid currentColor;border-radius:16px;display:flex;gap:5px;padding:6px}.tt-bcase i{flex:1;border-radius:6px;transition:background .3s}.tt-bcap{width:12px;height:40%;background:currentColor;border-radius:0 6px 6px 0}
.tt-ft{display:flex;align-items:stretch;gap:3cqw;width:100%;height:100%;justify-content:center}.tt-c{flex:1;max-width:46%;border:4px solid currentColor;border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em;padding:.6em;background:rgba(255,255,255,.6);color:#1d1626}.tt-c.on{background:#fff;box-shadow:0 0 0 6px #ffcf3f}
.tt-c small{font-weight:900;text-transform:uppercase;letter-spacing:.06em;font-size:clamp(12px,3cqmin,22px)}.tt-c .tdpic{font-size:clamp(40px,22cqmin,180px)}.tt-c b{font:600 clamp(18px,6cqmin,48px) Fredoka,Nunito,sans-serif}.tt-arr{align-self:center;font-size:clamp(24px,8cqmin,64px)}
.tt-mini{display:block;width:90%;height:.7em;border-radius:99px;background:rgba(127,127,127,.25);overflow:hidden}.tt-mini i{display:block;height:100%}
.tt-tok{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:2cqmin;width:96%;max-width:calc(var(--n) * 26cqh)}.tt-tok span{aspect-ratio:1;min-width:0;border:3px dashed currentColor;border-radius:18%;display:grid;place-items:center;font-size:calc(min(60cqw / var(--n),22cqh));opacity:.35;filter:grayscale(1)}.tt-tok span .tdpic{font-size:1em}.tt-tok span.on{opacity:1;filter:none;border-style:solid;background:#fff8d6}
.tt-steps{display:flex;gap:1.5cqmin;width:98%;justify-content:center}.tt-st{position:relative;flex:1 1 0;min-width:0;max-width:12em;border:3px solid currentColor;border-radius:16px;padding:.4em;display:flex;flex-direction:column;align-items:center;gap:.25em;background:rgba(255,255,255,.55);color:#1d1626}
.tt-st .tdpic{font-size:clamp(28px,12cqmin,110px)}.tt-st b{font-size:clamp(12px,3.4cqmin,26px)}.tt-st.on{background:#fff;box-shadow:0 0 0 5px #ffcf3f;transform:scale(1.05)}.tt-st.done{opacity:.5}.tt-ck{position:absolute;top:-.4em;right:-.3em;background:#2bb673;color:#fff;border-radius:50%;width:1.4em;height:1.4em;display:grid;place-items:center;font-weight:900}
.tt-ctl{display:flex;gap:.5em;flex-wrap:wrap;justify-content:center}.tt-ctl button{font:inherit;font-weight:900;font-size:clamp(14px,3cqmin,20px);border:2px solid currentColor;background:rgba(255,255,255,.85);color:#1d1626;border-radius:12px;padding:.35em .9em;min-height:44px;cursor:pointer}.tt-ctl button.on{background:#ffcf3f}.tt-ctl button.hot{background:#2bb673;color:#fff}
`;document.head.appendChild(css);

window.TDTimer={mount,presets,savePresets,find,STYLES,USES,OPT_DEF,COLORS,STARTERS,publish,download,gh,uid,model,steps,newRun};
})();
