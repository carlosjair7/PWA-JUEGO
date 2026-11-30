// cuenta.js - vista del jugador
import { db, auth } from './firebase-config.js';
import {
    onAuthStateChanged,
    signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
    collection,
    query,
    where,
    getDocs,
    updateDoc
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { esAdmin, mensaje, PROGRESO_INICIAL } from './sesion.js';

const $ = id => document.getElementById(id);
let refJugador = null;

onAuthStateChanged(auth, user => {
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    if (esAdmin(user)) {
        window.location.href = 'admin.html';
        return;
    }
    cargarJugador(user);
});

async function cargarJugador(user) {
    const msg = $('jugador-mensaje');
    mensaje(msg, '');

    try {
        const snap = await getDocs(
            query(collection(db, 'users'), where('uid', '==', user.uid))
        );

        $('jugador-cargando').hidden = true;

        if (snap.empty) {
            refJugador = null;
            $('jugador-datos').hidden = true;
            $('btn-reiniciar').hidden = true;
            mensaje(msg, 'Todavía no hay datos de juego para esta cuenta.');
            return;
        }

        refJugador = snap.docs[0].ref;
        const d = snap.docs[0].data();

        $('d-username').textContent = d.username ?? '-';
        $('d-email').textContent = d.email ?? user.email;
        $('d-score').textContent = d.score ?? 0;
        $('d-level').textContent = d.level ?? 1;
        $('d-coins').textContent = d.coins ?? 0;

        $('jugador-datos').hidden = false;
        $('btn-reiniciar').hidden = false;

    } catch (err) {
        console.error('Error al cargar jugador:', err.code, err.message);
        $('jugador-cargando').hidden = true;
        mensaje(msg, 'No se pudieron cargar tus datos.', true);
    }
}

$('btn-reiniciar').addEventListener('click', async () => {
    if (!refJugador) return;

    const seguro = confirm(
        '¿Seguro? Se borrará tu progreso (monedas, nivel y puntos). No se puede deshacer.'
    );
    if (!seguro) return;

    const msg = $('jugador-mensaje');

    try {
        await updateDoc(refJugador, PROGRESO_INICIAL);
        await cargarJugador(auth.currentUser);
        mensaje(msg, 'Tu progreso se reinició.');
    } catch (err) {
        console.error('Error al reiniciar:', err.code, err.message);
        mensaje(msg, 'No se pudo reiniciar tu progreso.', true);
    }
});

$('btn-salir').addEventListener('click', async () => {
    await signOut(auth);
    window.location.href = 'login.html';
});