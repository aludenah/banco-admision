(()=>{
'use strict';
const list=Array.from(document.querySelectorAll('main article'));
if(!list.length)return;
const name='banco-marcas:'+location.pathname.replace(/index\.html$/,'');
let answers={};
try{answers=JSON.parse(localStorage.getItem(name))||{}}catch{}
const make=(tag,cn,t)=>{const x=document.createElement(tag);x.className=cn;if(t)x.textContent=t;return x};
const progress=make('div','avance'),status=make('b',''),reset=make('button','','Borrar marcas');
status.setAttribute('role','status');
progress.append(status,reset);
document.querySelector('.jump')?.before(progress);
function update(){
 const n=list.filter(a=>answers[a.id]).length;
 status.textContent=n+' / '+list.length+' respuestas marcadas';
 reset.disabled=!n;
 try{localStorage.setItem(name,JSON.stringify(answers))}catch{}
}
for(const q of list){
 let ol=q.querySelector(':scope > ol');
 if(!ol){
  ol=make('ol','short grafica');q.append(ol);
  for(let j=0;j<5;j++)ol.append(make('li',''));
 }
 const title=q.querySelector('h3 a')?.textContent||q.id;
 ol.setAttribute('role','radiogroup');ol.setAttribute('aria-label','Alternativas de '+title);
 const actions=make('div','actions'),clear=make('button','','Quitar marca');
 clear.setAttribute('aria-label','Quitar marca de '+title);
 clear.disabled=true;
 for(const [i,li] of Array.from(ol.children).entries()){
  const value='ABCDE'[i], label=make('label',''),input=make('input',''),body=make('span','val'),letter=make('b','',value);
  input.name=q.id;input.type='radio';input.value=value;
  if(answers[q.id]===value){input.defaultChecked=true;clear.disabled=false}
  input.onchange=()=>{answers[q.id]=value;clear.disabled=false;update()};
  body.append(...Array.from(li.childNodes));label.append(input,letter,body);li.append(label);
  label.addEventListener('click',e=>{if(e.target.closest('svg[role=button],button,img,a'))e.preventDefault()});
 }
 clear.onclick=()=>{delete answers[q.id];for(const i of ol.querySelectorAll('input'))i.checked=false;clear.disabled=true;update()};
 actions.append(clear);ol.after(actions);
}
reset.onclick=()=>{if(confirm('¿Borrar las marcas de este examen en este navegador?')){
 answers={};for(const a of list){a.querySelectorAll('input').forEach(i=>i.checked=false);a.querySelector('.actions button').disabled=true}update()
}};
update();
})();
