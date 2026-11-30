// sesion.js - utilidades compartidas de sesión
import {
    initializeApp,
    getApps
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
    getAuth,
    createUserWithEmailAndPassword,
    signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
    getFirestore,
    doc,
    setDoc
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { firebaseConfig, auth, db } from './firebase-config.js';

export const ADMIN_EMAILS = ['chavalito@gmail.com'];   // <-- TU CORREO ADMIN

export const PROGRESO_INICIAL = { coins: 0, level: 1, score: 0 };

export function esAdmin(user) {
    return !!user && ADMIN_EMAILS.includes(user.email);
}

export function mensaje(el, texto, esError = false) {
    el.textContent = texto;
    el.hidden = !texto;
    el.classList.toggle('cuenta-error', esError);
}

export const ERRORES_AUTH = {
    'auth/email-already-in-use': 'Ese correo ya tiene una cuenta.',
    'auth/weak-password': 'La contraseña es muy corta (mínimo 6 caracteres).',
    'auth/invalid-email': 'El correo no es válido.',
    'auth/operation-not-allowed': 'El registro con correo no está activado en Firebase.',
    'permission-denied': 'Firestore no permite guardar los datos del jugador.'
};

// Crea la cuenta en Authentication y su documento en "users".
// comoAdmin = true: usa una conexión secundaria para no cerrar la sesión del admin.
export async function registrarJugador({ email, password, username, datos = {}, comoAdmin = false }) {
    let authUsar = auth;
    let dbUsar = db;

    if (comoAdmin) {
        const appSec = getApps().find(a => a.name === 'secundaria')
            || initializeApp(firebaseConfig, 'secundaria');
        authUsar = getAuth(appSec);
        dbUsar = getFirestore(appSec);
    }

    const cred = await createUserWithEmailAndPassword(authUsar, email, password);

    try {
        await setDoc(doc(dbUsar, 'users', cred.user.uid), {
            username,
            email,
            uid: cred.user.uid,
            ...PROGRESO_INICIAL,
            ...datos
        });
    } catch (err) {
        // No dejar una cuenta sin datos de juego
        await cred.user.delete().catch(() => {});
        throw err;
    }

    if (comoAdmin) await signOut(authUsar);

    return cred.user;
}