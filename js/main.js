const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const tags=a=>a.length?`<p class="tags">${a.map(t=>`<span>${t}</span>`).join("")}</p>`:"";
const result=r=>r?`<p class="result">Reported: ${r}</p>`:"";

$("#grid").innerHTML=PROJECTS.map(([i,t,c,k,d,r,s,url])=>`<article class="card" data-c="${c}"><span class="ico" aria-hidden="true">${i}</span><small>${k}</small><h3>${t}</h3><p>${d}</p>${result(r)}${tags(s)}${url?`<a href="${url}" target="_blank" rel="noopener">View on Google Play</a>`:""}</article>`).join("");
const FILTERS={all:"All",ai:"AI/ML",res:"Research",fs:"Full stack",da:"Data analytics",app:"Applications"};
$("#filters").innerHTML=Object.entries(FILTERS).map(([k,v])=>`<button data-f="${k}" aria-pressed="${k==="all"}" class="${k==="all"?"on":""}">${v}</button>`).join("");
$("#filters").onclick=e=>{const f=e.target.dataset.f;if(!f)return;
  $$("#filters button").forEach(b=>{const on=b===e.target;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
  $$(".card").forEach(c=>c.hidden=f!=="all"&&!c.dataset.c.split(" ").includes(f));};

const study=(t,d,r,s,open)=>`<details name="study"${open?" open":""}><summary>${t}</summary><p>${d}</p>${result(r)}${tags(s)}</details>`;
$("#studies").innerHTML=[0,1,2,3,9].map((n,i)=>{const p=PROJECTS[n];return study(p[1],p[4],p[5],p[6],!i)}).join("")+study(SRIT[0],SRIT[1],"",SRIT[2]);
$("#timeline").innerHTML=JOURNEY.map(([d,r,o,b,s],i)=>`<details${i?"":" open"}><summary>${r}<small>${o} · ${d}</small></summary><ul>${b.map(x=>`<li>${x}</li>`).join("")}</ul>${tags(s)}</details>`).join("");
$("#skillList").innerHTML=Object.entries(SKILLS).map(([k,v])=>`<article><h3>${k}</h3>${tags(v)}</article>`).join("");
$("#year").textContent=new Date().getFullYear();

// menu and theme
const menu=open=>{$("#nav").classList.toggle("open",open);$("#menu").setAttribute("aria-expanded",open)};
$("#menu").onclick=()=>menu(!$("#nav").classList.contains("open"));
$("#nav").onclick=()=>menu(false);
const root=document.documentElement;
const setTheme=t=>{root.dataset.theme=t;try{localStorage.setItem("theme",t)}catch(e){}};
let saved;try{saved=localStorage.getItem("theme")}catch(e){}
root.dataset.theme=saved||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light");
$("#theme").onclick=()=>setTheme(root.dataset.theme==="dark"?"light":"dark");

// résumé and photo (see resume.js)
if(window.B64){const a=$("#resume");a.href="data:application/pdf;base64,"+window.B64;a.download="Komal_Kumari_Resume.pdf";a.textContent="Download résumé"}
if(window.PHOTO){const img=new Image();img.src=window.PHOTO;img.alt="Komal Kumari";$("#portrait").insertBefore(img,$("#cells"))}

// portrait "attention map": cells light up around the pointer
$("#cells").innerHTML="<i></i>".repeat(80);
$("#portrait").onpointermove=e=>$$("#cells i").forEach(c=>{const r=c.getBoundingClientRect();c.style.opacity=Math.max(0,.65-Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)/180)});
$("#portrait").onpointerleave=()=>$$("#cells i").forEach(c=>c.style.opacity=0);

// section reveal and active nav link
if("IntersectionObserver" in window){
  root.classList.add("js");
  const reveal=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add("seen")));
  const spy=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&$$("#nav a").forEach(a=>a.classList.toggle("on",a.hash==="#"+e.target.id))),{rootMargin:"-45% 0px -50%"});
  $$("main section").forEach(s=>{reveal.observe(s);spy.observe(s)});
}

// motion (skipped when the visitor prefers reduced motion)
if(!matchMedia("(prefers-reduced-motion:reduce)").matches&&"animate" in Element.prototype){
  const rise=(el,delay=0,y=28)=>el.animate([{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:"none"}],{duration:700,delay,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"});
  // name rises letter by letter, then the rest of the hero
  const h=$("h1");h.setAttribute("aria-label","Komal Kumari");
  h.innerHTML=["Komal","Kumari"].map(w=>[...w].map(c=>`<span class="ch" aria-hidden="true">${c}</span>`).join("")).join("<br>");
  $$(".ch").forEach((c,i)=>rise(c,i*55,70));
  $$(".hero>div>:not(h1)").forEach((el,i)=>rise(el,600+i*120));
  rise($("#portrait"),300,60);
  // one diagonal sweep across the portrait
  $$("#cells i").forEach((c,i)=>c.animate([{opacity:0},{opacity:.6},{opacity:0}],{duration:800,delay:900+(i%8+Math.floor(i/8))*80}));
  // groups stagger in; numbers count up
  if("IntersectionObserver" in window){
    const once=(sel,fn)=>{const o=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,i)=>{o.unobserve(e.target);fn(e.target,i)}),{threshold:.15});$$(sel).forEach(el=>o.observe(el))};
    once(".card,.skills article,#studies details,#timeline details",(el,i)=>rise(el,i*90,40));
    once("dd",el=>{const end=+el.textContent,d=el.textContent.includes(".")?2:0,t0=performance.now();
      const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/1200));el.textContent=(end*(1-(1-k)**3)).toFixed(d);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)});
  }
  $("#filters").addEventListener("click",e=>{if(e.target.dataset.f)$$(".card:not([hidden])").forEach((c,i)=>rise(c,i*60))});
  $$(".card").forEach(c=>c.onpointermove=e=>{const r=c.getBoundingClientRect();c.style.setProperty("--x",e.clientX-r.left+"px");c.style.setProperty("--y",e.clientY-r.top+"px")});
  // scroll progress bar
  const bar=document.body.appendChild(document.createElement("div"));bar.className="progress";
  addEventListener("scroll",()=>bar.style.transform=`scaleX(${scrollY/Math.max(1,root.scrollHeight-innerHeight)})`,{passive:true});
}
