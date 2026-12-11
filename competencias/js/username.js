import { auth } from "./firebase-init.js";
import { db } from "./firebase-init.js";
import {
  doc, getDoc, writeBatch, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const RE_APODO = /^[a-z0-9_]{3,20}$/;

const input = document.getElementById("input-apodo");
const estadoEl = document.getElementById("estado-apodo");
const btnConfirmar = document.getElementById("btn-confirmar-apodo");

let handleDisponible = false;
let temporizador = null;

input.addEventListener("input", () => {
  input.value = input.value.toLowerCase().replace(/[^a-z0-9_]/g, "");
  clearTimeout(temporizador);
  handleDisponible = false;
  btnConfirmar.disabled = true;

  const handle = input.value;

  if (!RE_APODO.test(handle)) {
    estadoEl.textContent = handle ? "3 a 20 caracteres: minúsculas, números o guion bajo." : "";
    estadoEl.className = "estado-apodo error";
    return;
  }

  estadoEl.textContent = "Verificando disponibilidad…";
  estadoEl.className = "estado-apodo";

  // pequeño debounce para no consultar Firestore en cada tecla
  temporizador = setTimeout(async () => {
    const snap = await getDoc(doc(db, "usernames", handle));
    if (snap.exists()) {
      estadoEl.textContent = "Ese @apodo ya está en uso.";
      estadoEl.className = "estado-apodo error";
    } else {
      estadoEl.textContent = "Disponible.";
      estadoEl.className = "estado-apodo ok";
      handleDisponible = true;
      btnConfirmar.disabled = false;
    }
  }, 400);
});

btnConfirmar.addEventListener("click", async () => {
  const user = auth.currentUser;
  const handle = input.value;
  if (!user || !handleDisponible || !RE_APODO.test(handle)) return;

  btnConfirmar.disabled = true;
  estadoEl.textContent = "Registrando…";
  estadoEl.className = "estado-apodo";

  try {
    const batch = writeBatch(db);
    const ahora = serverTimestamp();

    // Si usernames/{handle} ya existía (alguien se adelantó), esta operación
    // es una "update" para las reglas y queda bloqueada: el batch completo falla.
    batch.set(doc(db, "usernames", handle), { uid: user.uid, creado: ahora });
    batch.set(doc(db, "users", user.uid), { apodo: handle, creado: ahora });

    await batch.commit();
    location.reload(); // onAuthStateChanged en auth.js mostrará vista-app
  } catch (err) {
    console.error("No se pudo registrar el @apodo:", err);
    estadoEl.textContent = "Alguien tomó ese @apodo justo ahora. Elige otro.";
    estadoEl.className = "estado-apodo error";
    handleDisponible = false;
  }
});
