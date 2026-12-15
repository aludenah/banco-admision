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
