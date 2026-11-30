// login.js - iniciar sesión y registrarse (con diagnóstico)
import { auth } from './firebase-config.js';
import {
    onAuthStateChanged,
    signInWithEmailAndPassword
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
    esAdmin,
    mensaje,
    registrarJugador,
    ERRORES_AUTH
} from './sesion.js';

const $ = id => document.getElementById(id);
let registrando = false;   // evita redirigir antes de guardar los datos

console.log('login.js cargado');

function destino(user) {
    return esAdmin(user) ? 'admin.html' : 'cuenta.html';
}

// Si ya hay sesión, mandar a la vista que corresponde
onAuthStateChanged(auth, user => {
    if (!user || registrando) return;
    window.location.href = destino(user);
});

// Cambiar entre login y registro
function verVista(nombre) {
    $('vista-login').hidden = nombre !== 'login';
    $('vista-registro').hidden = nombre !== 'registro';
}
$('ir-registro').addEventListener('click', () => verVista('registro'));
$('ir-login').addEventListener('click', () => verVista('login'));

// Corta la espera si Firebase no responde
function conLimite(promesa, ms = 15000) {
    return Promise.race([
        promesa,
        new Promise((_, rechazar) =>
            setTimeout(() => rechazar({ code: 'tiempo-agotado' }), ms)
        )
    ]);
}

// INICIAR SESIÓN
$('form-login').addEventListener('submit', async e => {
    e.preventDefault();
    const error = $('login-error');
    mensaje(error, '');

    try {
        await signInWithEmailAndPassword(
            auth,
            $('login-email').value.trim(),
            $('login-password').value
        );
        // onAuthStateChanged redirige
    } catch (err) {
        console.error('Error de login:', err.code);
        const textos = {
            'auth/invalid-credential': 'Correo o contraseña incorrectos.',
            'auth/invalid-email': 'El correo no es válido.',
            'auth/too-many-requests': 'Demasiados intentos. Espera un momento.',
            'auth/operation-not-allowed': 'El inicio de sesión con correo no está activado en Firebase.'
        };
        mensaje(error, textos[err.code] || 'No se pudo iniciar sesión.', true);
    }
});

// REGISTRO
$('form-registro').addEventListener('submit', async e => {
    e.preventDefault();
    console.log('registro: formulario enviado');

    const error = $('registro-error');
    const boton = $('form-registro').querySelector('button[type="submit"]');
    mensaje(error, '');

    const password = $('reg-password').value;

    if (password !== $('reg-password2').value) {
        mensaje(error, 'Las contraseñas no coinciden.', true);
        return;
    }

    boton.disabled = true;
    registrando = true;
    mensaje(error, 'Creando cuenta...');
    console.log('registro: creando cuenta...');

    try {
        const user = await conLimite(
            registrarJugador({
                email: $('reg-email').value.trim(),
                password,
                username: $('reg-username').value.trim()
            })
        );
        console.log('registro: cuenta creada', user.uid);
        mensaje(error, 'Cuenta creada. Entrando...');
        window.location.href = destino(user);

    } catch (err) {
        console.error('registro: error ->', err.code, err.message);
        registrando = false;
        boton.disabled = false;

        const textos = {
            ...ERRORES_AUTH,
            'tiempo-agotado': 'Tardó demasiado. Revisa tu conexión o los permisos de Firestore.',
            'auth/network-request-failed': 'Sin conexión con Firebase.',
            'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase.'
        };
        mensaje(error, textos[err.code] || `No se pudo crear la cuenta (${err.code || 'error'}).`, true);
    }
});