// ranking.js - CharlyBros PWA
import { db } from './firebase-config.js';
import {
    collection,
    query,
    orderBy,
    limit,
    getDocs
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const podio = document.getElementById('ranking-podio');
const cuerpo = document.getElementById('ranking-cuerpo');
const estado = document.getElementById('ranking-estado');

function crearPodio(u, puesto) {
    const item = document.createElement('article');
    item.className = `podio-item puesto-${puesto}`;

    const num = document.createElement('p');
    num.className = 'podio-puesto';
    num.textContent = `#${puesto}`;

    const nombre = document.createElement('p');
    nombre.className = 'podio-nombre';
    nombre.textContent = u.username;

    const datos = document.createElement('div');
    datos.className = 'podio-datos';

    const pts = document.createElement('p');
    pts.className = 'podio-pts';
    pts.textContent = `${u.score} pts`;

    const meta = document.createElement('p');
    meta.className = 'podio-meta';
    const monedas = document.createElement('span');
    monedas.className = 'moneda';
    monedas.textContent = `${u.coins} monedas`;
    meta.append(`Nivel ${u.level}`, document.createElement('br'), monedas);

    datos.append(pts, meta);
    item.append(num, nombre, datos);
    return item;
}

function crearFila(u, puesto) {
    const fila = document.createElement('tr');
    [puesto, u.username, u.score, u.level, u.coins].forEach(valor => {
        const celda = document.createElement('td');
        celda.textContent = valor;
        fila.appendChild(celda);
    });
    return fila;
}

async function cargarRanking() {
    try {
        const consulta = query(
            collection(db, 'users'),
            orderBy('score', 'desc'),
            limit(10)
        );

        const resultado = await getDocs(consulta);

        if (resultado.empty) {
            estado.textContent = 'Todavía no hay jugadores en el ranking.';
            return;
        }

        podio.replaceChildren();
        cuerpo.replaceChildren();

        let posicion = 1;

        resultado.forEach(doc => {
            const d = doc.data();
            const u = {
                username: d.username ?? 'Jugador',
                score: d.score ?? 0,
                level: d.level ?? 1,
                coins: d.coins ?? 0
            };

            if (posicion <= 3) {
                podio.appendChild(crearPodio(u, posicion));
            } else {
                cuerpo.appendChild(crearFila(u, posicion));
            }
            posicion++;
        });

        estado.hidden = true;

    } catch (error) {
        console.error('Error al cargar ranking:', error.code, error.message);
        estado.textContent = 'No se pudo cargar el ranking. Intenta más tarde.';
    }
}

cargarRanking();