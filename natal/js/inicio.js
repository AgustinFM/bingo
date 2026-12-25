// ¿Esto es la tele o un celular?
(function () {
  'use strict';
  const NV = window.NV, h = location.hash.replace('#', '');
  NV.son.prepara(NV.INFO);
  const cod = /^[A-Za-z]{4}$/.test(h) ? h.toUpperCase() : '';
  const tactil = window.matchMedia && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700;
  if (h === 'tv' || (!cod && !tactil && innerWidth > innerHeight)) NV.iniciaTV(); else NV.iniciaCelu(cod);
  addEventListener('hashchange', () => location.reload());
})();
