(()=>{
 const footer=document.querySelector('body > footer');
 if(!footer||footer.querySelector('.firma-web'))return;
 footer.insertAdjacentHTML('afterbegin',`<div class="wrap firma-web">
 <div class="firma-autor">
  <span>Autor de esta página web</span>
  <strong>Alex Ludeña</strong>
 </div>
 <div class="firma-contacto">
  <p>¿Tienes alguna sugerencia? Escríbeme por WhatsApp o correo electrónico.</p>
  <div class="firma-enlaces">
   <a href="https://wa.me/51928180860" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp de Alex Ludeña, 928 180 860">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.4-4.9a9.2 9.2 0 1 1 3.6 3.6Z"/><path fill="currentColor" stroke="none" d="M8.7 6.8c.4-.1.7 0 .9.5l1 2.2c.1.3.1.5-.1.8l-.8 1c-.2.2-.1.4 0 .6a7.4 7.4 0 0 0 3.7 3c.3.1.4.1.6-.1l1-1.2c.2-.3.4-.3.7-.2l2.1 1c.3.1.4.3.4.6-.1 1.4-1.3 2.5-2.8 2.4-3.7-.1-8.5-4.3-8.7-8 0-1.1.9-2.5 2-2.6Z"/></svg>
    WhatsApp · 928 180 860
   </a>
   <a href="mailto:alexludenah@gmail.com">
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m3.5 6 8.5 6.5L20.5 6"/></svg>
    alexludenah@gmail.com
   </a>
  </div>
 </div>
</div>`);
})();
