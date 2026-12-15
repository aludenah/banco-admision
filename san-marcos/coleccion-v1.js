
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
 for(const q of document.querySelectorAll('article[data-area^="Adicionales"]'))if(!q.dataset.area.split(' · ')[1].split(' y ').includes(activeArea))q.remove();
 const intro=document.querySelector('.introduction p');
 const n=document.querySelectorAll('article').length-100;
 intro.textContent='Área '+activeArea+' · 100 preguntas comunes'+(n?' y '+n+' adicionales':'');
}else if(cohort.startsWith('20')&&activeArea&&allowed.length>1){
 const intro=document.querySelector('.introduction p');
 intro.textContent='Área '+activeArea+' · Cuadernillo compartido · '+document.querySelectorAll('article').length+' preguntas';
}
const qs=[...document.querySelectorAll('article')],reads=[...document.querySelectorAll('aside')],search=$('#find'),subject=$('#course'),area=$('#area');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const idx=qs.map(a=>norm([a.dataset.area,a.dataset.subject,a.querySelector('.topic')?.textContent||'',a.querySelector('.stem').textContent,...Array.from(a.querySelectorAll('.val'),v=>v.textContent)].join(' ')));
const passages=reads.map(a=>({el:a,start:+a.dataset.first,end:+a.dataset.last,txt:norm(a.textContent)}));
const storageName='marcas:'+location.pathname.replace(/index\.html$/,'');
let marks=read(storageName,{});
function scope(){return cohort.startsWith('19')&&area.value?qs.filter(q=>q.dataset.area===area.value):qs}
function progress(){
 const items=scope(),m=items.filter(q=>marks[q.id]).length;
 $('#count').textContent=m+' / '+items.length;
 $('#bar').style.width=(100*m/(items.length||1))+'%';
 if(cohort.startsWith('19')){
  document.querySelector('.introduction p').textContent=(area.value||'Aptitud Académica y Conocimientos')+' · '+items.length+' preguntas';
  $('#resetSM').textContent=area.value?'Borrar marcas de la sección':'Borrar marcas';
 }
}
function counter(){
 for(const a of qs){
  const checked=a.querySelector('input:checked');
  a.querySelector('.actions button').disabled=!checked;

 }
 progress();
 remember(storageName,JSON.stringify(marks));
}
function options(){
 const current=subject.value;
 const names=[...new Set(qs.filter(q=>!area.value||q.dataset.area===area.value).map(a=>a.dataset.subject))];
 subject.replaceChildren(new Option('Todos los cursos',''),...names.map(n=>new Option(n,n)));
 subject.value=names.includes(current)?current:'';
}
function filter(){
 progress();
 const word=norm(search.value), isNum=/^\d+$/.test(word);
 const found=new Set;
 for(let i=0;i<qs.length;i++){
  const a=qs[i],n=Number(a.dataset.n);
  const visible=(!area.value||area.value===a.dataset.area)&&(!subject.value||subject.value===a.dataset.subject)&&(isNum?n===+word:idx[i].includes(word)||passages.some(p=>n>=p.start&&n<=p.end&&p.txt.includes(word)));
  a.hidden=!visible;if(visible)found.add(n)
 }
 for(const p of passages)p.el.hidden=![...found].some(n=>n>=p.start&&n<=p.end);
 $('#status').textContent=found.size+' de '+qs.length+' preguntas visibles';
 $('#empty').hidden=found.size>0;
}
function start(){
 filter();
 if($('#panel').getBoundingClientRect().top<=1)window.scrollTo(0,$('#panel').offsetTop);
}
for(const a of qs){
 const key=a.id;
 for(const input of a.querySelectorAll('input')){
  input.checked=marks[key]===input.value;
  input.onchange=()=>{marks[key]=input.value;counter()}
 }
 a.querySelector('.actions button').onclick=()=>{for(const i of a.querySelectorAll('input'))i.checked=false;delete marks[key];counter()};
}
area.onchange=()=>{subject.value=search.value='';options();start()};
subject.onchange=()=>{search.value='';start()};
search.oninput=()=>{if(/^\d+$/.test(search.value.trim())){area.value=subject.value='';options()} start()};
$('#all').onclick=()=>{area.value=subject.value=search.value='';options();start()};
$('#resetSM').onclick=()=>{if(confirm(scope().length<qs.length?'¿Borrar las marcas de esta sección?':'¿Borrar las marcas de este examen en este navegador?')){for(const a of scope()){delete marks[a.id];for(const i of a.querySelectorAll('input'))i.checked=false}counter()}};
const viewer=$('#viewer'),canvas=$('#canvas');
let width=100;
function resize(v){width=Math.max(50,Math.min(500,v));canvas.firstElementChild.style.width=width+'%'}
function fit(){const b=canvas.firstElementChild.viewBox.baseVal;resize(Math.min(100,innerHeight*.68*b.width/Math.max(b.height,1)/Math.max(canvas.clientWidth-18,1)*100));canvas.scrollTo(0,0)}
for(const pic of document.querySelectorAll('figure svg')){
 const btn=document.createElement('button'),lab=pic.closest('label');
 btn.className='enlarge';btn.type='button';btn.textContent='⤢ Ampliar gráfico'+(lab?' '+lab.querySelector('b').textContent:'');
 btn.onclick=()=>{
  const copy=pic.cloneNode(true);
  const elements=[...copy.querySelectorAll('*')];
  for(const el of elements)for(const a of Array.from(el.attributes))if(a.value.includes('url(#'))el.setAttribute(a.name,a.value.replaceAll('url(#','url(#zoom-'));
  for(const e of elements)if(e.id)e.id='zoom-'+e.id;
  canvas.replaceChildren(copy);viewer.showModal();fit();
 };
 if(lab)lab.after(btn);else pic.after(btn);
}
$('#minus').onclick=()=>resize(width-30);$('#plus').onclick=()=>resize(width+50);$('#fit').onclick=fit;
$('#closeViewer').onclick=()=>viewer.close();viewer.onclose=()=>canvas.replaceChildren();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
if(cohort.startsWith('19')&&activeArea&&(!/^#p\d+$/.test(location.hash)||document.querySelector(location.hash)?.dataset.area.startsWith(activeArea==='AP'?'Aptitud':'Área '+activeArea+' ·'))){
 area.value=Array.from(area.options).find(o=>o.value.startsWith(activeArea==='AP'?'Aptitud':'Área '+activeArea+' ·'))?.value||'';
}
options();counter();filter();
