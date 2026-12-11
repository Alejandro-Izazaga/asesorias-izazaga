import { db } from "./firebase-init.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const params = new URLSearchParams(location.search);
const apodoConsultado = (params.get("u") || "").toLowerCase();

if (apodoConsultado) {
  mostrarPerfilPublico(apodoConsultado);
}

async function mostrarPerfilPublico(apodo) {
  document.getElementById("vista-login").remove();
  const vista = document.getElementById("vista-perfil-publico");
  vista.classList.remove("oculto");

  const avatarEl = document.getElementById("pp-avatar");
  const apodoEl = document.getElementById("pp-apodo");
  const medallasEl = document.getElementById("pp-medallas");
  const estadoEl = document.getElementById("pp-estado");

  try {
    const usernameSnap = await getDoc(doc(db, "usernames", apodo));
    if (!usernameSnap.exists()) {
      estadoEl.textContent = "No existe ningún competidor con ese @apodo.";
      estadoEl.className = "estado-apodo error";
      return;
    }

    const uid = usernameSnap.data().uid;
    const userSnap = await getDoc(doc(db, "users", uid));
    if (!userSnap.exists()) {
      estadoEl.textContent = "Ese perfil ya no está disponible.";
      estadoEl.className = "estado-apodo error";
      return;
    }

    const apodoReal = userSnap.data().apodo;
    apodoEl.textContent = "@" + apodoReal;
    avatarEl.textContent = apodoReal.charAt(0).toUpperCase();

    const [medallasSnap, statsSnap] = await Promise.all([
      getDoc(doc(db, "medallas", uid)),
      getDoc(doc(db, "statsPublicas", uid))
    ]);
    const lista = medallasSnap.exists() ? medallasSnap.data().lista : [];
    const stats = statsSnap.exists() ? statsSnap.data() : {};

    const piezas = [svgMedalla("Competidor", svgBienvenida())];
    if (lista.includes("primeros50")) piezas.push(svgMedalla("Primeros 50", svgPrimeros50()));
    if (lista.includes("examenPerfecto")) piezas.push(svgMedalla("Examen perfecto", svgPerfecto()));
    if (lista.includes("racha7")) piezas.push(svgMedalla("Racha de 7 días", svgRacha7()));
    if (lista.includes("mateatleta")) piezas.push(svgMedalla("Mateatleta", svgMateatleta()));
    if (stats.rachaMaxima) piezas.push(svgMedalla(`Racha récord: ${stats.rachaMaxima}`, svgRachaRecord()));
    medallasEl.innerHTML = piezas.join("");
  } catch (err) {
    console.error("No se pudo cargar el perfil:", err);
    estadoEl.textContent = "No se pudo cargar el perfil. Intenta de nuevo.";
    estadoEl.className = "estado-apodo error";
  }
}

function svgMedalla(etiqueta, svg) {
  return `<div class="medalla">${svg}<div>${etiqueta}</div></div>`;
}

function svgBienvenida() {
  return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="20" fill="#1f2a4d" stroke="#fbbf24" stroke-width="2"/>
    <circle cx="24" cy="24" r="14" fill="#38bdf8"/>
    <text x="24" y="29" font-size="14" text-anchor="middle" fill="#0b1329" font-weight="bold">π</text>
  </svg>`;
}

function svgPrimeros50() {
  return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="20" fill="#3a2a0b" stroke="#fbbf24" stroke-width="2"/>
    <circle cx="24" cy="24" r="14" fill="#fbbf24"/>
    <text x="24" y="28" font-size="11" text-anchor="middle" fill="#0b1329" font-weight="bold">TOP 50</text>
  </svg>`;
}

function svgPerfecto() {
  return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="20" fill="#0f2a1a" stroke="#4ade80" stroke-width="2"/>
    <circle cx="24" cy="24" r="14" fill="#4ade80"/>
    <text x="24" y="29" font-size="16" text-anchor="middle" fill="#0b1329" font-weight="bold">★</text>
  </svg>`;
}

function svgRacha7() {
  return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="20" fill="#3a1a0b" stroke="#fb923c" stroke-width="2"/>
    <circle cx="24" cy="24" r="14" fill="#fb923c"/>
    <text x="24" y="29" font-size="16" text-anchor="middle" fill="#0b1329" font-weight="bold">🔥</text>
  </svg>`;
}

function svgRachaRecord() {
  return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="20" fill="#2a1a3a" stroke="#c084fc" stroke-width="2"/>
    <circle cx="24" cy="24" r="14" fill="#c084fc"/>
    <text x="24" y="29" font-size="16" text-anchor="middle" fill="#0b1329" font-weight="bold">⏱</text>
  </svg>`;
}

function svgMateatleta() {
  return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="20" fill="#0b2a3a" stroke="#38bdf8" stroke-width="2"/>
    <circle cx="24" cy="24" r="14" fill="#38bdf8"/>
    <text x="24" y="29" font-size="16" text-anchor="middle" fill="#0b1329" font-weight="bold">🏆</text>
  </svg>`;
}
