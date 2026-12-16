const $=document.getElementById("v"),nav=document.getElementById("nav");
const load=()=>{try{return JSON.parse(localStorage.getItem("fol1"))||{}}catch(e){return{}}};
const st=Object.assign({bad:[],stats:{},exams:[]},load());
const save=()=>{try{localStorage.setItem("fol1",JSON.stringify(st))}catch(e){}};
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const add=(...x)=>$.append(...x);
const btn=(text,fn,cls)=>{const b=el("button",text,cls);b.onclick=fn;return b};
const sel=(opts,val,fn)=>{const s=el("select");opts.forEach(([v,t])=>s.add(new Option(t,v)));s.value=val;s.onchange=()=>fn(s.value);return s};
let tab="test",timer=null;
const tabs={test:["Temas",home],sim:["Simulacro",sim],bad:["Fallos",fails],prog:["Progreso",progress],res:["Resumen",summary]};
const rec=(k,right)=>{const o=st.stats[k]||(st.stats[k]={a:0,n:0});o.n++;if(right)o.a++};
function go(k){clearInterval(timer);tab=k;nav.replaceChildren(...Object.entries(tabs).map(([id,[n]])=>{const b=btn(n,()=>go(id));b.setAttribute("aria-current",id===k);return b}));$.replaceChildren();tabs[k][1]();scrollTo(0,0)}
const num=t=>t[1].replace(/^/,"")&&((t[2]==="g"?"G":"E")+t[0].slice(1)+". "+t[1]);
const cnt=id=>Q.filter(q=>q.t===id).length;
function home(){
 const tot=[Q.filter(q=>q.t[0]==="g").length,Q.filter(q=>q.t[0]==="e").length];
 add(el("p",`${Q.length} preguntas: ${tot[0]} de la parte general y ${tot[1]} de la específica. Los temas sin preguntas se van añadiendo.`,"mu"));
 add(btn("Test mezclado de todo (40)",()=>run(mix(Q).slice(0,40)),"pri"));
 [["g","Parte general (13 temas)"],["e","Parte específica (47 temas)"]].forEach(([a,name])=>{
  add(el("h2",name));
  T.filter(t=>t[2]===a).forEach(t=>{const n=cnt(t[0]);add(btn(`${num(t)} · ${n?n+" preguntas":"en preparación"}`,()=>n&&run(mix(Q.filter(q=>q.t===t[0]))) ))})})
}
function run(list,back="test"){
 let i=0,ok=0,ko=0,blank=0;
 const step=()=>{
  $.replaceChildren();scrollTo(0,0);
  if(i>=list.length){const net=ok-ko/4,n=list.length;
   add(el("h2","Resultado"),el("div",`Aciertos ${ok} · Fallos ${ko} · En blanco ${blank}`,"card"),el("p",`Nota con penalización de ¼: ${Math.max(0,net/n*50).toFixed(1)} sobre 50 (se aprueba con 25)`),btn("Repetir",()=>run(mix(list),back),"pri"),btn("Volver",()=>go(back)));return}
  const q=list[i];let done=false;
  add(el("p",`Pregunta ${i+1} de ${list.length}`,"mu"),el("div",q.q,"card"));
  const next=()=>{i++;step()};
  const skip=btn("Dejar en blanco",()=>{blank++;next()});
  const opts=mix(q.o).map(o=>{const b=btn(o,()=>{
   if(done)return;done=true;const right=o===q.o[0];
   if(right){ok++;st.bad=st.bad.filter(x=>x!==q.id)}else{ko++;if(!st.bad.includes(q.id))st.bad.push(q.id)}
   rec(q.t,right);save();b.classList.add(right?"ok":"no");opts.forEach(x=>{if(x.textContent===q.o[0])x.classList.add("ok")});
   skip.remove();add(el("p",(right?"Correcto. ":"Incorrecto. ")+"Ref.: "+q.r),btn("Siguiente",next,"pri"))});return b});
  add(...opts,skip,btn("Salir",()=>go(back)));
 };step();
}
// Simulacro con el formato del examen: 40 generales + 130 específicas, 220 min, −¼ por fallo, aprueba con 25/50
function sim(){
 const G=Q.filter(q=>q.t[0]==="g"),E=Q.filter(q=>q.t[0]==="e");
 add(el("p","Formato del examen real: 170 preguntas (40 generales y 130 específicas), 4 opciones, cada fallo resta ¼, 220 minutos, nota de 0 a 50 y se aprueba con 25. No se ve la solución hasta terminar.","mu"));
 add(el("p",`Ahora hay ${G.length} preguntas generales y ${E.length} específicas. Si no llegan, el simulacro se reduce en proporción 40/130 y el tiempo también.`,"mu"));
 const mk=(ng,ne)=>{const g=mix(G).slice(0,ng),e=mix(E).slice(0,ne);exam(mix(g.concat(e)),Math.round(220*(g.length+e.length)/170))};
 const sc=E.length<10?0:Math.min(1,G.length/40,E.length/130);
 if(sc>0)add(btn(sc>=1?"Simulacro completo (170 preguntas · 220 min)":`Simulacro con lo que hay (${Math.floor(40*sc)+Math.floor(130*sc)} preguntas)`,()=>mk(Math.floor(40*sc),Math.floor(130*sc)),"pri"));
 else add(btn(`Simulacro solo de parte general (${Math.min(40,G.length)} preguntas)`,()=>mk(Math.min(40,G.length),0),"pri"),el("p","El simulacro mixto se activa cuando haya preguntas de la parte específica.","mu"));
 if(sc>0)add(btn("Mini simulacro (34 preguntas · 44 min)",()=>mk(Math.min(8,G.length),Math.min(26,E.length)),"pri"));
 if(st.exams.length){add(el("h2","Tus simulacros"));st.exams.slice(-8).reverse().forEach(x=>add(el("div",`${x.d} · ${x.s.toFixed(1)}/50 · ${x.n} preguntas${x.s>=25?" · aprobado":""}`,"card")))}
}
function exam(list,mins){
 const N=list.length,ans=new Array(N).fill(null);let i=0,end=Date.now()+mins*60000,finished=false;
 const bar=el("div",null,"timer");
 const tick=()=>{const r=Math.max(0,end-Date.now()),m=Math.floor(r/60000),s=Math.floor(r%60000/1000);bar.textContent=`Tiempo restante: ${m}:${String(s).padStart(2,"0")} · Contestadas ${ans.filter(x=>x!=null).length} de ${N}`;if(!r&&!finished)finish()};
 const draw=()=>{$.replaceChildren(bar);scrollTo(0,0);
  const q=list[i];add(el("p",`Pregunta ${i+1} de ${N}`,"mu"),el("div",q.q,"card"));
  q.sh=q.sh||mix(q.o);
  q.sh.forEach(o=>{const b=btn(o,()=>{ans[i]=ans[i]===o?null:o;draw()});if(ans[i]===o)b.classList.add("sel");add(b)});
  const row=el("div",null,"seg");
  row.append(btn("← Anterior",()=>{if(i>0){i--;draw()}}),btn("Siguiente →",()=>{if(i<N-1){i++;draw()}}));add(row);
  add(el("p","Toca otra vez la opción marcada para dejarla en blanco.","mu"),btn("Entregar el examen",()=>{const b=ans.filter(x=>x==null).length;if(!b||confirm(`Tienes ${b} sin contestar. ¿Entregar?`))finish()},"pri"),btn("Salir sin entregar",()=>{if(confirm("Se pierde este intento. ¿Salir?"))go("sim")}))};
 const finish=()=>{finished=true;clearInterval(timer);let ok=0,ko=0,bl=0;const wrong=[];
  list.forEach((q,k)=>{if(ans[k]==null)bl++;else if(ans[k]===q.o[0]){ok++;st.bad=st.bad.filter(x=>x!==q.id);rec(q.t,true)}else{ko++;wrong.push(q);if(!st.bad.includes(q.id))st.bad.push(q.id);rec(q.t,false)}});
  const sc=Math.max(0,(ok-ko/4)/N*50);st.exams.push({d:new Date().toLocaleDateString("es-ES"),s:sc,n:N});save();
  $.replaceChildren();scrollTo(0,0);
  add(el("h2",sc>=25?"Aprobado":"No llegas a 25"),el("div",`Nota ${sc.toFixed(1)} sobre 50 · Aciertos ${ok} · Fallos ${ko} · En blanco ${bl}`,"card"),el("p",`Aprobar exige 25 puntos, es decir, al menos el 50 % neto tras descontar los fallos. Las preguntas falladas están en «Fallos».`,"mu"));
  const by={};list.forEach((q,k)=>{const o=by[q.t]||(by[q.t]={a:0,n:0});o.n++;if(ans[k]===q.o[0])o.a++});
  add(el("h2","Por tema"),...Object.entries(by).sort((a,b)=>a[1].a/a[1].n-b[1].a/b[1].n).map(([id,o])=>{const t=T.find(x=>x[0]===id);return el("p",`${t?num(t):id}: ${o.a} de ${o.n}`)}));
  if(wrong.length)add(el("h2","Repasa lo que has fallado"),btn("Ver mis fallos de este simulacro",()=>run(mix(wrong),"sim"),"pri"));
  add(btn("Volver",()=>go("sim")))};
 draw();tick();timer=setInterval(tick,1000);
}
function fails(){const l=Q.filter(q=>st.bad.includes(q.id));
 if(!l.length){add(el("p","No tienes fallos pendientes. Salen de esta lista cuando los aciertas."));return}
 add(el("h2",`Preguntas: ${l.length} pendientes`),btn("Repasar mis fallos",()=>run(mix(l),"bad"),"pri"))}
function progress(){
 const row=(name,o)=>{const p=o&&o.n?Math.round(o.a/o.n*100):null,c=el("div",null,"card");c.append(el("strong",name),el("p",p==null?"Sin hacer":`${p} % de aciertos · ${o.a} de ${o.n}`,"mu"));
  const bar=el("div",null,"bar"),f=el("i");f.style.width=(p||0)+"%";bar.append(f);c.append(bar);return c};
 const tot=Object.values(st.stats).reduce((t,o)=>({a:t.a+o.a,n:t.n+o.n}),{a:0,n:0});
 add(el("p","Se cuentan todas tus respuestas. Los peores temas, primero.","mu"),row("Total",tot));
 const rows=T.map(t=>[t,st.stats[t[0]]]),done=rows.filter(r=>r[1]&&r[1].n>=3).sort((a,b)=>a[1].a/a[1].n-b[1].a/b[1].n);
 if(done.length)add(btn("Practicar mis 3 temas más flojos",()=>run(mix(Q.filter(q=>done.slice(0,3).some(r=>r[0][0]===q.t))).slice(0,30),"prog"),"pri"));
 add(el("h2","Por tema"));done.forEach(([t,o])=>add(row(num(t),o)));
 const none=rows.filter(r=>(!r[1]||r[1].n<3)&&cnt(r[0][0]));if(none.length)add(el("h2","Aún sin datos (menos de 3 respuestas)"),el("p",none.map(r=>num(r[0])).join(" · "),"mu"));
 add(btn("Borrar mi progreso",()=>{if(confirm("¿Borrar el progreso? Los fallos pendientes se mantienen.")){st.stats={};st.exams=[];save();go("prog")}}))}
let resT="";
function md(t){const f=document.createDocumentFragment();let ul=null,tb=null;
 const inl=(p,x)=>{x.split(/(\*\*[^*]+\*\*)/).forEach(s=>{if(/^\*\*[^*]+\*\*$/.test(s))p.append(el("strong",s.slice(2,-2)));else if(s)p.append(s)})};
 t.split("\n").forEach(l=>{l=l.replace(/\s+$/,"");
  if(/^\|/.test(l)){if(/^\|[\s:|-]+\|$/.test(l))return;if(!tb){tb=el("table");const w=el("div",null,"tw");w.append(tb);f.append(w)}ul=null;
   const r=tb.insertRow();l.replace(/^\||\|$/g,"").split("|").forEach(c=>{const d=r.insertCell();inl(d,c.trim())});return}
  tb=null;
  if(/^- /.test(l)){if(!ul){ul=el("ul");f.append(ul)}const li=el("li");inl(li,l.slice(2));ul.append(li);return}
  ul=null;
  if(/^### /.test(l)){f.append(el("h3",l.slice(4)));return}
  if(/^## /.test(l)){f.append(el("h2",l.slice(3)));return}
  if(/^# /.test(l)){f.append(el("h1",l.slice(2)));return}
  if(!l.trim())return;const p=el("p");inl(p,l);f.append(p)});return f}
function summary(){
 const have=typeof RES==="object"?RES:{};
 add(sel([["","Elige un tema…"],...T.map(t=>[t[0],num(t)+(have[t[0]]?"":" (pendiente)")])],resT,v=>{resT=v;go("res")}));
 if(!resT){const n=T.filter(t=>have[t[0]]).length;add(el("p",`${n} de ${T.length} temas con resumen. Los pendientes se van añadiendo.`,"mu"));
  T.filter(t=>have[t[0]]).forEach(t=>add(btn(num(t),()=>{resT=t[0];go("res")})));return}
 if(!have[resT]){add(el("p","Este resumen aún no está escrito.","mu"));return}
 const box=el("div",null,"res");box.append(md(have[resT]));
 add(box);if(cnt(resT))add(btn("Hacer el test de este tema",()=>run(mix(Q.filter(q=>q.t===resT)),"res"),"pri"))}
go("test");
