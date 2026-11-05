// noticias.js - Muestra las noticias guardadas en Firestore
// Colección: "noticias"  |  Campos: titulo (texto), texto (texto), fecha (timestamp)

import { db } from '/js/firebase-config.js';
import {
    collection,
    getDocs,
    orderBy,
    query
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const lista = document.getElementById('lista-noticias');

async function cargarNoticias() {
    try {
        const consulta = query(collection(db, 'noticias'), orderBy('fecha', 'desc'));
        const resultado = await getDocs(consulta);

        if (resultado.empty) {
            lista.innerHTML = '<p class="vacio">Aún no hay noticias publicadas.</p>';
            return;
        }

        lista.innerHTML = '';
        resultado.forEach(documento => {
            const noticia = documento.data();

            const articulo = document.createElement('article');
            articulo.className = 'item-lista';

            const titulo = document.createElement('h3');
            titulo.textContent = noticia.titulo || 'Sin título';

            const fecha = document.createElement('time');
            if (noticia.fecha) {
                fecha.textContent = noticia.fecha.toDate().toLocaleDateString('es-MX');
            }

            const texto = document.createElement('p');
            texto.textContent = noticia.texto || '';

            articulo.append(titulo, fecha, texto);
            lista.appendChild(articulo);
        });
    } catch (error) {
        console.error('Error al cargar noticias:', error);
        lista.innerHTML = '<p class="vacio">No se pudieron cargar las noticias. Revisa tu conexión e intenta de nuevo.</p>';
    }
}

cargarNoticias();
