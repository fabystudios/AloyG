/*! Abre los postigos de las casas de retiro y devuelve el color a las fotos del álbum cuando se llega a cada uno.
 *  Sin este archivo, las ventanas se ven abiertas y las fotos en color. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  [['.rt-vano', 'rt-cerrada', '-30%'], ['.al-nota', 'al-sepia', '-35%']].forEach(function (c) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        setTimeout(function () { e.target.classList.remove(c[1]); }, 250);
      });
    }, { rootMargin: '0px 0px ' + c[2] + ' 0px' });
    document.querySelectorAll(c[0]).forEach(function (el) { el.classList.add(c[1]); io.observe(el); });
  });
})();
