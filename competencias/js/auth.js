import { auth, db } from "./firebase-init.js";
import { googleProvider } from "./firebase-init.js";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const vistaLogin = document.getElementById("vista-login");
const vistaRegistro = document.getElementById("vista-registro");
const vistaPerfil = document.getElementById("vista-perfil");
const vistaApp = document.getElementById("vista-app");
const apodoActualEl = document.getElementById("apodo-actual");

function mostrarSolo(el) {
  [vistaLogin, vistaRegistro, vistaPerfil, vistaApp].forEach(v => v.classList.add("oculto"));
  el.classList.remove("oculto");
}

document.getElementById("btn-google").addEventListener("click", () => {
  signInWithPopup(auth, googleProvider).catch(err => {
    console.error("Error al iniciar sesión:", err);
    alert("No se pudo iniciar sesión. Intenta de nuevo.");
  });
});

document.getElementById("btn-salir").addEventListener("click", () => {
  signOut(auth);
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    mostrarSolo(vistaLogin);
    return;
  }

  const perfilSnap = await getDoc(doc(db, "users", user.uid));

  if (!perfilSnap.exists()) {
    mostrarSolo(vistaRegistro);
    return;
  }

  const privadoSnap = await getDoc(doc(db, "userPrivate", user.uid));

  if (!privadoSnap.exists()) {
    mostrarSolo(vistaPerfil);
    return;
  }

  apodoActualEl.textContent = "@" + perfilSnap.data().apodo;
  mostrarSolo(vistaApp);
});

export { auth };
