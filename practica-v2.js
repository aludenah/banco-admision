// Lectura continua. Las preguntas y la tabla de claves conservan sus enlaces.
(()=>{
 const h=document.querySelector('#claves h2');
 if(h)h.textContent='Hoja de claves';
 for(const ol of document.querySelectorAll('main article > ol')){
  Array.from(ol.children).forEach((li,i)=>{
   const wrap=document.createElement('div');
   wrap.className='val';
   wrap.append(...li.childNodes);
   const letter=document.createElement('b');
   letter.textContent=String.fromCharCode(65+i)+')';
   li.append(letter,wrap);
  });
 }
})();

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
 fetch(new URL('indice.json',url)).then(r=>r.json()).then(({temas,examenes})=>{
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
