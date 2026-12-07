// login-drawer.js - cajón lateral de inicio de sesión
(function () {
    'use strict';

    // Dentro del propio cajón (iframe) no hace nada
    if (window.self !== window.top) return;

    const RUTA = 'login.html';
    let drawer = null;
    let fondo = null;
    let marco = null;
    let cerrarBtn = null;
    let abierto = false;
    let ultimoFoco = null;
    let bloqueados = [];

    // Estilos del cajón
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'css/drawer.css';
    document.head.appendChild(css);

    function crear() {
        fondo = document.createElement('div');
        fondo.id = 'cb-drawer-fondo';
        fondo.addEventListener('click', cerrar);

        drawer = document.createElement('aside');
        drawer.id = 'cb-drawer';
        drawer.setAttribute('role', 'dialog');
        drawer.setAttribute('aria-modal', 'true');
        drawer.setAttribute('aria-label', 'Iniciar sesión');

        cerrarBtn = document.createElement('button');
        cerrarBtn.type = 'button';
        cerrarBtn.className = 'cb-drawer__cerrar';
        cerrarBtn.setAttribute('aria-label', 'Cerrar');
        cerrarBtn.innerHTML =
            '<svg viewBox="0 0 7 7" shape-rendering="crispEdges" aria-hidden="true">' +
            '<rect x="0" y="0" width="1" height="1"/><rect x="1" y="1" width="1" height="1"/>' +
            '<rect x="2" y="2" width="1" height="1"/><rect x="3" y="3" width="1" height="1"/>' +
            '<rect x="4" y="4" width="1" height="1"/><rect x="5" y="5" width="1" height="1"/>' +
            '<rect x="6" y="6" width="1" height="1"/><rect x="6" y="0" width="1" height="1"/>' +
            '<rect x="5" y="1" width="1" height="1"/><rect x="4" y="2" width="1" height="1"/>' +
            '<rect x="2" y="4" width="1" height="1"/><rect x="1" y="5" width="1" height="1"/>' +
            '<rect x="0" y="6" width="1" height="1"/></svg>';
        cerrarBtn.addEventListener('click', cerrar);

        marco = document.createElement('iframe');
        marco.className = 'cb-drawer__marco';
        marco.title = 'Iniciar sesión';
        marco.addEventListener('load', () => {
            try {
                // Esc también cierra cuando el foco está dentro del formulario
                marco.contentDocument.addEventListener('keydown', e => {
                    if (e.key === 'Escape') cerrar();
                });
            } catch (e) {}
            if (abierto) enfocar();
        });

        drawer.append(cerrarBtn, marco);
        document.body.append(fondo, drawer);
    }

    function enfocar() {
        try {
            const campo = marco.contentDocument.querySelector('input:not([type="hidden"])');
            if (campo && campo.offsetParent !== null) {
                campo.focus();
                return;
            }
        } catch (e) {}
        cerrarBtn.focus();
    }

    function abrir() {
        if (abierto) return;
        if (!drawer) crear();

        abierto = true;
        ultimoFoco = document.activeElement;

        if (!marco.getAttribute('src')) marco.setAttribute('src', RUTA);

        // Lo de atrás no recibe foco ni clics mientras está abierto
        bloqueados = Array.from(document.body.children).filter(el =>
            el !== drawer && el !== fondo && el.tagName !== 'SCRIPT' && !el.inert
        );
        bloqueados.forEach(el => { el.inert = true; });

        document.documentElement.classList.add('cb-drawer-abierto');
        drawer.getBoundingClientRect();   // fuerza el reflujo para que anime
        drawer.classList.add('abierto');
        fondo.classList.add('abierto');

        setTimeout(() => { if (abierto) enfocar(); }, 340);
    }

    function cerrar() {
        if (!abierto) return;
        abierto = false;

        drawer.classList.remove('abierto');
        fondo.classList.remove('abierto');
        document.documentElement.classList.remove('cb-drawer-abierto');

        bloqueados.forEach(el => { el.inert = false; });
        bloqueados = [];

        if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();

        // Recarga el formulario para no dejar correo ni contraseña escritos
        setTimeout(() => {
            try { marco.contentWindow.location.replace(RUTA); } catch (e) {}
        }, 350);
    }

    // Clic en "Login" del nav (funciona aunque app.js cambie el enlace después)
    document.addEventListener('click', e => {
        if (e.defaultPrevented || e.button !== 0) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

        const enlace = e.target.closest && e.target.closest('.nav a[href="login.html"]');
        if (!enlace) return;

        e.preventDefault();
        abrir();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') cerrar();
    });
})();