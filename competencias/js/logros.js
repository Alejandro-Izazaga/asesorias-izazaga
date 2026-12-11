import { auth, db } from "./firebase-init.js";
import { doc, getDoc, setDoc, serverTimestamp, arrayUnion } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const META_PARTICIPACION = 5;
const contenedor = document.getElementById("logros-lista");

onAuthStateChanged(auth, async (user) => {
  if (!user || !contenedor) return;
  await renderizarLogros(user.uid);
});

async function renderizarLogros(uid) {
  const [privadoSnap, statsSnap, medallasSnap] = await Promise.all([
    getDoc(doc(db, "userPrivate", uid)),
    getDoc(doc(db, "statsPublicas", uid)),
    getDoc(doc(db, "medallas", uid))
  ]);

  const privado = privadoSnap.exists() ? privadoSnap.data() : {};
  const stats = statsSnap.exists() ? statsSnap.data() : {};
  const lista = medallasSnap.exists() ? medallasSnap.data().lista : [];

  const rachaActual = privado.rachaActual || 0;
  const rachaMaxima = stats.rachaMaxima || 0;
  const participacionesVerificadas = stats.participacionesVerificadas || 0;

  if (participacionesVerificadas >= META_PARTICIPACION && !lista.includes("mateatleta")) {
    try {
      await setDoc(doc(db, "medallas", uid), {
        lista: arrayUnion("mateatleta"),
        actualizado: serverTimestamp()
      }, { merge: true });
      lista.push("mateatleta");
    } catch (err) {
      console.warn("No se pudo otorgar la medalla de mateatleta:", err);
    }
  }

  const items = [
    tarjeta("Bienvenida", "Por crear tu cuenta y tu @apodo.", true),
    tarjeta("Primeros 50", "Entre los primeros 50 en registrarse.", lista.includes("primeros50")),
    tarjeta("Examen perfecto", "Responde bien las 5 preguntas de un intento.", lista.includes("examenPerfecto")),
    tarjeta("Racha de 7 días", `Racha actual: ${rachaActual}/7 días seguidos.`, lista.includes("racha7")),
    tarjetaStat("Racha récord", `Tu racha más larga hasta ahora: ${rachaMaxima} día(s).`),
    tarjeta(
      "Mateatleta",
      `Participa en 5 torneos, olimpiadas o concursos de matemáticas (verificados por Alejandro): ${Math.min(participacionesVerificadas, META_PARTICIPACION)}/${META_PARTICIPACION}.`,
      lista.includes("mateatleta")
    )
  ];

  contenedor.innerHTML = items.join("");
}

function tarjeta(nombre, descripcion, obtenida) {
  return `
    <div class="logro ${obtenida ? "logro-obtenido" : "logro-pendiente"}">
      <div class="logro-icono">${obtenida ? "✓" : "…"}</div>
      <div>
        <div class="logro-nombre">${nombre}</div>
        <div class="logro-descripcion">${descripcion}</div>
      </div>
    </div>
  `;
}

function tarjetaStat(nombre, descripcion) {
  return `
    <div class="logro logro-stat">
      <div class="logro-icono">★</div>
      <div>
        <div class="logro-nombre">${nombre}</div>
        <div class="logro-descripcion">${descripcion}</div>
      </div>
    </div>
  `;
}
