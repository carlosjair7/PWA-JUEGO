// login.js - iniciar sesión y registrarse (con validación)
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

// ---------- Reglas de validación ----------
const LIMITES = {
    usuario: { min: 3, max: 20 },
    correoMax: 100,
    password: { min: 6, max: 32 },
    loginPasswordMax: 128      // en login solo se evita basura enorme
};

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_USUARIO = /^[\p{L}\p{N}_. -]+$/u;

function validarCorreo(valor) {
    const v = valor.trim();
    if (!v) return 'Escribe tu correo.';
    if (v.length > LIMITES.correoMax) return `Máximo ${LIMITES.correoMax} caracteres.`;
    if (!REGEX_CORREO.test(v)) return 'El correo no es válido (ej. nombre@correo.com).';
    return '';
}

function validarUsuario(valor) {
    const v = valor.trim();
    if (!v) return 'Escribe un nombre de jugador.';
    if (v.length < LIMITES.usuario.min) return `Mínimo ${LIMITES.usuario.min} caracteres.`;
    if (v.length > LIMITES.usuario.max) return `Máximo ${LIMITES.usuario.max} caracteres.`;
    if (!REGEX_USUARIO.test(v)) return 'Solo letras, números, espacios, _ . y -';
    return '';
}

function validarPasswordLogin(valor) {
    if (!valor) return 'Escribe tu contraseña.';
    if (valor.length > LIMITES.loginPasswordMax) return 'La contraseña es demasiado larga.';
    return '';
}

function validarPasswordRegistro(valor) {
    if (!valor) return 'Escribe una contraseña.';
    if (valor.length < LIMITES.password.min) return `Mínimo ${LIMITES.password.min} caracteres.`;
    if (valor.length > LIMITES.password.max) return `Máximo ${LIMITES.password.max} caracteres.`;
    return '';
}

function validarRepetir(valor) {
    if (!valor) return 'Repite la contraseña.';
    if (valor !== $('reg-password').value) return 'Las contraseñas no coinciden.';
    return '';
}

const VALIDADORES = {
    'login-email': validarCorreo,
    'login-password': validarPasswordLogin,
    'reg-username': validarUsuario,
    'reg-email': validarCorreo,
    'reg-password': validarPasswordRegistro,
    'reg-password2': validarRepetir
};

// ---------- Mostrar / ocultar errores por campo ----------
function ponerError(id, texto) {
    const input = $(id);
    const aviso = $(id + '-error');
    aviso.textContent = texto;
    aviso.hidden = !texto;
    input.classList.toggle('invalido', !!texto);
    input.setAttribute('aria-invalid', texto ? 'true' : 'false');
}

function validarCampo(id) {
    const texto = VALIDADORES[id]($(id).value);
    ponerError(id, texto);
    return !texto;
}

// Valida varios campos; devuelve true si todos están bien y enfoca el primero con error
function validarCampos(ids) {
    let primero = null;
    ids.forEach(id => {
        $(id).dataset.tocado = '1';
        if (!validarCampo(id) && !primero) primero = id;
    });
    if (primero) $(primero).focus();
    return !primero;
}

function limpiarFormulario(idForm, ids) {
    $(idForm).reset();
    ids.forEach(id => {
        delete $(id).dataset.tocado;
        ponerError(id, '');
    });
    $('reg-username-contador').textContent = `0/${LIMITES.usuario.max}`;
    $('reg-username-contador').classList.remove('excedido');
}

// Validar al salir del campo y, una vez tocado, mientras se escribe
Object.keys(VALIDADORES).forEach(id => {
    const input = $(id);
    input.addEventListener('blur', () => {
        if (input.value === '' && !input.dataset.tocado) return;
        input.dataset.tocado = '1';
        validarCampo(id);
    });
    input.addEventListener('input', () => {
        if (input.dataset.tocado) validarCampo(id);
    });
});

// Si cambia la contraseña, revisar de nuevo la repetición
$('reg-password').addEventListener('input', () => {
    if ($('reg-password2').dataset.tocado) validarCampo('reg-password2');
});

// Contador del nombre de jugador
$('reg-username').addEventListener('input', () => {
    const largo = $('reg-username').value.trim().length;
    const contador = $('reg-username-contador');
    contador.textContent = `${largo}/${LIMITES.usuario.max}`;
    contador.classList.toggle('excedido', largo > LIMITES.usuario.max);
});

// ---------- Ver / ocultar contraseña ----------
document.querySelectorAll('.ver-pass').forEach(boton => {
    boton.addEventListener('click', () => {
        const input = $(boton.dataset.target);
        const visible = input.type === 'text';
        input.type = visible ? 'password' : 'text';
        boton.setAttribute('aria-pressed', String(!visible));
        boton.setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
        input.focus();
    });
});

// ---------- Sesión ----------
function destino(user) {
    return esAdmin(user) ? 'admin.html' : 'cuenta.html';
}

function irA(pagina) {
    // Dentro del cajón (iframe) se redirige la página completa, no el iframe.
    // replace: así "atrás" no vuelve a login.html
    (window.top || window).location.replace(pagina);
}

// Si ya hay sesión, mandar a la vista que corresponde
onAuthStateChanged(auth, user => {
    if (!user || registrando) return;
    irA(destino(user));
});

// Cambiar entre login y registro (limpia avisos y vuelve a ocultar contraseñas)
function reiniciarVisibilidad() {
    document.querySelectorAll('.ver-pass').forEach(b => {
        $(b.dataset.target).type = 'password';
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', 'Mostrar contraseña');
    });
}

function verVista(nombre) {
    $('vista-login').hidden = nombre !== 'login';
    $('vista-registro').hidden = nombre !== 'registro';
    limpiarFormulario('form-login', ['login-email', 'login-password']);
    limpiarFormulario('form-registro', ['reg-username', 'reg-email', 'reg-password', 'reg-password2']);
    mensaje($('login-error'), '');
    mensaje($('registro-error'), '');
    reiniciarVisibilidad();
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

// ---------- INICIAR SESIÓN ----------
$('form-login').addEventListener('submit', async e => {
    e.preventDefault();
    const error = $('login-error');
    const boton = $('form-login').querySelector('button[type="submit"]');
    mensaje(error, '');

    if (!validarCampos(['login-email', 'login-password'])) return;

    boton.disabled = true;

    try {
        await signInWithEmailAndPassword(
            auth,
            $('login-email').value.trim(),
            $('login-password').value
        );
        // onAuthStateChanged redirige
    } catch (err) {
        console.error('Error de login:', err.code);
        boton.disabled = false;
        const textos = {
            'auth/invalid-credential': 'Correo o contraseña incorrectos.',
            'auth/invalid-email': 'El correo no es válido.',
            'auth/user-disabled': 'Esta cuenta está desactivada.',
            'auth/too-many-requests': 'Demasiados intentos. Espera un momento.',
            'auth/network-request-failed': 'Sin conexión. Revisa tu internet.',
            'auth/operation-not-allowed': 'El inicio de sesión con correo no está activado en Firebase.'
        };
        mensaje(error, textos[err.code] || 'No se pudo iniciar sesión.', true);
    }
});

// ---------- REGISTRO ----------
$('form-registro').addEventListener('submit', async e => {
    e.preventDefault();

    const error = $('registro-error');
    const boton = $('form-registro').querySelector('button[type="submit"]');
    mensaje(error, '');

    if (!validarCampos(['reg-username', 'reg-email', 'reg-password', 'reg-password2'])) return;

    const password = $('reg-password').value;

    boton.disabled = true;
    registrando = true;
    mensaje(error, 'Creando cuenta...');

    try {
        const user = await conLimite(
            registrarJugador({
                email: $('reg-email').value.trim(),
                password,
                username: $('reg-username').value.trim()
            })
        );
        mensaje(error, 'Cuenta creada. Entrando...');
        irA(destino(user));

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