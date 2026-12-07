// Botón "Instalar PWA": solo aparece cuando el navegador permite instalar
(function () {
    var boton = document.getElementById('btnInstalar');
    if (!boton) return;

    var evento = null;

    window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        evento = e;
        boton.hidden = false;
    });

    boton.addEventListener('click', function () {
        if (!evento) return;
        evento.prompt();
        evento.userChoice.then(function () {
            evento = null;
            boton.hidden = true;
        });
    });

    window.addEventListener('appinstalled', function () {
        boton.hidden = true;
    });
})();
