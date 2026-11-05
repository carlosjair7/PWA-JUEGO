// app.js - Registro del Service Worker y botón "Instalar app"

// 1. Registrar el Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registro => console.log('SW registrado. Alcance:', registro.scope))
            .catch(error => console.error('Error al registrar el SW:', error));
    });
}

// 2. Botón de instalación (aparece solo si el navegador permite instalar)
let promptInstalacion = null;
const botonesInstalar = document.querySelectorAll('[data-instalar]');

window.addEventListener('beforeinstallprompt', evento => {
    evento.preventDefault();
    promptInstalacion = evento;
    botonesInstalar.forEach(boton => (boton.hidden = false));
});

botonesInstalar.forEach(boton => {
    boton.addEventListener('click', async () => {
        if (!promptInstalacion) return;
        promptInstalacion.prompt();
        await promptInstalacion.userChoice;
        promptInstalacion = null;
        botonesInstalar.forEach(b => (b.hidden = true));
    });
});

window.addEventListener('appinstalled', () => {
    botonesInstalar.forEach(boton => (boton.hidden = true));
    console.log('PWA instalada');
});

// Navbar: se oscurece al bajar en la página
(function () {
    const header = document.querySelector('.site-header');
    if (!header) return;

    function actualizarHeader() {
        header.classList.toggle('scrolled', window.scrollY > 40);
    }

    window.addEventListener('scroll', actualizarHeader, { passive: true });
    actualizarHeader();
})();