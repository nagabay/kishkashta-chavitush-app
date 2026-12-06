import {IMG,CH,HOME_TALK,NIKUD,RHYME,POOL,MAZE,GAMES,TRACK_HELLO} from './content.js';

let S={stars:{},demo:false};
try{const v=JSON.parse(localStorage.getItem("kc-demo2")||"null");if(v)S=v}catch(e){}
const save=()=>{try{localStorage.setItem("kc-demo2",JSON.stringify(S))}catch(e){}};
const $=id=>document.getElementById(id);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const plain=t=>t.replace(/[֑-ׇ]/g,"");
const st=(g,l)=>S.stars[g+l]||0;
const tCount=ch=>GAMES[ch].reduce((n,g)=>n+[0,1,2].filter(l=>st(g.id,l)).length,0);
const tStars=ch=>GAMES[ch].reduce((n,g)=>n+[0,1,2].reduce((m,l)=>m+st(g.id,l),0),0);
const bossOpen=()=>S.demo||(tCount("k")>=3&&tCount("c")>=3);

// ---- scenery
const SC={
 garden:`<svg viewBox="0 0 500 420" preserveAspectRatio="xMidYMax slice"><circle cx="420" cy="80" r="46" fill="#ffd94d"/><path d="M0 220 Q120 170 260 215 T500 200 V420 H0Z" fill="#9be38f"/><path d="M0 260 Q150 225 300 255 T500 250 V420 H0Z" fill="#5fc16f"/>${[40,130,300,400,470].map((x,i)=>`<g transform="translate(${x} ${262+i%2*14})"><path d="M0 0 v-26" stroke="#2f7d3a" stroke-width="4"/><circle cy="-32" r="10" fill="${["#ff6b6b","#ffd23f","#ff8fd8","#ffffff","#ff9f1c"][i]}"/><circle cy="-32" r="4" fill="#ffd23f"/></g>`).join("")}<path d="M0 330 H500 V420 H0Z" fill="#e7c48a"/><path d="M0 330 H500" stroke="#c9a46b" stroke-width="6"/></svg>`,
 kitchen:`<svg viewBox="0 0 500 420" preserveAspectRatio="xMidYMax slice"><rect width="500" height="420" fill="#ffe3a3"/>${Array.from({length:10},(_,i)=>`<rect x="${i*50}" y="0" width="25" height="260" fill="#ffd27a"/>`).join("")}<rect x="40" y="60" width="150" height="110" rx="14" fill="#8fd3ff" stroke="#fff" stroke-width="10"/><path d="M115 60 V170 M40 115 H190" stroke="#fff" stroke-width="8"/><rect x="300" y="70" width="170" height="20" rx="6" fill="#c97b3d"/>${[320,370,420].map(x=>`<circle cx="${x}" cy="56" r="16" fill="${x===370?"#ef4b3c":"#3a86ff"}"/>`).join("")}<rect x="0" y="260" width="500" height="160" fill="#f4f1ea"/>${Array.from({length:12},(_,i)=>`<rect x="${i*42}" y="${260+(i%2)*40}" width="42" height="40" fill="#e3ded2"/><rect x="${i*42}" y="${340+(i%2)*40}" width="42" height="40" fill="#e3ded2"/>`).join("")}</svg>`,
 stage:`<svg viewBox="0 0 500 420" preserveAspectRatio="xMidYMax slice"><rect width="500" height="420" fill="#2b2250"/>${Array.from({length:30},(_,i)=>`<circle cx="${(i*97)%500}" cy="${(i*53)%220}" r="${i%3?1.6:2.6}" fill="#fff" opacity=".8"/>`).join("")}<path d="M0 0 H80 Q70 180 0 260Z M500 0 H420 Q430 180 500 260Z" fill="#e5383b"/><path d="M0 0 H500 V40 Q250 70 0 40Z" fill="#c1121f"/><ellipse cx="250" cy="330" rx="300" ry="70" fill="#ffd36b"/><ellipse cx="250" cy="320" rx="210" ry="40" fill="#fff3c4" opacity=".6"/></svg>`
};
document.querySelector("#v-home .rays").innerHTML=Array.from({length:12},(_,i)=>`<path d="M0 0 L-16 -230 L16 -230Z" fill="#fff" opacity=".22" transform="rotate(${i*30})"/>`).join("");
// ---- figures
function figHTML(ch){return `<div class="body" role="button" aria-label="${CH[ch].name}"><img alt="${CH[ch].name}" src="${IMG[ch]}"><div class="ph" style="--pc:${CH[ch].col}"><b>${CH[ch].name}</b><small>צילום הפיגורה יופיע כאן</small></div></div><div class="base"></div>`}
function mountFigs(root){root.querySelectorAll("[data-fig]").forEach(f=>{const ch=f.dataset.fig;f.innerHTML=figHTML(ch);const im=f.querySelector("img");im.onerror=()=>f.classList.add("noimg");if(im.complete&&!im.naturalWidth)f.classList.add("noimg");f.querySelector(".body").onclick=e=>{e.stopPropagation();figTap(f,ch)}})}
function anim(f,cls){if(!f)return;f.classList.remove("hop","nope");void f.offsetWidth;f.classList.add(cls)}
let typeT=null;
function talk(el,ch,text,opts={}){
 if(!el)return;clearInterval(el._t);
 el.innerHTML=`<span class="who" style="--wc:${CH[ch].dk}">${CH[ch].name}</span><span class="tx"></span>`;
 el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop");
 const tx=el.querySelector(".tx");let i=0;
 if(matchMedia("(prefers-reduced-motion:reduce)").matches){tx.textContent=text;return}
 el._t=setInterval(()=>{tx.textContent=text.slice(0,++i);if(i>=text.length)clearInterval(el._t)},22);
 el._full=text;
}
function figTap(f,ch){
 anim(f,"hop");beep(true,.5);
 const b=f.closest(".col")?.querySelector(".bub")||f.closest(".host,.coach")?.querySelector(".bub")||document.querySelector("#endBox .bub");
 talk(b,ch,pick(CH[ch].tap));
}
// ---- audio
function speak(t){try{const s=window.speechSynthesis;if(!s)return;s.cancel();const u=new SpeechSynthesisUtterance(plain(t));u.lang="he-IL";u.rate=.95;s.speak(u)}catch(e){}}
let actx=null;
function beep(ok,vol=1){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const t=actx.currentTime,g=actx.createGain();g.connect(actx.destination);g.gain.setValueAtTime(.1*vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.45);(ok?[523,659,784]:[220,165]).forEach((f,i)=>{const o=actx.createOscillator();o.type=ok?"triangle":"sawtooth";o.frequency.value=f;o.connect(g);o.start(t+i*.08);o.stop(t+i*.08+.18)})}catch(e){}}
// ---- confetti
const cv=$("confetti"),cx=cv.getContext("2d");let parts=[],raf=null;
function confetti(n=90){if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;cv.width=innerWidth;cv.height=innerHeight;const cols=["#ef4b3c","#ffb703","#2f9b55","#3a86ff","#ff8fd8"];for(let i=0;i<n;i++)parts.push({x:innerWidth/2,y:innerHeight*.35,vx:(Math.random()-.5)*12,vy:Math.random()*-11-3,r:Math.random()*6+4,c:pick(cols),a:Math.random()*6,life:90});if(!raf)loop()}
function loop(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.life-->0);for(const p of parts){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.a+=.2;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);cx.restore()}raf=parts.length?requestAnimationFrame(loop):(cx.clearRect(0,0,cv.width,cv.height),null)}
// ---- navigation
function show(v){document.querySelectorAll(".view").forEach(x=>x.classList.toggle("on",x.id==="v-"+v));window.scrollTo(0,0);clearTimeout(homeT)}
let homeT=null,hi=0;
function homeLoop(){const [ch,t]=HOME_TALK[hi%HOME_TALK.length];talk($("hb-"+ch),ch,t);anim(document.querySelector(`#v-home [data-fig=${ch}]`),"hop");hi++;homeT=setTimeout(homeLoop,3200)}
function home(){
 show("home");
 const open=bossOpen();$("bossBtn").classList.toggle("lock",!open);
 $("bossTxt").textContent=open?"הפאזל פתוח – וקטע מהארכיון מחכה בסוף":`שחקו 3 שלבים עם כל דמות כדי לפתוח (${Math.min(3,tCount("k"))}/3 · ${Math.min(3,tCount("c"))}/3)`;
 hi=0;$("hb-k").innerHTML="";$("hb-c").innerHTML="";homeT=setTimeout(homeLoop,300);
}
let curCh="k";
function track(ch){
 curCh=ch;show("track");
 $("trackScene").innerHTML=ch==="k"?SC.garden:SC.kitchen;
 $("trackStars").textContent=`★ ${tStars(ch)} / 18`;
 $("trackHost").innerHTML=`<div class="fig" data-fig="${ch}" style="--w:124px"></div><div class="bub side-l" id="trackBub"></div>`;
 mountFigs($("trackHost"));talk($("trackBub"),ch,TRACK_HELLO[ch]);
 $("maps").innerHTML=GAMES[ch].map(g=>`<div class="map" style="margin-top:14px"><h3>${g.name}</h3><div class="sk">${g.desc} · <b>${g.skill}</b></div><div class="path">${[0,1,2].map(l=>{const s=st(g.id,l);return `<button class="node ${s?"done":""}" style="--nc:${CH[ch].col};--ncd:${CH[ch].dk}" data-g="${g.id}" data-l="${l}" aria-label="${g.name} שלב ${l+1}"><i>${l+1}</i><span>${"★".repeat(s)}${"☆".repeat(3-s)}</span></button>`}).join("")}</div></div>`).join("");
}
// ---- play
let P=null;
const coachFig=()=>document.querySelector("#coach .fig");
function say(t){P.line=t;talk($("cbub"),P.ch,t)}
function react(ok,custom){beep(ok);anim(coachFig(),ok?"hop":"nope");say(custom||pick(CH[P.ch][ok?"ok":"no"]));if(ok)confetti(24)}
function dots(){$("dots").innerHTML=P.res.map((r,i)=>`<i class="${r===1?"ok":r===0?"bad":i===P.i?"now":""}"></i>`).join("")}
function setupPlay(ch,title,scene){
 show("play");$("playTitle").textContent=title;$("playScene").innerHTML=scene;
 $("coach").innerHTML=`<div class="fig" data-fig="${ch}" style="--w:108px"></div><div class="bub side-l" id="cbub"></div>`;mountFigs($("coach"));
}
function start(g,l){
 const ch=GAMES.k.some(x=>x.id===g)?"k":"c";curCh=ch;const meta=GAMES[ch].find(x=>x.id===g);
 P={g,l,ch,i:0,miss:0,res:[],line:""};
 setupPlay(ch,`${meta.name} · ${l+1}`,ch==="k"?SC.garden:SC.kitchen);
 ({nik,rhy,mem,path})[g]();
}
function finish(){
 const s=P.miss===0?3:P.miss<=2?2:1;S.stars[P.g+P.l]=Math.max(st(P.g,P.l),s);save();
 const c=CH[P.ch],next=P.l<2?P.l+1:null,g=P.g,l=P.l,newBoss=bossOpen()&&!S.seenBoss;
 show("end");$("endScene").innerHTML=SC.stage;
 $("endBox").innerHTML=`<div class="stars">${[0,1,2].map(i=>`<em style="animation-delay:${.15+i*.18}s">${i<s?"★":"☆"}</em>`).join("")}</div><h2>${s===3?"מושלם!":s===2?"כל הכבוד!":"עברת את השלב!"}</h2><div class="bub down" style="--tail:46%"></div><div class="fig" data-fig="${P.ch}" style="--w:180px"></div>
 <div class="acts">${next!==null?`<button class="btn3d" id="nextLv">לשלב ${next+1}</button>`:""}${newBoss?`<button class="btn3d r" id="toBoss">נפתח: תמונה מהעבר!</button>`:""}<button class="btn3d w" id="again">שוב את השלב</button><button class="btn3d w" id="toTrack">חזרה למפה</button></div>`;
 mountFigs($("endBox"));
 talk($("endBox").querySelector(".bub"),P.ch,s===3?pick(c.ok):P.ch==="k"?"מה? רק כמה כוכבים? בפעם הבאה – בלי טעויות, כמוני.":"עשינו את זה! רוצה לנסות להשיג שלושה כוכבים?");
 setTimeout(()=>{anim($("endBox").querySelector(".fig"),"hop");confetti(s*50);beep(true)},300);
 $("nextLv")&&($("nextLv").onclick=()=>start(g,l+1));$("toBoss")&&($("toBoss").onclick=boss);
 $("again").onclick=()=>start(g,l);$("toTrack").onclick=()=>track(curCh);
}
function quiz(items,render){
 P.res=items.map(()=>-1);
 const step=()=>{
  if(P.i>=items.length)return setTimeout(finish,700);
  dots();const it=items[P.i];const {html,opts,correct,prompt,cls}=render(it);
  $("stage").innerHTML=html+`<div class="opts ${cls||"g2"}">${opts.map((o,k)=>`<button class="opt" data-k="${k}">${o}</button>`).join("")}</div>`;
  say(prompt);let tried=false;
  $("stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
   if(b.disabled)return;const ok=opts[+b.dataset.k]===correct;b.classList.add(ok?"ok":"bad");
   if(ok){react(true);if(P.res[P.i]===-1)P.res[P.i]=tried?0:1;$("stage").querySelectorAll(".opt").forEach(x=>x.disabled=true);P.i++;setTimeout(step,1300)}
   else{tried=true;P.miss++;P.res[P.i]=0;b.disabled=true;dots();react(false)}
  });
 };step();
}
function nik(){quiz(NIKUD[P.l],it=>({prompt:"מה רואים בתמונה? בחר את המילה עם הניקוד הנכון.",html:`<div class="big">${it[0]}</div>`,opts:shuf([it[1],...it[2]]),correct:it[1],cls:"g3"}))}
function rhy(){
 if(P.l<2)quiz(RHYME[P.l],it=>({prompt:`מה מתחרז עם "${plain(it[1])}"?`,html:`<div class="big">${it[0]}</div><div class="q">${it[1]} ...?</div>`,opts:shuf([it[2],...it[3]]),correct:it[2],cls:"g3"}));
 else quiz(RHYME[2],it=>({prompt:"שלוש מילים מתחרזות. אחת – אני הכנסתי סתם. איזו?",html:`<div class="q">איזו מילה לא מתחרזת?</div>`,opts:shuf([it[2],...it[3]]),correct:it[2]}));
}
function mem(){
 const len=[3,4,5][P.l],rounds=3;P.res=Array(rounds).fill(-1);
 const round=()=>{
  if(P.i>=rounds)return setTimeout(finish,700);
  dots();const seq=shuf(POOL).slice(0,len);
  say("תסתכל טוב! מה עובר לי מול העיניים?");
  $("stage").innerHTML=`<div class="timer"><i id="tm" style="width:100%"></i></div><div class="seq" id="sq"></div>`;
  let k=0;
  const tick=setInterval(()=>{if(k<len){$("sq").innerHTML=`<span class="hero">${seq[k]}</span>`;$("tm").style.width=(100-100*(k+1)/len)+"%";k++}else{clearInterval(tick);ask()}},1000);
  const ask=()=>{
   say("עכשיו לפי הסדר: מה ראינו ראשון?");
   const opts=shuf(seq.concat(shuf(POOL.filter(x=>!seq.includes(x))).slice(0,8-len)));let pos=0,err=false;
   $("stage").innerHTML=`<div class="seq" id="sq">${seq.map(()=>`<span>?</span>`).join("")}</div><div class="opts g4">${opts.map(o=>`<button class="opt">${o}</button>`).join("")}</div>`;
   $("stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
    if(b.disabled)return;
    if(b.textContent===seq[pos]){b.classList.add("ok");b.disabled=true;$("sq").children[pos].textContent=seq[pos];pos++;beep(true,.6);
     if(pos===len){P.res[P.i]=err?0:1;react(true);P.i++;setTimeout(round,1400)}else say(["נכון! ומה אחרי זה?","כן! והבא?","יופי! עוד אחד!"][Math.min(pos-1,2)])}
    else{b.classList.add("bad");setTimeout(()=>b.classList.remove("bad"),350);err=true;P.miss++;react(false)}
   });
  };
 };round();
}
function path(){
 const m=MAZE[P.l];P.res=[-1];dots();let prog=[],busy=false;
 const D={"↑":[-1,0],"↓":[1,0],"←":[0,-1],"→":[0,1]};
 const rock=(r,c)=>m.r.some(x=>x[0]===r&&x[1]===c);
 const draw=pos=>{let h="";for(let r=0;r<5;r++)for(let c=0;c<5;c++){const me=pos[0]===r&&pos[1]===c,go=m.g[0]===r&&m.g[1]===c;h+=`<div class="${rock(r,c)?"rock":""}">${me?`<img class="tok" src="${IMG.c}" alt="חביתוש">`:go?"🥚":rock(r,c)?"🪨":""}</div>`}$("grid").innerHTML=h};
 $("stage").innerHTML=`<div class="grid" id="grid"></div><div class="prg" id="prg"></div><div class="pad">${Object.keys(D).map(k=>`<button data-d="${k}" aria-label="חץ">${k}</button>`).join("")}</div><div class="row"><button class="btn3d w" id="undo">מחיקה</button><button class="btn3d" id="run">צא לדרך!</button></div>`;
 say("זה אני, למטה! סדר לי חיצים עד הביצה, ואז לחץ \"צא לדרך\".");draw(m.s);
 const pr=(hl=-1)=>$("prg").innerHTML=prog.map((x,i)=>`<span class="${i===hl?"run":""}">${x}</span>`).join("");
 $("stage").querySelectorAll(".pad button").forEach(b=>b.onclick=()=>{if(!busy&&prog.length<14){prog.push(b.dataset.d);pr();beep(true,.3)}});
 $("undo").onclick=()=>{if(!busy){prog.pop();pr()}};
 $("run").onclick=()=>{
  if(busy||!prog.length)return;busy=true;let pos=m.s.slice(),i=0;say("יוצאים לדרך!");
  const t=setInterval(()=>{
   if(i>=prog.length){clearInterval(t);end(pos[0]===m.g[0]&&pos[1]===m.g[1]);return}
   pr(i);const d=D[prog[i]],n=[pos[0]+d[0],pos[1]+d[1]];
   if(n[0]<0||n[0]>4||n[1]<0||n[1]>4||rock(n[0],n[1])){clearInterval(t);end(false,true);return}
   pos=n;draw(pos);i++;
  },450);
 };
 const end=(win,bump)=>{
  busy=false;pr();
  if(win){P.res=[P.miss?0:1];dots();if(prog.length>m.best)P.miss=Math.max(P.miss,1);react(true,prog.length>m.best?"הגעתי לביצה! אבל יש דרך קצרה יותר...":"הגעתי לביצה! איזה כיף!");setTimeout(finish,1500)}
  else{P.miss++;react(false,bump?"בום! נתקלתי במשהו. טוב שהמפתח שלי עוד במקום. בוא נתקן את החיצים.":"עוד לא הגעתי לביצה. נוסיף חיצים?");setTimeout(()=>draw(m.s),800)}
 };
}
// ---- boss
function frame(){
 const c=document.createElement("canvas");c.width=600;c.height=450;const x=c.getContext("2d");
 ["#f4f4f4","#f2d000","#00c3d6","#00b84a","#d63cc4","#e8312b","#2340c8"].forEach((col,i)=>{x.fillStyle=col;x.fillRect(i*600/7,0,600/7+1,300)});
 x.fillStyle="#1b1b1b";x.fillRect(0,300,600,150);for(let i=0;i<8;i++){x.fillStyle=i%2?"#fff":"#1b1b1b";x.fillRect(i*75,300,75,40)}
 x.beginPath();x.arc(300,190,120,0,7);x.fillStyle="rgba(255,255,255,.9)";x.fill();x.lineWidth=10;x.strokeStyle="#1b1b1b";x.stroke();
 x.fillStyle="#1b1b1b";x.textAlign="center";x.font="bold 46px 'Secular One',sans-serif";x.fillText("מהארכיון",300,180);x.font="30px Rubik,sans-serif";x.fillText("פריים לדוגמה",300,228);
 x.fillStyle="#ffb703";x.font="bold 36px 'Secular One',sans-serif";x.fillText("קשקשתא וחביתוש",300,405);
 return c.toDataURL("image/png");
}
function boss(){
 if(!bossOpen())return;S.seenBoss=true;save();
 P={g:"boss",l:0,ch:"k",i:0,miss:0,res:[-1]};setupPlay("k","תמונה מהעבר",SC.stage);dots();
 const img=frame();let order=shuf([0,1,2,3,4,5,6,7,8]);if(order.every((v,i)=>v===i))order=[1,0,2,3,4,5,6,7,8];let sel=null,moves=0;
 say("מצאתי תמונה ישנה מהתוכנית שלי! היא התפרקה. תחליף חלקים עד שהיא שלמה.");
 const draw=()=>{const ok=order.filter((v,k)=>v===k).length;
  $("stage").innerHTML=`<div class="puz" id="puz">${order.map((p,i)=>`<button data-i="${i}" class="${sel===i?"sel":""}" aria-label="חלק" style="background-image:url(${img});background-position:${(p%3)*50}% ${Math.floor(p/3)*50}%"></button>`).join("")}</div><p class="note" style="margin-top:10px">לוחצים על חלק ואז על חלק אחר · ${ok}/9 במקום · ${moves} מהלכים</p>`;
  $("puz").querySelectorAll("button").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(sel===null)sel=i;else{if(sel!==i){[order[sel],order[i]]=[order[i],order[sel]];moves++;beep(true,.4);if(order[i]===i||order[sel]===i)anim(coachFig(),"hop")}sel=null}draw();if(order.every((v,k)=>v===k))setTimeout(reward,500)})};
 draw();
}
function reward(){
 confetti(160);beep(true);anim(coachFig(),"hop");
 P.ch="c";$("coach").innerHTML=`<div class="fig" data-fig="c" style="--w:108px"></div><div class="bub side-l" id="cbub"></div>`;mountFigs($("coach"));
 say("וואו! התמונה מתעוררת לחיים! בוא נצפה ביחד!");
 $("stage").innerHTML=`<div class="reel" id="reel"><div><div style="font:30px 'Secular One'">▶ קטע מהארכיון</div><p style="margin:6px 0 0;color:#bbb;font-size:15px">כאן יתנגן קטע מקורי מארכיון כאן חינוכית</p></div><i class="bar" id="rbar"></i></div><div class="row" style="margin-top:14px"><button class="btn3d r" id="play">נגנו את הקטע</button></div><div class="row"><button class="btn3d w" id="toHome">הקטע נשמר באוסף · לבית</button></div>`;
 $("play").onclick=()=>{const r=$("reel");r.classList.add("playing");let w=0;const t=setInterval(()=>{w+=2;$("rbar").style.width=w+"%";if(w>=100){clearInterval(t);r.classList.remove("playing")}},120)};
 $("toHome").onclick=home;
}
// ---- wiring
document.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;
 if(t.dataset.go)track(t.dataset.go);else if(t.dataset.g)start(t.dataset.g,+t.dataset.l);else if(t.hasAttribute("data-home"))home()});
$("quit").onclick=()=>P&&P.g==="boss"?home():track(curCh);
$("say").onclick=()=>P&&speak(P.line||"");
$("bossBtn").onclick=boss;
const syncTog=()=>{$("demoTog").textContent=S.demo?"פעיל":"כבוי";$("demoTog").classList.toggle("on",S.demo)};
$("aboutBtn").onclick=()=>{syncTog();$("about").classList.add("on")};
$("closeAbout").onclick=()=>{$("about").classList.remove("on");home()};
$("demoTog").onclick=()=>{S.demo=!S.demo;save();syncTog()};
$("resetBtn").onclick=()=>{S={stars:{},demo:S.demo};save();$("resetBtn").textContent="אופס ✓"};
if(location.hash==="#demo")S.demo=true; // קישור למציגים: כל השלבים פתוחים
mountFigs($("v-home"));
const intro=$("intro");
const endIntro=()=>{if(intro.classList.contains("out"))return;intro.classList.add("out");setTimeout(()=>intro.remove(),600);home()};
intro.onclick=endIntro;
setTimeout(endIntro,matchMedia("(prefers-reduced-motion:reduce)").matches?1200:4200);
