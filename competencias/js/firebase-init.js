import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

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

// Reportero de errores visible en pantalla: cualquier error de JavaScript
// de cualquier archivo de esta página aparece aquí abajo en rojo, para
// poder diagnosticar fallas sin abrir la consola del navegador.
function mostrarErrorGlobal(mensaje) {
  let banner = document.getElementById("banner-error-global");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "banner-error-global";
    banner.style.cssText =
      "position:fixed;bottom:0;left:0;right:0;background:#450a0a;color:#fecaca;" +
      "font-size:0.7rem;padding:0.5rem 0.75rem;z-index:9999;max-height:35vh;" +
      "overflow:auto;white-space:pre-wrap;font-family:monospace;";
    document.body.appendChild(banner);
  }
  const linea = document.createElement("div");
  linea.textContent = mensaje;
  banner.appendChild(linea);
}

window.mostrarErrorGlobal = mostrarErrorGlobal;

window.addEventListener("error", (e) => {
  const origen = e.filename ? ` (${e.filename.split("/").pop()}:${e.lineno})` : "";
  mostrarErrorGlobal("Error: " + (e.message || e.error) + origen);
});

window.addEventListener("unhandledrejection", (e) => {
  const razon = e.reason && e.reason.message ? e.reason.message : String(e.reason);
  mostrarErrorGlobal("Error (promesa): " + razon);
});
