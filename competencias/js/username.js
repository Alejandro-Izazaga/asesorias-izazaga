import { auth } from "./firebase-init.js";
import { db } from "./firebase-init.js";
import {
  doc, getDoc, writeBatch, serverTimestamp, runTransaction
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

async function intentarMedallaPrimeros50(uid) {
  try {
    await runTransaction(db, async (tx) => {
      const contadorRef = doc(db, "meta", "contadorRegistro");
      const contadorSnap = await tx.get(contadorRef);
      if (!contadorSnap.exists()) return; // el contador aún no se ha creado
      const total = contadorSnap.data().total;
      if (total >= 50) return; // ya se acabaron los lugares

      tx.update(contadorRef, { total: total + 1 });
      tx.set(doc(db, "medallas", uid), {
        lista: ["primeros50"],
        actualizado: serverTimestamp()
      });
    });
  } catch (err) {
    console.warn("No se asignó la medalla de primeros 50:", err);
  }
}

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

    batch.set(doc(db, "usernames", handle), { uid: user.uid, creado: ahora });
    batch.set(doc(db, "users", user.uid), { apodo: handle, creado: ahora });

    await batch.commit();
    await intentarMedallaPrimeros50(user.uid);
    location.reload();
  } catch (err) {
    console.error("No se pudo registrar el @apodo:", err);
    estadoEl.textContent = "Alguien tomó ese @apodo justo ahora. Elige otro.";
    estadoEl.className = "estado-apodo error";
    handleDisponible = false;
  }
});
