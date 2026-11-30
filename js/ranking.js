// ranking.js - CharlyBros PWA
import { db } from './firebase-config.js';
import {
    collection,
    query,
    orderBy,
    limit,
    getDocs
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const cuerpo = document.getElementById('ranking-cuerpo');
const estado = document.getElementById('ranking-estado');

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

        cuerpo.innerHTML = '';
        let posicion = 1;

        resultado.forEach(doc => {
            const u = doc.data();
            const fila = document.createElement('tr');

            const datos = [
                posicion,
                u.username ?? 'Jugador',
                u.score ?? 0,
                u.level ?? 1,
                u.coins ?? 0
            ];

            datos.forEach(valor => {
                const celda = document.createElement('td');
                celda.textContent = valor;
                fila.appendChild(celda);
            });

            if (posicion <= 3) fila.classList.add('top-' + posicion);

            cuerpo.appendChild(fila);
            posicion++;
        });

        estado.hidden = true;

    } catch (error) {
        console.error('Error al cargar ranking:', error.code, error.message);
        estado.textContent = 'No se pudo cargar el ranking. Intenta más tarde.';
    }
}

cargarRanking();