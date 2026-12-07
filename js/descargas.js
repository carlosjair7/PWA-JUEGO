// Botón "Instalar app" de la página de Descargas
(function () {
    var boton = document.getElementById('btnInstalarApp');
    var nota = document.getElementById('notaInstalar');
    if (!boton || !nota) return;

    var evento = null;

    function mostrarNota(texto) {
        nota.textContent = texto;
        nota.hidden = false;
    }

    // Si ya está abierta como app instalada
    var instalada = window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
    if (instalada) {
        boton.disabled = true;
        mostrarNota('Ya estás usando la app instalada.');
        return;
    }

    window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        evento = e;
    });

    window.addEventListener('appinstalled', function () {
        evento = null;
        boton.disabled = true;
        mostrarNota('¡App instalada!');
    });

    boton.addEventListener('click', function () {
        if (evento) {
            evento.prompt();
            evento.userChoice.then(function () {
                evento = null;
            });
        } else {
            mostrarNota('Abre el menú de tu navegador y elige "Instalar" o "Agregar a la pantalla de inicio".');
        }
    });
})();