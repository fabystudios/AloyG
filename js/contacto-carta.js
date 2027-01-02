/*! Formulario de contacto: envía la carta sin salir de la página.
 *  Si algo impide el envío directo (por ejemplo, que Formspree pida verificación), se envía como siempre. */
(function () {
  'use strict';
  var form = document.querySelector('.ct-carta');
  if (!form || !window.fetch) return;
  var sobre = form.parentElement, gracias = sobre.querySelector('.ct-gracias'), error = form.querySelector('.ct-error'),
      boton = form.querySelector('button[type="submit"]'), texto = boton.lastElementChild, original = texto.textContent;

  function ocupado(si) { boton.disabled = si; texto.textContent = si ? 'Enviando…' : original; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (boton.disabled) return;
    error.hidden = true; ocupado(true);
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) { form.submit(); return; }              // envío clásico, en la página de Formspree
        sobre.classList.add('volando');
        setTimeout(function () {
          sobre.classList.remove('volando'); sobre.classList.add('enviada');
          gracias.hidden = false; gracias.focus({ preventScroll: true });
          form.reset(); ocupado(false);
        }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1300);
      })
      .catch(function () { ocupado(false); error.hidden = false; });
  });

  gracias.querySelector('button').addEventListener('click', function () {
    sobre.classList.remove('enviada'); gracias.hidden = true;
    form.querySelector('input').focus();
  });
})();
