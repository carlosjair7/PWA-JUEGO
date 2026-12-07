// app.js - CharlyBros PWA

// 1. IMPORTAR FIREBASE

import { db, auth } from './firebase-config.js';
import {
    collection,
    getDocs
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { esAdmin } from './sesion.js';

console.log("APP.JS INICIADO");
console.log("FIREBASE IMPORTADO:", db);


// 2. PROBAR CONEXIÓN CON FIRESTORE

async function probarFirebase() {
    try {
        const consulta = await getDocs(collection(db, "users"));
        console.log("Conexión con Firestore exitosa");
        console.log("Documentos encontrados:", consulta.size);
    } catch (error) {
        console.error("Error al conectar con Firestore:", error.code, error.message);
    }
}

probarFirebase();


// 3. REGISTRAR SERVICE WORKER

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(registro => {
                console.log('SW registrado. Alcance:', registro.scope);
            })
            .catch(error => {
                console.error('Error al registrar el SW:', error);
            });
    });
}


// 4. BOTÓN DE INSTALACIÓN DE LA PWA

let promptInstalacion = null;

const botonesInstalar = document.querySelectorAll('[data-instalar]');

window.addEventListener('beforeinstallprompt', evento => {
    evento.preventDefault();
    promptInstalacion = evento;
    botonesInstalar.forEach(boton => {
        boton.hidden = false;
    });
});

botonesInstalar.forEach(boton => {
    boton.addEventListener('click', async () => {
        if (!promptInstalacion) return;

        promptInstalacion.prompt();
        await promptInstalacion.userChoice;
        promptInstalacion = null;

        botonesInstalar.forEach(b => {
            b.hidden = true;
        });
    });
});

window.addEventListener('appinstalled', () => {
    botonesInstalar.forEach(boton => {
        boton.hidden = true;
    });
    console.log('PWA instalada');
});


// 5. NAVBAR: EFECTO AL DESPLAZARSE

(function () {
    const header = document.querySelector('.site-header');
    if (!header) return;

    function actualizarHeader() {
        header.classList.toggle('scrolled', window.scrollY > 40);
    }

    window.addEventListener('scroll', actualizarHeader, { passive: true });
    actualizarHeader();
})();


// 6. NAV: ENLACE DE SESIÓN (Login / Cuenta / Admin)

onAuthStateChanged(auth, user => {
    const destino = user
        ? (esAdmin(user) ? 'admin.html' : 'cuenta.html')
        : null;

    // Guardar o borrar el estado para la próxima página
    try {
        if (destino) localStorage.setItem('cb-sesion', destino);
        else localStorage.removeItem('cb-sesion');
    } catch (e) {}

    // Corregir el enlace del nav si hace falta
    const enlace = document.querySelector(
        '.nav a[href="login.html"], .nav a[href="cuenta.html"], .nav a[href="admin.html"]'
    );
    if (!enlace) return;

    enlace.setAttribute('href', destino || 'login.html');
    enlace.textContent = destino
        ? (destino === 'admin.html' ? 'Admin' : 'Cuenta')
        : 'Login';
});