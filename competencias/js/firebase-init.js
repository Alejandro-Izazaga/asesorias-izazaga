import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Proyecto de Firebase NUEVO y SEPARADO, exclusivo para competencias/
// (no es el proyecto "asesorias-izazaga" que usan las reseñas). Las llaves
// son públicas; la seguridad real la dan las reglas de Firestore.
const firebaseConfig = {
  apiKey: "AIzaSyAfUkdOWtkr_nqhY9o5ggw65rFpUqS4-xU",
  authDomain: "la-flipante-app-de-eliza.firebaseapp.com",
  projectId: "la-flipante-app-de-eliza",
  storageBucket: "la-flipante-app-de-eliza.firebasestorage.app",
  messagingSenderId: "441667569691",
  appId: "1:441667569691:web:b9be7f99cfeeea1f3890be"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
