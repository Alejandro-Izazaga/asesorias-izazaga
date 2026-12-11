import { auth, db } from "./firebase-init.js";
import { googleProvider } from "./firebase-init.js";
import {
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const vistaLogin = document.getElementById("vista-login");
const vistaRegistro = document.getElementById("vista-registro");
const vistaPerfil = document.getElementById("vista-perfil");
const vistaApp = document.getElementById("vista-app");
const apodoActualEl = document.getElementById("apodo-actual");

const inputEmail = document.getElementById("input-email");
const inputPassword = document.getElementById("input-password");
const estadoEmailEl = document.getElementById("estado-email");

function mostrarSolo(el) {
  [vistaLogin, vistaRegistro, vistaPerfil, vistaApp].forEach(v => v.classList.add("oculto"));
  el.classList.remove("oculto");
}

function mensajeError(codigo) {
  const mensajes = {
    "auth/invalid-email": "Ese correo no es válido.",
    "auth/user-not-found": "No hay ninguna cuenta con ese correo.",
    "auth/wrong-password": "Contraseña incorrecta.",
    "auth/invalid-credential": "Correo o contraseña incorrectos.",
    "auth/email-already-in-use": "Ya existe una cuenta con ese correo. Intenta iniciar sesión.",
    "auth/weak-password": "La contraseña debe tener al menos 6 caracteres."
  };
  return mensajes[codigo] || "Ocurrió un error. Intenta de nuevo.";
}

document.getElementById("btn-google").addEventListener("click", () => {
  signInWithRedirect(auth, googleProvider);
});

document.getElementById("btn-email-login").addEventListener("click", async () => {
  estadoEmailEl.textContent = "";
  try {
    await signInWithEmailAndPassword(auth, inputEmail.value.trim(), inputPassword.value);
  } catch (err) {
    estadoEmailEl.textContent = mensajeError(err.code);
    estadoEmailEl.className = "estado-apodo error";
  }
});

document.getElementById("btn-email-signup").addEventListener("click", async () => {
  estadoEmailEl.textContent = "";
  try {
    await createUserWithEmailAndPassword(auth, inputEmail.value.trim(), inputPassword.value);
  } catch (err) {
    estadoEmailEl.textContent = mensajeError(err.code);
    estadoEmailEl.className = "estado-apodo error";
  }
});

document.getElementById("btn-salir").addEventListener("click", () => {
  signOut(auth);
});

// Captura el resultado al regresar de la página de Google (login con redirect).
getRedirectResult(auth).catch(err => {
  console.error("Error al completar el inicio de sesión:", err);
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
