
// firebase-config.js - Configuración de Firebase
// firebase-config.js - Configuración de Firebase

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

console.log("Cargando firebase-config.js...");

export const firebaseConfig = {
    
  apiKey: "AIzaSyANjfSSd1o6cVUmCYjoj6qdpncjQrpccqw",
  authDomain: "blockgameintegration.firebaseapp.com",
  projectId: "blockgameintegration",
  storageBucket: "blockgameintegration.firebasestorage.app",
  messagingSenderId: "964220019950",
  appId: "1:964220019950:web:73fda73c4dfad8f9c9bfff"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

console.log("Firebase inicializado correctamente");