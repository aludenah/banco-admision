
'use strict';
const $ = selector => document.querySelector(selector);
const root = document.documentElement;
function read(key, fallback) {
  try {return JSON.parse(localStorage.getItem('banco-'+key)) ?? fallback}
  catch {return fallback}
}
function remember(key, value) {
  try {localStorage.setItem('banco-'+key, value)} catch {}
}
function labelTheme(){
  const label = root.dataset.theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro';
  $('#theme').setAttribute('aria-label', label);
  $('#theme').title = label;
}
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  remember('tema', root.dataset.theme === 'dark' ? 'oscuro' : 'claro');
  labelTheme();
};
labelTheme();

const chosen=new URLSearchParams(location.search).get('area')||'';
const cohort=document.body.dataset.period;
const allowed=(document.body.dataset.codes||'').split(',');
const activeArea=allowed.includes(chosen)?chosen:'';
if(cohort==='2016-i'&&activeArea){
 for(const q of document.querySelectorAll('article[data-area^="Adicionales"]'))if(!q.dataset.area.split(' · ')[1].split(' y ').includes(activeArea)){document.querySelectorAll('#claves [data-for="'+q.dataset.n+'"]').forEach(el=>el.remove());q.remove()}
 const intro=document.querySelector('.introduction p');
 const n=document.querySelectorAll('article').length-100;
 intro.textContent='Área '+activeArea+' · 100 preguntas comunes'+(n?' y '+n+' adicionales':'');
}else if(cohort.startsWith('20')&&activeArea&&allowed.length>1){
 const intro=document.querySelector('.introduction p');
 intro.textContent='Área '+activeArea+' · Cuadernillo compartido · '+document.querySelectorAll('article').length+' preguntas';
}
if(cohort==='2019-ii'){
 const previous=document.createElement('a');
 previous.href='../2019-i/';
 previous.className='link';
 previous.textContent='Ver San Marcos 2019-I →';
 $('#return')?.after(document.createTextNode(' · '),previous);
}
const qs=[...document.querySelectorAll('article')],reads=[...document.querySelectorAll('aside')],search=$('#find'),subject=$('#course'),area=$('#area');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const idx=qs.map(a=>norm([a.dataset.area,a.dataset.subject,a.querySelector('.topic')?.textContent||'',a.querySelector('.stem').textContent,...Array.from(a.querySelectorAll('.val'),v=>v.textContent)].join(' ')));
const passages=reads.map(a=>({el:a,start:+a.dataset.first,end:+a.dataset.last,txt:norm(a.textContent)}));
const cells=Array.from(document.querySelectorAll('#claves [data-for]'));
const heading=document.querySelector('#claves .overline');
const initialHeading=heading.textContent;
function syncSheet(found){
  for(const c of cells)c.hidden=!found.has(+c.dataset.for);
  for(const group of document.querySelectorAll('#claves .notas'))group.hidden=!group.querySelector('[data-for]:not([hidden])');
  $('#claves').hidden=$('#goKeys').hidden=!found.size;
  heading.textContent=initialHeading+(subject.value?' · '+subject.value:area.value?' · '+area.value:'');
  if(cohort.startsWith('19')){
    const total=qs.filter(q=>!area.value||q.dataset.area===area.value).length;
    document.querySelector('.introduction p').textContent=(area.value||'Aptitud Académica y Conocimientos')+' · '+total+' preguntas';
  }
}
function options(){
 const current=subject.value;
 const names=[...new Set(qs.filter(q=>!area.value||q.dataset.area===area.value).map(a=>a.dataset.subject))];
 subject.replaceChildren(new Option('Todos los cursos',''),...names.map(n=>new Option(n,n)));
 subject.value=names.includes(current)?current:'';
}
function filter(){

 const word=norm(search.value), isNum=/^\d+$/.test(word);
 const found=new Set;
 for(let i=0;i<qs.length;i++){
  const a=qs[i],n=Number(a.dataset.n);
  const visible=(!area.value||area.value===a.dataset.area)&&(!subject.value||subject.value===a.dataset.subject)&&(isNum?n===+word:idx[i].includes(word)||passages.some(p=>n>=p.start&&n<=p.end&&p.txt.includes(word)));
  a.hidden=!visible;if(visible)found.add(n)
 }
 for(const p of passages)p.el.hidden=![...found].some(n=>n>=p.start&&n<=p.end);
 $('#status').textContent=found.size+' de '+qs.length+' preguntas visibles';
 $('#empty').hidden=found.size>0;syncSheet(found);
}
function start(){
 filter();
 if($('#panel').getBoundingClientRect().top<=1)window.scrollTo(0,$('#panel').offsetTop);
}
area.onchange=()=>{subject.value=search.value='';options();start()};
subject.onchange=()=>{search.value='';start()};
search.oninput=()=>{if(/^\d+$/.test(search.value.trim())){area.value=subject.value='';options()} start()};
$('#all').onclick=()=>{area.value=subject.value=search.value='';options();start()};
const viewer=$('#viewer'),canvas=$('#canvas');
let width=100;
function resize(v){width=Math.max(50,Math.min(500,v));canvas.firstElementChild.style.width=width+'%'}
function fit(){const b=canvas.firstElementChild.viewBox.baseVal;resize(Math.min(100,innerHeight*.68*b.width/Math.max(b.height,1)/Math.max(canvas.clientWidth-18,1)*100));canvas.scrollTo(0,0)}
for(const pic of document.querySelectorAll('figure svg')){
 const btn=document.createElement('button'),lab=pic.closest('.opcion');
 btn.className='enlarge';btn.type='button';btn.textContent='⤢ Ampliar gráfico'+(lab?' '+lab.querySelector('b').textContent:'');
 btn.onclick=()=>{
  const copy=pic.cloneNode(true);
  const elements=[...copy.querySelectorAll('*')];
  for(const el of elements)for(const a of Array.from(el.attributes))if(a.value.includes('url(#'))el.setAttribute(a.name,a.value.replaceAll('url(#','url(#zoom-'));
  for(const e of elements)if(e.id)e.id='zoom-'+e.id;
  canvas.replaceChildren(copy);viewer.showModal();fit();
 };
 if(lab)lab.append(btn);else pic.after(btn);
}
$('#minus').onclick=()=>resize(width-30);$('#plus').onclick=()=>resize(width+50);$('#fit').onclick=fit;
$('#closeViewer').onclick=()=>viewer.close();viewer.onclose=()=>canvas.replaceChildren();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
if(cohort.startsWith('19')&&activeArea&&(!/^#p\d+$/.test(location.hash)||document.querySelector(location.hash)?.dataset.area.startsWith(activeArea==='AP'?'Aptitud':'Área '+activeArea+' ·'))){
 area.value=Array.from(area.options).find(o=>o.value.startsWith(activeArea==='AP'?'Aptitud':'Área '+activeArea+' ·'))?.value||'';
}
options();filter();

// Conserva la pregunta al cambiar entre los dos órdenes de alternativas.
if(cohort==='2026-ii'){
 const links=document.querySelectorAll('.versions a');
 const syncVersion=()=>{for(const link of links)link.hash=/^#p\d+$/.test(location.hash)?location.hash:''};
 syncVersion();window.addEventListener('hashchange',syncVersion);
}

window.addEventListener('hashchange',()=>{
 if(!/^#p[0-9]+$/.test(location.hash))return;
 const q=document.getElementById(location.hash.slice(1));
 if(q?.hidden){area.value=subject.value=search.value='';options();filter();q.scrollIntoView()}
});

// El índice se comparte con el buscador. El curso y el tema solo se guardan como metadatos.
;(()=>{
 const url=new URL('../../temas/',location.href);
 const exam=location.pathname.split('/').filter(x=>x&&x!=='index.html').slice(-2).join('/');
 const control=document.querySelector('header #theme');
 if(control&&window===window.top){
  const link=document.createElement('a');
  link.className='ir-temas';
  link.href=url;
  link.setAttribute('aria-label','Buscar por tema');
  link.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span>Buscar por tema</span><b class="breve">Temas</b>';
  control.before(link);
 }
 if(cohort==='2019-i'||cohort==='2018-ii')return; // Las preguntas ya incluyen el curso y tema en el HTML.
 fetch(new URL('indice.json?v=sm19iiz',url)).then(r=>r.json()).then(({temas,examenes})=>{
  for(const [id,i] of examenes[exam]?.[1]||[]){
   const article=document.getElementById(id);
   if(article)[article.dataset.curso,article.dataset.tema]=temas[i];
  }
 }).catch(()=>{ /* La lectura sigue disponible sin conexión. */ });
})();

// El pie pertenece a la página completa, fuera del visor de práctica.
;(()=>{
 if(window!==window.top)return;
 const js=document.createElement("script");
 js.src=new URL("../../autor.js",location.href);
 document.head.append(js);
})();
