import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';

// ⚠️ SUBSTITUA com suas credenciais do Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyBBrenje9vP-u1SyYKlkZZXsWodrdvuWzk",
  authDomain: "visioncash-a2aa5.firebaseapp.com",
  databaseURL: "https://visioncash-a2aa5-default-rtdb.firebaseio.com",
  projectId: "visioncash-a2aa5",
  storageBucket: "visioncash-a2aa5.firebasestorage.app",
  messagingSenderId: "289695307111",
  appId: "1:289695307111:web:76f9e0cea6f8a1ac224bc2",
  measurementId: "G-PCTNRM24LZ"
};


// Inicializar Firebase (verifica se já não foi inicializado)
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();

export { db, firebase };