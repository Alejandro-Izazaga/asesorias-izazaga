import { db } from "./firebase-init.js";
import { collection, query, orderBy, limit, getDocs } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { obtenerPeriodos } from "./periodos.js";

const listaEl = document.getElementById("leaderboard-lista");

export async function actualizarTabla() {
  if (!listaEl) return;
  const { semana } = obtenerPeriodos();

  try {
    const q = query(collection(db, "leaderboards", semana, "entries"), orderBy("puntos", "desc"), limit(10));
    const snap = await getDocs(q);

    if (snap.empty) {
      listaEl.innerHTML = `<li class="leaderboard-vacio">Todavía nadie tiene puntos esta semana. ¡Sé el primero!</li>`;
      return;
    }

    listaEl.innerHTML = "";
    let posicion = 1;
    snap.forEach((docSnap) => {
      const datos = docSnap.data();
      const li = document.createElement("li");
      li.innerHTML = `<span class="lb-pos">${posicion}</span><span class="lb-apodo">@${datos.apodo}</span><span class="lb-puntos">${datos.puntos} pts</span>`;
      listaEl.appendChild(li);
      posicion++;
    });
  } catch (err) {
    console.warn("No se pudo cargar el ranking semanal:", err);
    listaEl.innerHTML = `<li class="leaderboard-vacio">No se pudo cargar el ranking.</li>`;
  }
}

actualizarTabla();
