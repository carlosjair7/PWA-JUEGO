// admin.js - panel de administración (CRUD)
import { db, auth } from './firebase-config.js';
import {
    onAuthStateChanged,
    signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
    collection,
    query,
    orderBy,
    getDocs,
    updateDoc,
    deleteDoc,
    doc
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {
    esAdmin,
    mensaje,
    registrarJugador,
    ERRORES_AUTH,
    PROGRESO_INICIAL
} from './sesion.js';

const $ = id => document.getElementById(id);
const formEditar = $('form-usuario');
const formCrear = $('form-crear');
let usuarios = [];
let editandoId = null;
let cerrandoSesion = false;   // evita que onAuthStateChanged mande a login al salir

// replace: la página no queda en el historial, así "atrás" no vuelve aquí
function irA(pagina) {
    window.location.replace(pagina);
}

// Borra de la pantalla todos los datos del panel
function limpiarPantalla() {
    usuarios = [];
    editandoId = null;
    $('admin-cuerpo').replaceChildren();
    formEditar.reset();
    formEditar.hidden = true;
    formCrear.reset();
    formCrear.hidden = true;
    $('admin-contenido').hidden = true;
}

onAuthStateChanged(auth, user => {
    if (!user) {
        limpiarPantalla();
        if (!cerrandoSesion) irA('login.html');   // entrada directa sin sesión
        return;
    }
    if (!esAdmin(user)) {
        limpiarPantalla();
        irA('cuenta.html');
        return;
    }
    $('admin-cargando').hidden = true;
    $('admin-contenido').hidden = false;
    cargarUsuarios();
});

// Al volver con "atrás" el navegador puede restaurar la página desde su
// caché sin ejecutar nada. Si ya no hay sesión de admin, se saca al usuario.
window.addEventListener('pageshow', evento => {
    if (evento.persisted && !esAdmin(auth.currentUser)) {
        limpiarPantalla();
        irA('login.html');
    }
});

// ====== LEER ======
async function cargarUsuarios() {
    const tbody = $('admin-cuerpo');
    const msg = $('admin-mensaje');

    try {
        const snap = await getDocs(
            query(collection(db, 'users'), orderBy('score', 'desc'))
        );

        usuarios = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        tbody.replaceChildren();

        usuarios.forEach(u => {
            const fila = document.createElement('tr');

            [u.username ?? '-', u.email ?? '-', u.score ?? 0, u.level ?? 1, u.coins ?? 0]
                .forEach(valor => {
                    const celda = document.createElement('td');
                    celda.textContent = valor;
                    fila.appendChild(celda);
                });

            const acciones = document.createElement('td');
            acciones.className = 'acciones';

            [['editar', 'Editar'], ['reiniciar', 'Reiniciar'], ['borrar', 'Borrar']]
                .forEach(([accion, texto]) => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'btn-mini';
                    b.dataset.accion = accion;
                    b.dataset.id = u.id;
                    b.textContent = texto;
                    acciones.appendChild(b);
                });

            fila.appendChild(acciones);
            tbody.appendChild(fila);
        });

    } catch (err) {
        console.error('Error al cargar usuarios:', err.code, err.message);
        mensaje(msg, 'No se pudieron cargar los usuarios.', true);
    }
}

// ====== CREAR ======
$('btn-agregar').addEventListener('click', () => {
    cerrarEditar();
    formCrear.hidden = false;
    formCrear.scrollIntoView({ behavior: 'smooth' });
});

function cerrarCrear() {
    formCrear.reset();
    formCrear.hidden = true;
}

$('btn-cancelar-crear').addEventListener('click', cerrarCrear);

formCrear.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('admin-mensaje');
    const boton = e.submitter;
    boton.disabled = true;

    try {
        await registrarJugador({
            email: $('c-email').value.trim(),
            password: $('c-password').value,
            username: $('c-username').value.trim(),
            datos: {
                score: Number($('c-score').value),
                level: Number($('c-level').value),
                coins: Number($('c-coins').value)
            },
            comoAdmin: true
        });

        mensaje(msg, 'Usuario creado.');
        cerrarCrear();
        await cargarUsuarios();

    } catch (err) {
        console.error('Error al crear usuario:', err.code, err.message);
        mensaje(msg, ERRORES_AUTH[err.code] || 'No se pudo crear el usuario.', true);
    } finally {
        boton.disabled = false;
    }
});

// ====== EDITAR / REINICIAR / BORRAR ======
function cerrarEditar() {
    editandoId = null;
    formEditar.reset();
    formEditar.hidden = true;
}

$('admin-cuerpo').addEventListener('click', async e => {
    const boton = e.target.closest('button[data-accion]');
    if (!boton) return;

    const u = usuarios.find(x => x.id === boton.dataset.id);
    if (!u) return;

    const msg = $('admin-mensaje');
    const nombre = u.username ?? u.email ?? 'este usuario';

    try {
        if (boton.dataset.accion === 'editar') {
            cerrarCrear();
            editandoId = u.id;
            $('f-correo').textContent = u.email ?? '';
            $('f-username').value = u.username ?? '';
            $('f-score').value = u.score ?? 0;
            $('f-level').value = u.level ?? 1;
            $('f-coins').value = u.coins ?? 0;
            formEditar.hidden = false;
            formEditar.scrollIntoView({ behavior: 'smooth' });
            return;
        }

        if (boton.dataset.accion === 'reiniciar') {
            if (!confirm(`¿Reiniciar el progreso de ${nombre}?`)) return;
            await updateDoc(doc(db, 'users', u.id), PROGRESO_INICIAL);
            mensaje(msg, `Progreso de ${nombre} reiniciado.`);
        }

        if (boton.dataset.accion === 'borrar') {
            if (!confirm(`¿Borrar los datos de ${nombre}? No se puede deshacer.`)) return;
            await deleteDoc(doc(db, 'users', u.id));
            mensaje(msg, `Datos de ${nombre} eliminados.`);
        }

        await cargarUsuarios();

    } catch (err) {
        console.error('Error en acción de admin:', err.code, err.message);
        mensaje(msg, 'No se pudo completar la acción. Revisa los permisos de Firestore.', true);
    }
});

formEditar.addEventListener('submit', async e => {
    e.preventDefault();
    if (!editandoId) return;

    const msg = $('admin-mensaje');

    try {
        await updateDoc(doc(db, 'users', editandoId), {
            username: $('f-username').value.trim(),
            score: Number($('f-score').value),
            level: Number($('f-level').value),
            coins: Number($('f-coins').value)
        });
        mensaje(msg, 'Usuario actualizado.');
        cerrarEditar();
        await cargarUsuarios();
    } catch (err) {
        console.error('Error al guardar:', err.code, err.message);
        mensaje(msg, 'No se pudo guardar. Revisa los permisos de Firestore.', true);
    }
});

$('btn-cancelar').addEventListener('click', cerrarEditar);

$('btn-salir').addEventListener('click', async () => {
    cerrandoSesion = true;
    limpiarPantalla();
    try { localStorage.removeItem('cb-sesion'); } catch (e) {}

    try {
        await signOut(auth);
    } catch (err) {
        console.error('Error al cerrar sesión:', err.code, err.message);
    }
    irA('index.html');
});