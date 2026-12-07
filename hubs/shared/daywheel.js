/* =====================================================================
   Day wheel and visual timeline, shared by Teacher Dash, Screens and
   the My Day student page.

   The day plan: how long the school day is (start and end time) and the
   activities in order, each with minutes. It is saved with your Teacher
   Dash settings (td:cfg -> dayPlan), so when Teacher Dash publishes your
   settings, every device (and every student device) gets the same day.
   With no plan yet, it starts from your Today schedule.

   TDDay.mount(el, {view:"day"|"left"|"timeline", edit:true|false, onSave})
   TDDay.edit(onSave)
   ===================================================================== */
(function(){
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const get=(k,d)=>{try{const v=localStorage.getItem("td:"+k);return v?JSON.parse(v):d}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem("td:"+k,JSON.stringify(v));return true}catch(e){return false}};
const toMin=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||"");return m?+m[1]*60+ +m[2]:null};
const toHM=m=>String(Math.floor(m/60)%24).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const nice=m=>{let h=Math.floor(m/60)%24;const ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+String(m%60).padStart(2,"0")+" "+ap};
const dur=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?(h+" hr"+(r?" "+r+" min":"")):r+" min"};
const pic=(p,cls)=>window.TDPics?TDPics.html(p||"⭐",cls||"tdpic"):(/^(https?:|data:)/.test(p||"")?`<img class="${cls||""}" src="${esc(p)}" alt="">`:`<span class="${cls||""}">${esc(p||"⭐")}</span>`);
const PAL=["#5b8def","#f4a340","#46b07a","#e2607a","#9b6fd1","#3bb8c4","#e6c229","#7d8b99","#ef7d4f","#58a55c"];
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()+d.getSeconds()/60};

function cfg(){return Object.assign({},window.TEACHER_DASH||{},get("cfg",{}))}
function fromSchedule(){const S=(cfg().schedule||[]).map(x=>({...x,a:toMin(x.start),b:toMin(x.end)})).filter(x=>x.a!=null&&x.b!=null&&x.b>x.a).sort((x,y)=>x.a-y.a);
 if(!S.length)return{start:"08:00",end:"14:30",acts:[]};
 const acts=[];let t=S[0].a;S.forEach(x=>{if(x.a>t)acts.push({what:"Free time",pic:"🙂",min:x.a-t});acts.push({what:x.what,pic:x.pic||"",min:x.b-x.a});t=x.b});
 return{start:toHM(S[0].a),end:toHM(t),acts}}
function plan(){const p=cfg().dayPlan;return p&&p.start&&Array.isArray(p.acts)?JSON.parse(JSON.stringify(p)):fromSchedule()}
/* the day with each activity's start (a) and end (b) in minutes since midnight */
function laid(p){p=p||plan();const S=toMin(p.start)??480,E=Math.max(S+1,toMin(p.end)??S+390);let t=S;
 const L=p.acts.filter(x=>+x.min>0).map((x,i)=>{const o={...x,i,a:t,b:t+ +x.min};t=o.b;return o});
 return{S,E,L,used:t-S,left:E-t}}
function where(d,n){n=n??nowMin();const now=d.L.find(x=>n>=x.a&&n<x.b)||null;const next=d.L.find(x=>x.a>n)||null;return{n,now,next,before:n<d.S,after:n>=Math.min(d.E,d.L.length?d.L[d.L.length-1].b:d.E)}}

/* ---------- day wheel: the whole day as a circle ---------- */
function wheelDay(d){const W=where(d),span=d.E-d.S,R=94,ang=m=>((m-d.S)/span)*Math.PI*2-Math.PI/2;
 const pt=(m,r)=>[100+r*Math.cos(ang(m)),100+r*Math.sin(ang(m))];
 const slice=(a,b,r)=>{if(b-a>=span-0.01)return `<circle cx="100" cy="100" r="${r}"`;const[x1,y1]=pt(a,r),[x2,y2]=pt(b,r);return `<path d="M100 100 L${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${(b-a)/span>.5?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z"`};
 let svg=d.L.map((x,k)=>`${slice(x.a,x.b,R)} fill="${PAL[k%PAL.length]}" class="${W.now===x?"on":W.n>=x.b?"past":""}" stroke="#fff" stroke-width="1.5"/>`).join("");
 if(d.left>0)svg+=`${slice(d.E-d.left,d.E,R)} fill="#e8e8ee" stroke="#fff" stroke-width="1.5"/>`;
 for(let h=Math.ceil(d.S/60)*60;h<d.E;h+=60){const[x1,y1]=pt(h,R),[x2,y2]=pt(h,R+5);svg+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#555" stroke-width="1.4"/>`}
 if(W.n>=d.S&&W.n<=d.E){const[x,y]=pt(W.n,R+4);svg+=`<line x1="100" y1="100" x2="${x}" y2="${y}" stroke="#222" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4" fill="#222"/>`}
 const pics=d.L.map(x=>{const m=(x.a+x.b)/2,frac=(x.b-x.a)/span,r=frac<.05?R*.82:R*.68;const[px,py]=pt(m,r);const sz=Math.max(7,Math.min(17,frac*120));return `<span class="dw-p ${W.now===x?"on":W.n>=x.b?"past":""}" style="left:${((px+6)/212*100).toFixed(2)}%;top:${((py+6)/212*100).toFixed(2)}%;--s:${sz.toFixed(1)}">${pic(x.pic,"tdpic")}</span>`}).join("");
 const mid=W.now?`${pic(W.now.pic,"tdpic")}<b>${esc(W.now.what)}</b><small>until ${nice(W.now.b)}</small>`:W.before?`<b>Good morning!</b><small>School starts at ${nice(d.S)}</small>`:W.after?`<b>All done!</b><small>See you tomorrow</small>`:`<b>Free time</b>`;
 return `<div class="dw-wrap"><div class="dw"><svg viewBox="-6 -6 212 212" aria-hidden="true"><circle cx="100" cy="100" r="${R+2}" fill="#fff"/>${svg}<circle cx="100" cy="100" r="${R*.38}" fill="#fff" stroke="#ddd"/></svg><div class="dw-pics">${pics}</div><div class="dw-mid">${mid}</div></div>
 <div class="dw-key"><span>${nice(d.S)}</span>${W.next&&!W.after?`<span>Next: ${pic(W.next.pic,"tdpic")} ${esc(W.next.what)} at ${nice(W.next.a)}</span>`:""}<span>${nice(d.E)}</span></div></div>`}

/* ---------- time-left wheel: how much time is left in this activity ---------- */
function wheelLeft(d){const W=where(d);
 if(!W.now){const nx=W.next;return `<div class="dw-wrap"><div class="dl-empty">${nx?`${pic(nx.pic,"tdpic")}<b>${W.before?"School starts":"Next"}: ${esc(nx.what)}</b><small>at ${nice(nx.a)} · in ${dur(nx.a-W.n)}</small>`:`<span class="big">🎉</span><b>All done for today!</b>`}</div></div>`}
 const x=W.now,tot=x.b-x.a,left=Math.max(0,x.b-W.n),f=left/tot,R=92;const a=f*Math.PI*2;
 const ex=100+R*Math.sin(a),ey=100-R*Math.cos(a);
 const wedge=f>=.999?`<circle cx="100" cy="100" r="${R}" fill="var(--dl,#e2453c)"/>`:f<=0?"":`<path d="M100 100 L100 ${100-R} A${R} ${R} 0 ${f>.5?1:0} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z" fill="var(--dl,#e2453c)"/>`;
 let ticks="";for(let k=0;k<12;k++){const t=k/12*Math.PI*2;ticks+=`<line x1="${100+R*Math.sin(t)}" y1="${100-R*Math.cos(t)}" x2="${100+(R-7)*Math.sin(t)}" y2="${100-(R-7)*Math.cos(t)}" stroke="#444" stroke-width="${k%3?1:2.2}"/>`}
 const mins=Math.ceil(left);
 return `<div class="dw-wrap"><div class="dl-now">${pic(x.pic,"tdpic")}<b>${esc(x.what)}</b></div><div class="dw dl"><svg viewBox="-4 -4 208 208" aria-hidden="true"><circle cx="100" cy="100" r="${R+3}" fill="#fff" stroke="#333" stroke-width="2"/>${wedge}${ticks}<circle cx="100" cy="100" r="7" fill="#333"/></svg></div>
 <div class="dl-left"><b>${mins<=1?"Less than 1 minute":dur(mins)}</b> left · ends at ${nice(x.b)}</div>${W.next?`<div class="dw-key"><span>Next: ${pic(W.next.pic,"tdpic")} ${esc(W.next.what)}</span></div>`:""}</div>`}

/* ---------- visual timeline: the day as a strip, sized by time ---------- */
function timeline(d){const W=where(d),span=d.E-d.S;
 const blocks=d.L.map((x,k)=>`<div class="tl-b ${W.now===x?"on":W.n>=x.b?"past":""}" style="flex:${x.b-x.a} 0 0;--c:${PAL[k%PAL.length]}"><span class="tl-t">${nice(x.a)}</span>${pic(x.pic,"tdpic")}<span class="tl-w">${esc(x.what)}</span><span class="tl-d">${dur(x.b-x.a)}</span></div>`).join("")+(d.left>0?`<div class="tl-b free" style="flex:${d.left} 0 0"><span class="tl-t">${nice(d.E-d.left)}</span><span class="tl-w">Open time</span><span class="tl-d">${dur(d.left)}</span></div>`:"");
 const pos=W.n>=d.S&&W.n<=d.E?((W.n-d.S)/span*100):null;
 return `<div class="tl-wrap"><div class="tl">${blocks}${pos!=null?`<i class="tl-now" style="left:${pos}%"><em>Now</em></i>`:""}</div><div class="dw-key"><span>${nice(d.S)}</span><span>${W.now?`Now: ${esc(W.now.what)} · ${dur(Math.ceil(W.now.b-W.n))} left`:W.before?"School starts at "+nice(d.S):"All done for today"}</span><span>${nice(d.E)}</span></div></div>`}

const VIEWS={day:["🎡","Day wheel"],left:["⏳","Time left"],timeline:["📏","Timeline"]};
function render(el,o){const d=laid();const v=VIEWS[o.view]?o.view:"day";
 const body=!d.L.length?`<div class="dl-empty"><b>No activities yet.</b><small>${o.edit!==false?"Tap ✏️ Edit day to add your school day.":"Your teacher hasn't set up the day yet."}</small></div>`:v==="left"?wheelLeft(d):v==="timeline"?timeline(d):wheelDay(d);
 el.innerHTML=`<div class="tdday v-${v}">${o.bar!==false?`<div class="dd-bar ${o.barClass||""}">${(o.views||Object.keys(VIEWS)).map(k=>`<button type="button" data-ddv="${k}" aria-pressed="${k===v}">${VIEWS[k][0]} ${VIEWS[k][1]}</button>`).join("")}${o.edit!==false?`<button type="button" data-dded class="dd-ed">✏️ Edit day</button>`:""}</div>`:""}${body}</div>`;
 el.querySelectorAll("[data-ddv]").forEach(b=>b.onclick=()=>{o.view=b.dataset.ddv;if(o.onView)o.onView(o.view);render(el,o)});
 const ed=el.querySelector("[data-dded]");if(ed)ed.onclick=()=>edit(()=>{render(el,o);if(o.onSave)o.onSave()});
}
function mount(el,o){o=o||{};render(el,o);clearInterval(el._ddT);el._ddT=setInterval(()=>{if(!el.isConnected){clearInterval(el._ddT);return}if(!document.querySelector(".dd-modal"))render(el,o)},15000);return{redraw:()=>render(el,o)}}

/* ---------- edit the day: start, end, and activities with minutes ---------- */
function edit(onSave){
 let p=plan();const box=document.createElement("div");box.className="dd-modal";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Edit the school day");document.body.appendChild(box);
 const close=()=>box.remove();
 const draw=()=>{const d=laid(p),total=d.E-d.S;
  box.innerHTML=`<div class="dd-box"><h2>✏️ The school day</h2>
  <div class="dd-row"><label>School starts<input type="time" id="ddS" value="${esc(p.start)}"></label><label>School ends<input type="time" id="ddE" value="${esc(p.end)}"></label><span class="dd-tot">${dur(total)} in the day</span></div>
  <h3>Activities, in order</h3><p class="dd-hint">Add each activity and how many minutes it takes. Times fill in by themselves.</p>
  <div class="dd-list">${p.acts.map((x,i)=>{const L=d.L.find(y=>y.i===i);return `<div class="dd-act" data-i="${i}"><button type="button" class="dd-pic" data-ac="pic" title="Change picture">${pic(x.pic,"tdpic")}</button><input type="text" data-f="what" value="${esc(x.what)}" placeholder="Activity" aria-label="Activity"><label class="dd-min"><input type="number" min="1" max="600" data-f="min" value="${esc(x.min)}" aria-label="Minutes"> min</label><span class="dd-at">${L?nice(L.a)+"–"+nice(L.b):""}</span><button type="button" data-ac="up" title="Move up">↑</button><button type="button" data-ac="dn" title="Move down">↓</button><button type="button" data-ac="del" title="Remove">✕</button></div>`}).join("")||'<p class="dd-hint">No activities yet.</p>'}</div>
  <div class="dd-row"><button type="button" id="ddAdd">＋ Add activity</button><button type="button" id="ddSch">↺ Start from my Today schedule</button></div>
  <p class="dd-sum ${d.left<0?"over":""}">Planned: <b>${dur(d.used)}</b> · ${d.left>=0?`<b>${dur(d.left)}</b> left in the day`:`<b>${dur(-d.left)}</b> over the end of the day`}</p>
  <div class="dd-bar2"><div>${d.L.map((x,k)=>`<i style="flex:${x.b-x.a};background:${PAL[k%PAL.length]}" title="${esc(x.what)}"></i>`).join("")}${d.left>0?`<i style="flex:${d.left};background:#e8e8ee"></i>`:""}</div></div>
  <label class="dd-chk"><input type="checkbox" id="ddToSch" ${p.toSchedule?"checked":""}> Also make this my Today schedule (the schedule card, Now and next and Screens)</label>
  <div class="dd-row"><button type="button" class="dd-pri" id="ddSave">💾 Save</button><button type="button" id="ddX">Cancel</button></div></div>`;
  box.querySelector("#ddS").onchange=e=>{p.start=e.target.value||p.start;draw()};
  box.querySelector("#ddE").onchange=e=>{p.end=e.target.value||p.end;draw()};
  box.querySelector(".dd-list").oninput=e=>{const r=e.target.closest("[data-i]");if(!r)return;const x=p.acts[+r.dataset.i];if(e.target.dataset.f==="what")x.what=e.target.value;else{x.min=Math.max(0,+e.target.value||0)}};
  box.querySelector(".dd-list").onchange=e=>{if(e.target.dataset.f==="min"){const k=document.activeElement&&document.activeElement.dataset.f;draw()}};
  box.querySelector(".dd-list").onclick=e=>{const b=e.target.closest("[data-ac]");if(!b)return;const i=+b.closest("[data-i]").dataset.i,A=p.acts,a=b.dataset.ac;
   if(a==="pic"){const cur=A[i].pic;const done=v=>{A[i].pic=v;draw()};if(window.TDPics&&TDPics.open)TDPics.open({query:A[i].what,title:"Picture for "+(A[i].what||"this activity"),onPick:done});else{const v=prompt("Type or paste an emoji or a picture link:",cur||"");if(v!==null)done(v.trim())}return}
   if(a==="del")A.splice(i,1);if(a==="up"&&i>0)[A[i-1],A[i]]=[A[i],A[i-1]];if(a==="dn"&&i<A.length-1)[A[i+1],A[i]]=[A[i],A[i+1]];draw()};
  box.querySelector("#ddAdd").onclick=()=>{p.acts.push({what:"",pic:"",min:30});draw();const L=box.querySelectorAll('[data-f="what"]');L[L.length-1].focus()};
  box.querySelector("#ddSch").onclick=()=>{const s=fromSchedule();p.start=s.start;p.end=s.end;p.acts=s.acts;draw()};
  box.querySelector("#ddToSch").onchange=e=>{p.toSchedule=e.target.checked};
  box.querySelector("#ddX").onclick=close;
  box.querySelector("#ddSave").onclick=()=>{p.acts=p.acts.filter(x=>(x.what||"").trim()||x.pic).map(x=>({what:(x.what||"").trim(),pic:x.pic||"",min:Math.max(1,Math.round(+x.min||1))}));
   const c=get("cfg",{});c.dayPlan=p;if(p.toSchedule){const d2=laid(p);c.schedule=d2.L.map(x=>({start:toHM(x.a),end:toHM(x.b),what:x.what,pic:x.pic}))}
   if(!set("cfg",c)){alert("This device is out of space. Use smaller pictures.");return}close();if(onSave)onSave(p)};
 };
 box.onclick=e=>{if(e.target===box)close()};box.onkeydown=e=>{if(e.key==="Escape")close()};
 draw();
}

const css=document.createElement("style");css.textContent=`
.tdday{display:flex;flex-direction:column;gap:.6em;height:100%;min-height:0;color:inherit}
.dd-bar{display:flex;flex-wrap:wrap;gap:.35em;align-items:center}.dd-bar button{font:inherit;font-size:.85em;font-weight:700;border:2px solid currentColor;background:transparent;color:inherit;border-radius:10px;padding:.25em .6em;cursor:pointer;opacity:.75}.dd-bar button[aria-pressed=true]{opacity:1;background:rgba(255,255,255,.85);color:#1d1626;border-color:#1d1626}.dd-bar .dd-ed{margin-left:auto}
.dw-wrap{display:flex;flex-direction:column;align-items:center;gap:.5em;flex:1;min-height:0;justify-content:center}
.dw{position:relative;width:min(100%,62vh,520px);aspect-ratio:1}.dw svg{width:100%;height:100%;display:block;overflow:visible}
.dw path.past,.dw circle.past{opacity:.35}.dw path.on{filter:drop-shadow(0 0 4px rgba(0,0,0,.45))}
.dw-pics{position:absolute;inset:0;pointer-events:none}
.dw-p{position:absolute;transform:translate(-50%,-50%);line-height:1}.dw{container-type:inline-size}
.dw-p{font-size:calc(var(--s) * .55cqw)}.dw-p .tdpic,.dw-p img{width:1.3em;height:1.3em;object-fit:contain;display:block;font-size:inherit}.dw-p.past{opacity:.45}.dw-p.on{transform:translate(-50%,-50%) scale(1.25)}
.dw-mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:34%;display:flex;flex-direction:column;align-items:center;text-align:center;color:#1d1626;line-height:1.1}
.dw-mid .tdpic,.dw-mid img,.dw-mid>span:first-child{font-size:9cqw;width:1.2em;height:1.2em;object-fit:contain}.dw-mid b{font-size:4.2cqw}.dw-mid small{font-size:3.2cqw;opacity:.75}
.dw-key{display:flex;gap:1em;flex-wrap:wrap;justify-content:center;align-items:center;font-weight:700;font-size:.95em}.dw-key .tdpic,.dw-key img{width:1.4em;height:1.4em;object-fit:contain;vertical-align:middle}
.dl svg{filter:drop-shadow(0 3px 8px rgba(0,0,0,.25))}
.dl-now{display:flex;align-items:center;gap:.4em;font-size:1.4em}.dl-now .tdpic,.dl-now img{width:1.6em;height:1.6em;object-fit:contain}
.dl-left{font-size:1.3em;text-align:center}
.dl-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em;text-align:center;flex:1;font-size:1.2em}.dl-empty .tdpic,.dl-empty img{font-size:3em;width:1.2em;height:1.2em;object-fit:contain}.dl-empty .big{font-size:3em}
.tl-wrap{display:flex;flex-direction:column;gap:.5em;justify-content:center;flex:1;min-height:0;overflow-x:auto;padding:1.6em 4px .4em}
.tl{position:relative;display:flex;min-width:min(100%,640px);border-radius:14px;overflow:visible;background:#fff;color:#1d1626;border:3px solid #1d1626}
.tl-b{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:.15em;padding:.35em .15em .5em;border-right:2px solid #fff;background:color-mix(in srgb,var(--c) 30%,#fff);border-top:.5em solid var(--c);text-align:center;min-width:2.6em;overflow:hidden}
.tl-b:first-child{border-radius:10px 0 0 10px}.tl-b:last-child{border-right:none;border-radius:0 10px 10px 0}
.tl-b.past{opacity:.45}.tl-b.on{outline:4px solid #1d1626;outline-offset:-4px;z-index:1}.tl-b.free{background:#f1f1f5;border-top-color:#c9c9d3}
.tl-b .tdpic,.tl-b img,.tl-b>span:nth-child(2){font-size:1.9em;width:1.2em;height:1.2em;object-fit:contain}
.tl-t{font-size:.7em;font-weight:800;opacity:.8}.tl-w{font-size:.8em;font-weight:800;line-height:1.1;word-break:break-word}.tl-d{font-size:.65em;opacity:.75}
.tl-now{position:absolute;top:-.8em;bottom:-.8em;width:4px;margin-left:-2px;background:#e2453c;border-radius:2px;z-index:3;font-style:normal}.tl-now em{position:absolute;top:-1.4em;left:50%;transform:translateX(-50%);background:#e2453c;color:#fff;font-size:.7em;font-weight:900;font-style:normal;padding:.05em .4em;border-radius:6px}
.dd-modal{position:fixed;inset:0;background:rgba(20,12,30,.55);display:grid;place-items:center;padding:12px;z-index:10050;color:#1d1626;font-family:Nunito,system-ui,sans-serif}
.dd-box{background:#fff;border:4px solid #1d1626;border-radius:18px;padding:18px;width:min(720px,100%);max-height:92vh;overflow:auto}.dd-box h2{margin:0 0 8px;font-size:22px}.dd-box h3{margin:12px 0 2px;font-size:17px}
.dd-box button{font:inherit;font-weight:800;border:2px solid #1d1626;background:#fff;border-radius:10px;padding:5px 10px;cursor:pointer;min-height:38px}.dd-box .dd-pri{background:#5b3c88;color:#fff}
.dd-box input{font:inherit;border:2px solid #1d1626;border-radius:8px;padding:5px 8px;min-height:38px;color:#1d1626;background:#fff}
.dd-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.dd-row label{display:flex;flex-direction:column;font-weight:800;font-size:14px}.dd-tot{font-weight:800;margin-left:auto}
.dd-hint{margin:0;font-size:13px;color:#5d5269}
.dd-act{display:flex;gap:6px;align-items:center;margin:6px 0;flex-wrap:wrap}.dd-act>input{flex:1;min-width:140px}.dd-min{display:flex!important;flex-direction:row!important;align-items:center;gap:4px;font-weight:700}.dd-min input{width:76px!important;flex:none}
.dd-at{font-size:12px;color:#5d5269;min-width:120px}
.dd-pic{width:46px;height:42px;display:grid;place-items:center;font-size:24px!important;padding:0!important}.dd-pic .tdpic,.dd-pic img{width:32px;height:32px;object-fit:contain}
.dd-sum{font-size:15px;margin:10px 0 4px}.dd-sum.over{color:#c0392b}
.dd-bar2>div{display:flex;height:16px;border-radius:8px;overflow:hidden;border:2px solid #1d1626}
.dd-chk{display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:700;font-size:14px}
`;document.head.appendChild(css);

window.TDDay={mount,edit,plan,laid,VIEWS};
})();
