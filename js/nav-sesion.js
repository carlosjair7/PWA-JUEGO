// nav-sesion.js - pone "Cuenta" o "Admin" en el nav antes de que se pinte la página
(function () {
    try {
        var destino = localStorage.getItem('cb-sesion');   // 'cuenta.html' o 'admin.html'
        if (!destino) return;

        var enlace = document.querySelector('.nav a[href="login.html"]');
        if (!enlace) return;

        enlace.setAttribute('href', destino);
        enlace.textContent = destino === 'admin.html' ? 'Admin' : 'Cuenta';
    } catch (e) {}
})();