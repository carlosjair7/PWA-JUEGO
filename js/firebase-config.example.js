import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const firebaseConfig = {
    apiKey: 'PON_AQUI_TU_API_KEY',
    authDomain: 'PON_AQUI_TU_PROYECTO.firebaseapp.com',
    projectId: 'PON_AQUI_TU_PROYECTO',
    storageBucket: 'PON_AQUI_TU_PROYECTO.appspot.com',
    messagingSenderId: 'PON_AQUI_TU_ID',
    appId: 'PON_AQUI_TU_APP_ID'
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);