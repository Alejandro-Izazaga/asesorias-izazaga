import { auth, db } from "./firebase-init.js";
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Pega aquí el "ID de cliente web" que te muestra Firebase en
// Authentication → Método de acceso → Google → Configuración del SDK web.
// Es el único valor de este archivo que tienes que copiar tú mismo.
const ID_CLIENTE_WEB_GOOGLE = 441667569691-h82ptjefrd73tq1ohu67nmohu2rgmu3m.apps.googleusercontent.com;

const vistaLogin = document.getElementById("vista-login");
const vistaRegistro = document.getElementById("vista-registro");
const vistaPerfil = document.getElementById("vista-perfil");
const vistaApp = document.getElementById("vista-app");
const apodoActualEl = document.getElementById("apodo-actual");

const inputEmail = document.getElementById("input-email");
const inputPassword = document.getElementById("input-password");
const estadoEmailEl = document.getElementById("estado-email");
const estadoGoogleEl = document.getElementById("estado-google");
const medidorEl = document.getElementById("medidor-contrasena");
const contenedorGoogle = document.getElementById("google-btn-container");

const esVistaPublica = new URLSearchParams(location.search).has("u");

function mostrarSolo(el) {
  [vistaLogin, vistaRegistro, vistaPerfil, vistaApp].forEach((v) => v && v.classList.add("oculto"));
  if (el) el.classList.remove("oculto");
}

function mensajeError(codigo) {
  const mensajes = {
    "auth/invalid-email": "Ese correo no es válido.",
    "auth/user-not-found": "Usuario no encontrado.",
    "auth/wrong-password": "Contraseña incorrecta.",
    "auth/invalid-credential": "Usuario no encontrado o contraseña incorrecta.",
    "auth/email-already-in-use": "Ya existe una cuenta con ese correo. Intenta iniciar sesión.",
    "auth/weak-password": "La contraseña es demasiado débil.",
    "auth/network-request-failed": "Hubo un problema de conexión. Revisa tu internet e intenta de nuevo."
  };
  return mensajes[codigo] || `No se pudo completar (${codigo || "error desconocido"}). Intenta de nuevo.`;
}

export function evaluarContrasena(pwd) {
  const tieneMinuscula = /[a-zà-ÿñ]/.test(pwd);
  const tieneMayuscula = /[A-ZÀ-ÜÑ]/.test(pwd);
  const tieneNumero = /[0-9]/.test(pwd);
  const tieneEspecial = /[^A-Za-zÀ-ÿÑñ0-9]/.test(pwd);
  const categorias = [tieneMinuscula, tieneMayuscula, tieneNumero, tieneEspecial].filter(Boolean).length;

  if (pwd.length < 6 || categorias <= 1) return { nivel: "Débil", permitida: false };
  if (categorias === 2) return { nivel: "Media", permitida: false };
  if (categorias === 3) return { nivel: "Buena", permitida: true };
  return { nivel: "Fuerte", permitida: true };
}

if (inputPassword && medidorEl) {
  inputPassword.addEventListener("input", () => {
    if (!inputPassword.value) {
      medidorEl.textContent = "";
      medidorEl.className = "medidor-contrasena";
      return;
    }
    const { nivel } = evaluarContrasena(inputPassword.value);
    const slug = nivel.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    medidorEl.textContent = `Seguridad: ${nivel}`;
    medidorEl.className = "medidor-contrasena nivel-" + slug;
  });
}

// ── Google, vía Google Identity Services (GIS) en vez de popup/redirect ──
// Esto evita el problema de las cookies de terceros entre github.io y
// firebaseapp.com: aquí Google entrega el token directo a esta página.
async function manejarCredencialGoogle(respuesta) {
  estadoGoogleEl.textContent = "";
  try {
    const credential = GoogleAuthProvider.credential(respuesta.credential);
    await signInWithCredential(auth, credential);
  } catch (err) {
    estadoGoogleEl.textContent = mensajeError(err.code);
    if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Google: " + (err.code || err.message));
  }
}

function inicializarGoogleIdentity(intentos = 0) {
  if (!window.google || !window.google.accounts || !window.google.accounts.id) {
    if (intentos > 20) {
      estadoGoogleEl.textContent = "No se pudo cargar el botón de Google. Revisa tu conexión y recarga la página.";
      return;
    }
    setTimeout(() => inicializarGoogleIdentity(intentos + 1), 300);
    return;
  }

  google.accounts.id.initialize({
    client_id: ID_CLIENTE_WEB_GOOGLE,
    callback: manejarCredencialGoogle
  });

  if (contenedorGoogle) {
    google.accounts.id.renderButton(contenedorGoogle, {
      theme: "filled_blue",
      size: "large",
      width: 280,
      text: "continue_with"
    });
  }
}

inicializarGoogleIdentity();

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

  const { nivel, permitida } = evaluarContrasena(inputPassword.value);
  if (!permitida) {
    estadoEmailEl.textContent = `Tu contraseña es "${nivel}". Para crear una cuenta necesitas al menos "Buena": mínimo 6 caracteres, con mayúscula, minúscula y número (agrega un carácter especial para que sea "Fuerte").`;
    estadoEmailEl.className = "estado-apodo error";
    return;
  }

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

onAuthStateChanged(auth, async (user) => {
  if (esVistaPublica) return;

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
  const inputCompartir = document.getElementById("input-compartir");
  if (inputCompartir) {
    inputCompartir.value = location.origin + location.pathname + "?u=" + perfilSnap.data().apodo;
  }
  mostrarSolo(vistaApp);
});

export { auth };
