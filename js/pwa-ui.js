/* ===== CharlyBros · Splash screen + aviso sin conexión =====
   Ponlo en el <head> SIN defer para que el splash salga de inmediato. */
(function () {
  'use strict';

  var RUTA_LOGO = 'images/logo.svg';      // cambia aquí el logo cuando tengas el nuevo
  var DURACION_MIN = 1800;             // ms mínimos que se ve el splash
  var DURACION_AVISO = 4000;           // ms que se ve el aviso sin conexión
  var KEY = 'cb-splash-visto';

  /* ---------- SPLASH (una vez por sesión) ---------- */
  var yaVisto = false;
  try { yaVisto = sessionStorage.getItem(KEY) === '1'; } catch (e) {}

  if (!yaVisto) {
    var splash = document.createElement('div');
    splash.id = 'cb-splash';
    splash.setAttribute('role', 'status');
    splash.setAttribute('aria-label', 'Cargando CharlyBros');
    splash.innerHTML =
      '<span class="cb-nube cb-nube--1"></span>' +
      '<span class="cb-nube cb-nube--2"></span>' +
      '<img class="cb-splash__logo" src="' + RUTA_LOGO + '" alt="Logo CharlyBros">' +
      '<h1 class="cb-splash__titulo">CharlyBros</h1>' +
      '<p class="cb-splash__sub">UNA AVENTURA EN LA ISLA</p>' +
      '<div class="cb-splash__barra"><span></span></div>' +
      '<svg class="cb-splash__dunas" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true">' +
      '<polygon fill="#d49a4a" points="0,200 0,70 230,20 470,60 800,25 1100,60 1440,35 1440,200"/></svg>' +
      '<p class="cb-splash__creditos">CARLOS JAIR · PWA 2026</p>';
    document.documentElement.appendChild(splash);

    var inicio = Date.now();
    var cargado = document.readyState === 'complete';

    function ocultar() {
      var espera = Math.max(0, DURACION_MIN - (Date.now() - inicio));
      setTimeout(function () {
        splash.classList.add('cb-oculto');
        try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
        setTimeout(function () { splash.remove(); }, 600);
      }, espera);
    }

    if (cargado) { ocultar(); }
    else { window.addEventListener('load', ocultar); }
  }

  /* ---------- AVISO SIN CONEXIÓN ---------- */
  function crearAviso() {
    var aviso = document.createElement('div');
    aviso.id = 'cb-offline';
    aviso.setAttribute('role', 'alert');
    aviso.innerHTML =
      '<span class="cb-offline__icono">!</span>' +
      '<div>' +
      '<p class="cb-offline__titulo">Estás sin conexión</p>' +
      '<p class="cb-offline__texto">La app sigue disponible con el contenido guardado</p>' +
      '</div>';
    document.body.appendChild(aviso);

    var temporizador;

    function mostrarBreve() {
      aviso.classList.add('cb-visible');
      clearTimeout(temporizador);
      temporizador = setTimeout(function () {
        aviso.classList.remove('cb-visible');
      }, DURACION_AVISO);
    }

    function ocultar() {
      clearTimeout(temporizador);
      aviso.classList.remove('cb-visible');
    }

    window.addEventListener('offline', mostrarBreve);
    window.addEventListener('online', ocultar);
    if (!navigator.onLine) { mostrarBreve(); }
  }

  if (document.body) { crearAviso(); }
  else { document.addEventListener('DOMContentLoaded', crearAviso); }
})();