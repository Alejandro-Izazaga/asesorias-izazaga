import { auth, db } from "./firebase-init.js";
import {
  collection, addDoc, query, where, getDocs, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const form = document.getElementById("form-participacion");
const inputConcurso = document.getElementById("input-concurso");
const inputFecha = document.getElementById("input-fecha-concurso");
const inputNota = document.getElementById("input-nota-concurso");
const estadoEl = document.getElementById("estado-participacion");
const listaEl = document.getElementById("lista-participaciones");

let uidActual = null;

onAuthStateChanged(auth, (user) => {
  uidActual = user ? user.uid : null;
  if (uidActual) cargarParticipaciones(uidActual);
});

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!uidActual) return;

    const concurso = inputConcurso.value.trim();
    const fecha = inputFecha.value;
    const nota = inputNota.value.trim();

    if (!concurso || !fecha) {
      estadoEl.textContent = "Escribe el nombre del concurso y la fecha.";
      estadoEl.className = "estado-apodo error";
      return;
    }

    estadoEl.textContent = "Enviando…";
    estadoEl.className = "estado-apodo";

    const datos = {
      uid: uidActual,
      concurso,
      fecha,
      verificado: false,
      creado: serverTimestamp()
    };
    if (nota) datos.nota = nota;

    try {
      await addDoc(collection(db, "participaciones"), datos);
      inputConcurso.value = "";
      inputFecha.value = "";
      inputNota.value = "";
      estadoEl.textContent = "Enviado. Alejandro lo revisará y lo marcará como verificado.";
      estadoEl.className = "estado-apodo ok";
      cargarParticipaciones(uidActual);
    } catch (err) {
      console.error("No se pudo enviar la participación:", err);
      estadoEl.textContent = "No se pudo enviar. Intenta de nuevo.";
      estadoEl.className = "estado-apodo error";
    }
  });
}

async function cargarParticipaciones(uid) {
  if (!listaEl) return;
  try {
    const q = query(collection(db, "participaciones"), where("uid", "==", uid));
    const snap = await getDocs(q);

    if (snap.empty) {
      listaEl.innerHTML = `<li class="leaderboard-vacio">Aún no has reportado ninguna participación.</li>`;
      return;
    }

    const filas = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      filas.push(`
        <li>
          <span class="part-estado ${d.verificado ? "ok" : "pendiente"}">${d.verificado ? "Verificado" : "Pendiente"}</span>
          <span class="part-nombre">${escapeHtml(d.concurso)}</span>
          <span class="part-fecha">${escapeHtml(d.fecha)}</span>
        </li>
      `);
    });
    listaEl.innerHTML = filas.join("");
  } catch (err) {
    console.warn("No se pudieron cargar tus participaciones:", err);
    listaEl.innerHTML = `<li class="leaderboard-vacio">No se pudo cargar tu historial.</li>`;
  }
}

function escapeHtml(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}
