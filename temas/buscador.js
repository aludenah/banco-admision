'use strict';
const byId=id=>document.getElementById(id);
const [input,course,topic,exam,year]=['q','curso','tema','examen','anio'].map(byId);
const fields=[input,course,topic,exam,year];
const params=new URLSearchParams(location.search);
const root=document.documentElement;
const theme=byId('theme');
function labelTheme(){theme.setAttribute('aria-label',root.dataset.theme==='dark'?'Activar modo claro':'Activar modo oscuro')}
theme.onclick=()=>{
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
 try{localStorage.setItem('banco-tema',root.dataset.theme==='dark'?'oscuro':'claro')}catch{}
 labelTheme();
};
labelTheme();
const fmt=n=>n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('.','').replace(/[^a-z0-9]+/g,' ').trim();
const compare=(a,b)=>a.localeCompare(b,'es');
const aliases=[
 [/modelos atomicos/,'rutherford thomson bohr schrodinger nucleo atomico'],
 [/\bmru\b/,'movimiento rectilineo uniforme cinematica encuentro alcance moviles'],
 [/\bmruv\b/,'mrua movimiento rectilineo uniformemente acelerado cinematica'],
 [/\bmcuv\b/,'mcua movimiento circular uniformemente acelerado'],
 [/\b(mcu|mcuv|mpcl)\b|caida libre/,'cinematica'],
 [/parabolico/,'mpcl proyectiles lanzamiento oblicuo'],
 [/\bmas\b/,'oscilaciones oscilador'],
 [/estatica y/,'torque fuerzas momentos dcl'],
 [/leyes de newton/,'dinamica fuerza dcl'],
 [/rozamiento/,'friccion'],[/hidrostatica/,'fluidos pascal presion empuje'],
 [/termodinamica/,'maquinas termicas carnot'],[/calorimetria/,'calor temperatura'],
 [/circuitos electricos/,'ley de ohm resistencias corriente electricidad'],
 [/electrostatica|campo y potencial electrico|condensadores/,'electricidad'],
 [/movimiento armonico/,'resorte'],[/sonido/,'acustica'],
 [/optica geometrica/,'espejos refraccion reflexion'],[/gravitacion/,'kepler'],
 [/sino(nim|nimi)/,'sinonimos sinonimia'],[/antonim/,'antonimos antonimia'],
 [/comprension (de lectura|lectora)/,'comprension lectora lectura textos'],
 [/porcent/,'tanto por ciento porcentajes'],[/triangulo/,'triangulos'],
 [/pitagoras/,'triangulo rectangulo'],[/segundo grado|cuadratic/,'ecuaciones cuadraticas segundo grado'],
 [/tahuantinsuyo/,'incas imperio incaico'],[/civica/,'ciudadania'],
];
const families={'Razonamiento Matemático':'rm habilidad matematica logico matematica','Razonamiento Verbal':'rv habilidad verbal','Historia del Perú':'hp','Historia Universal':'hu','Educación Cívica':'civica','Lenguaje':'comunicacion lengua'};
const maths=['Aritmética','Álgebra','Geometría','Trigonometría'];
function searchWords([c,t]){
 const s=normalize(t);
 return normalize([s,c,families[c]||'',maths.includes(c)?'matematica':'',...aliases.filter(([re])=>re.test(s)).map(x=>x[1])].join(' ')).split(' ');
}
function tokens(value){
 return normalize(value).replace(/\bm r u( v)?\b/g,(_,v)=>v?'mruv':'mru').replace(/\bmovimiento rectilineo uniforme\b/g,'mru').replace(/\bmovimiento circular uniforme\b/g,'mcu').split(' ').filter(w=>w&&!['de','del','el','la','los','las','y','en','por','problemas','preguntas','ejercicios'].includes(w));
}
function matches(words,terms){
 return terms.every(w=>words.some(x=>['rm','rv','hu','hp'].includes(w)||['mru','mcu','mas','uniforme','mruv','mcuv'].includes(w)?x===w:w.length<3?x.startsWith(w):x.includes(w)));
}
function make(tag,txt,cls){const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;return el}
async function getJSON(file){const r=await fetch(file);if(!r.ok)throw Error(file);return r.json()}
const sheets=new Map(),all=[],otherMRU=new Set();
let catalog=[],filtered=[],shown=0;
const list=byId('list');
function choices(){
 const opts=[new Option('Todos los temas','')];
 const groups=new Map();
 for(const {c,t} of catalog){
  if(course.value&&course.value!==c)continue;
  if(!groups.has(c)){const group=make('optgroup');group.label=c;groups.set(c,group);opts.push(group)}
  groups.get(c).append(new Option(t,c+'|'+t));
 }
 topic.replaceChildren(...opts);
}
function update(){
 const terms=tokens(input.value);
 const crossMRU=!course.value&&topic.value==='Física|Movimiento rectilíneo uniforme (MRU)';
 const selected=new Set(catalog.filter(it=>(!course.value||it.c===course.value)&&(!topic.value||(crossMRU&&it.words.includes('mru'))||topic.value===it.c+'|'+it.t)&&matches(it.words,terms)).map(it=>it.i));
 filtered=all.filter(r=>selected.has(r.tag)&&(!exam.value||r.type===exam.value)&&(!year.value||r.year===year.value));
 const count=filtered.length;
 byId('total').textContent=fmt(count)+(count===1?' pregunta':' preguntas');
 const counts={ordinario:0,ien:0,'san-marcos':0};
 for(const item of filtered)counts[item.type]++;
 byId('summary').textContent=['UNI Ordinario','UNI IEN','San Marcos'].map((label,i)=>label+' ('+fmt(Object.values(counts)[i])+')').join(' · ');
 const related=byId('related');
 const also=course.value==='Física'&&(terms.includes('mru')||topic.value.endsWith('(MRU)'));
 const extra=also?all.filter(r=>otherMRU.has(r.tag)&&(!exam.value||r.type===exam.value)&&(!year.value||r.year===year.value)).length:0;
 related.hidden=!extra;
 related.textContent='Incluir '+extra+(extra===1?' pregunta':' preguntas')+' de móviles de Razonamiento Matemático';
 related.onclick=()=>{input.value='MRU';course.value='';choices();update()};
 byId('empty').hidden=count>0;
 byId('start').hidden=count===0;
 const url=new URL(location.href);
 for(const f of fields)if(f.value)url.searchParams.set(f.id,f.value);else url.searchParams.delete(f.id);
 history.replaceState(null,'',url);
 list.replaceChildren();shown=0;more();
}
function more(){
 const end=Math.min(shown+20,filtered.length);
 for(;shown<end;shown++){
  const idx=shown,item=filtered[idx],row=make('div','','item');
  row.dataset.exam=item.type;
  const main=make('button','','result');
  const preview=make('small','Ver enunciado y alternativas');
  if(item.preview)preview.textContent=item.preview;
  else {
  const chunk=Math.floor(item.pos/2000);
  if(!sheets.has(chunk))sheets.set(chunk,getJSON('textos-'+chunk+'.json'));
  sheets.get(chunk).then(data=>{preview.textContent=data[item.pos%2000]}).catch(()=>sheets.delete(chunk));
  }
  main.append(make('strong',item.label),preview);
  main.onclick=()=>practice(idx);
  main.setAttribute('aria-label','Practicar · '+item.label);
  const open=make('a','Ver en el examen ↗');
  open.href=item.href;open.target='_blank';open.rel='noopener';open.setAttribute('aria-label','Abrir en el examen · '+item.label);
  row.append(make('div',({ien:'IEN',ordinario:'UNI','san-marcos':'SM'})[item.type],'stamp'),main,open);
  if(item.links?.length>1){
   const links=make('div','','area-links');
   open.remove();
   for(const v of item.links){
    const a=make('a','Área '+v.area+' · '+v.num+' ↗');
    a.href=v.href;a.target='_blank';a.rel='noopener';
    a.setAttribute('aria-label','Abrir en el examen · '+v.label);
    links.append(a);
   }
   row.append(links);
  }else if(item.alternate){
   const links=make('div','','area-links');
   open.textContent='Área '+item.path.slice(-1).toUpperCase()+' · '+item.num+' ↗';
   const alt=make('a','Área '+item.alternate.area+' · '+item.alternate.num+' ↗');
   alt.href=item.alternate.href;alt.target='_blank';alt.rel='noopener';
   links.append(open,alt);row.append(links);
  }
  list.append(row);
 }
 byId('more').hidden=shown>=filtered.length;
}
async function init(){
 const {temas,secciones,examenes,variantes2027={},grupos2026II={},variantes2026I={},variantes2025II={},variantesSM={}}=await getJSON('indice.json?v=sm19iiz');
 // Incorporar solo las áreas que aún no forman parte del índice principal.
 const suplementos=[['2019-i','sm19iz'],['2018-ii','sm18iim']];
 const pendientes=suplementos.filter(([periodo])=>[...'abcde'].some(a=>!examenes['san-marcos/'+periodo+'-'+a]));
 const extras=await Promise.all(pendientes.map(async ([periodo,version])=>{
  try{return await getJSON('../san-marcos/'+periodo+'/indice.json?v='+version)}
  catch(error){console.warn('No se pudo cargar San Marcos '+periodo,error)}
 }));
 pendientes.forEach(([periodo],i)=>{
  const extra=extras[i];
  for(const area of 'abcde'){
   const path='san-marcos/'+periodo+'-'+area;
   if(!examenes[path]&&extra?.examenes?.[path]&&extra?.variantesSM?.[path]){
    variantesSM[path]=extra.variantesSM[path];
    examenes[path]=extra.examenes[path];
   }
  }
 });
 // Las vistas previas existentes tienen posiciones fijas en textos-N.json.
 // Las áreas pueden compartir un enunciado con distinta numeración.
 const shared=new Map(), groups=new Map();
 let cursor=0;
 catalog=temas.map(([c,t],i)=>({c,t,i,words:searchWords([c,t])})).sort((a,b)=>compare(a.c,b.c)||compare(a.t,b.t));
 for(const item of catalog)if(item.c==='Razonamiento Matemático'&&item.words.includes('mru'))otherMRU.add(item.i);
 for(const [path,[title,rows]] of Object.entries(examenes)){
  const [type,folder]=path.split('/');
  for(const [id,tag,s] of rows){
   const num=id.split('-').pop().replace(/^p/,'');
   const label=[title,secciones[s],'Pregunta '+num].filter(Boolean).join(' · ');
   const ref=variantes2027[path]?.[id]||variantes2026I[path]?.[id]||variantes2025II[path]?.[id]||variantesSM[path]?.[id];
   const pos=ref?ref.pos:cursor++;
   const href='../'+path+'/#'+id;
   const item={path,id,tag,type,year:folder.slice(0,4),num:+num,label,pos,href,preview:ref?.preview};
   if(ref&&pos!=null){
    cursor=Math.max(cursor,pos+1);
    const previous=shared.get(pos);
    if(previous){
     const other=folder.slice(-1).toUpperCase();
     previous.label+=' · Área '+other+' · Pregunta '+num;
     previous.alternate={href,area:other,num};
     continue;
    }
    shared.set(pos,item);
   }
   // Conservar la posición propia de cada vista previa antes de agrupar.
   const group=ref?.grupo ? folder.slice(0,folder.lastIndexOf('-')+1)+ref.grupo : grupos2026II[path]?.[id];
   if(group){
    const code=folder.replace(/^\d{4}-(?:ii?-)?/,"");
    const area=code==='e-2'?'E (v. 2)':code==='e'&&examenes[path+'-2']?'E (v. 1)':code.toUpperCase();
    const entry={area,num,href,label};
    const first=groups.get(group);
    if(first){
     first.links.push(entry);
     first.label+=' · Área '+area+' · '+num;
     continue;
    }
    item.practiceLabel=label;
    item.links=[entry];
    groups.set(group,item);
   }
   all.push(item);
  }
 }
 for(const c of new Set(catalog.map(it=>it.c)))course.append(new Option(c,c));
 for(const y of new Set(all.map(x=>x.year)))year.append(new Option(y,y));
 for(const f of fields){if(f===topic)choices();if(params.has(f.id))f.value=params.get(f.id)}
 input.oninput=()=>{topic.value='';update()};
 course.onchange=()=>{choices();update()};
 topic.onchange=()=>{input.value='';update()};
 exam.onchange=year.onchange=update;
 byId('filters').onsubmit=e=>{e.preventDefault();update();byId('total').scrollIntoView({block:'center'})};
 byId('filters').onreset=e=>{e.preventDefault();for(const f of fields)f.value='';choices();update();input.focus()};
 for(const b of byId('quick').querySelectorAll('button'))b.onclick=()=>{for(const f of fields)f.value='';choices();input.value=b.textContent;update()};
 byId('more').onclick=more;
 byId('start').onclick=()=>practice(0);
 update();
}
const dialog=byId('practice'),key=byId('key'),prev=byId('prev'),next=byId('next'),loading=byId('loading');
let current=0;
function practice(index){
 if(!filtered[index])return;
 current=index;
 const item=filtered[index];
 byId('origin').textContent=item.practiceLabel||item.label;
 byId('position').textContent='Pregunta '+(index+1)+' de '+fmt(filtered.length);
 byId('original').href=item.href;
 prev.disabled=index===0;next.disabled=index===filtered.length-1;
 key.disabled=true;key.textContent='Ver clave';key.onclick=null;
 loading.hidden=false;loading.textContent='Cargando pregunta…';
 const frame=make('iframe');frame.id='sheet';frame.title='Enunciado y alternativas';frame.style.visibility='hidden';
 frame.onload=()=>{
  if(!frame.isConnected)return;
  try{
   const doc=frame.contentDocument,article=doc.getElementById(item.id);
   if(!article)throw Error('Pregunta no disponible');
   doc.documentElement.dataset.theme=root.dataset.theme||'light';
   const style=doc.createElement('style');
   style.textContent='body>header,body>footer,body>nav,body>button,main>*:not(.practicar):not(dialog),.practicar>h3:first-of-type,article.practicar>h2,.practicar a.hint{display:none!important}body,html{min-height:0!important;height:auto!important}main{width:91%!important;margin:0 auto!important;padding:0!important}article.practicar{border:0!important;padding:22px 0!important}aside.practicar{margin-top:20px!important}';
   doc.head.append(style);
   article.classList.add('practicar');article.hidden=false;
   const hint=article.querySelector('a.hint');
   if(hint)doc.getElementById(hint.hash.slice(1))?.classList.add('practicar');
   for(const aside of doc.querySelectorAll('aside')){
    const range=aside.querySelector('small')?.textContent.match(/\d+/g);
    const first=+(aside.dataset.first||range?.[0]),last=+(aside.dataset.last||range?.[1]||first);
    if(item.num>=first&&item.num<=last){aside.hidden=false;aside.classList.add('practicar')}
   }
   const cell=doc.querySelector('#claves a[href="#'+item.id+'"]');
   const answer=(cell?.querySelector('b')||cell?.nextElementSibling)?.textContent?.trim();
   if(answer&&/^[A-E]$/.test(answer)){
    key.disabled=false;
    key.onclick=()=>{key.textContent=key.textContent==='Ver clave'?'Clave '+answer:'Ver clave'};
   }else key.textContent='Sin clave';
   doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!doc.querySelector('dialog[open]'))dialog.close()});
   frame.contentWindow.scrollTo(0,0);frame.style.visibility='visible';loading.hidden=true;
  }catch{loading.textContent='No se pudo mostrar la pregunta. Puedes abrirla en el examen original.'}
 };
 frame.src='../'+item.path+'/';
 byId('sheet').replaceWith(frame);
 if(!dialog.open)dialog.showModal();
}
prev.onclick=()=>practice(current-1);next.onclick=()=>practice(current+1);
byId('exit').onclick=()=>dialog.close();
dialog.onclose=()=>{const blank=make('iframe');blank.id='sheet';blank.title='Enunciado y alternativas';byId('sheet').replaceWith(blank)};
init().catch(()=>{byId('total').textContent='No se pudo cargar el banco. Vuelve a cargar la página.'});
