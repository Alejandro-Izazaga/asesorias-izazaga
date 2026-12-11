import { auth, db } from "./firebase-init.js";
import {
  doc, getDoc, updateDoc, setDoc, addDoc, collection, serverTimestamp, arrayUnion, runTransaction
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { obtenerPeriodos } from "./periodos.js";
import { actualizarTabla } from "./leaderboard.js";

const BANCO_PREGUNTAS = [
  { materia: "álgebra", enunciado: "¿Cuánto es 7 × 8?", opciones: ["54", "56", "58", "64"], correcta: 1 },
  { materia: "álgebra", enunciado: "Resuelve: 2x + 4 = 12. ¿Cuánto vale x?", opciones: ["3", "4", "6", "8"], correcta: 1 },
  { materia: "álgebra", enunciado: "¿Cuál es el resultado de (x + 3)(x − 3)?", opciones: ["x² − 9", "x² + 9", "x² − 6x + 9", "x² + 6x − 9"], correcta: 0 },
  { materia: "álgebra", enunciado: "¿Cuánto es (−3)²?", opciones: ["−9", "9", "−6", "6"], correcta: 1 },
  { materia: "álgebra", enunciado: "Simplifica: 3x + 2x − x", opciones: ["4x", "5x", "6x", "3x"], correcta: 0 },
  { materia: "álgebra", enunciado: "¿Cuál es la raíz cuadrada de 144?", opciones: ["11", "12", "13", "14"], correcta: 1 },
  { materia: "geometría", enunciado: "¿Cuál es el área de un triángulo con base 10 y altura 6?", opciones: ["16", "30", "60", "40"], correcta: 1 },
  { materia: "geometría", enunciado: "¿Cuántos grados suman los ángulos internos de un triángulo?", opciones: ["90°", "180°", "270°", "360°"], correcta: 1 },
  { materia: "geometría", enunciado: "¿Cuál es el área de un círculo con radio 5? (usa π ≈ 3.14)", opciones: ["15.7", "31.4", "78.5", "157"], correcta: 2 },
  { materia: "geometría", enunciado: "En un triángulo rectángulo con catetos 3 y 4, ¿cuánto mide la hipotenusa?", opciones: ["5", "6", "7", "12"], correcta: 0 },
  { materia: "geometría", enunciado: "¿Cuántos lados tiene un hexágono?", opciones: ["5", "6", "7", "8"], correcta: 1 },
  { materia: "geometría", enunciado: "¿Cuál es el perímetro de un cuadrado de lado 9?", opciones: ["18", "27", "36", "81"], correcta: 2 },
  { materia: "física", enunciado: "¿Cuál es la fórmula de la velocidad?", opciones: ["v = d/t", "v = d·t", "v = t/d", "v = d + t"], correcta: 0 },
  { materia: "física", enunciado: "¿Cuál es la unidad de la fuerza en el Sistema Internacional?", opciones: ["Joule", "Watt", "Newton", "Pascal"], correcta: 2 },
  { materia: "física", enunciado: "¿Cuál es la aceleración de la gravedad aproximada en la Tierra?", opciones: ["5 m/s²", "9.8 m/s²", "15 m/s²", "20 m/s²"], correcta: 1 },
  { materia: "física", enunciado: "Según la segunda ley de Newton, ¿cómo se calcula la fuerza?", opciones: ["F = m/a", "F = m + a", "F = m·a", "F = a/m"], correcta: 2 },
  { materia: "física", enunciado: "¿Qué tipo de energía tiene un objeto en movimiento?", opciones: ["Potencial", "Cinética", "Térmica", "Química"], correcta: 1 },
  { materia: "física", enunciado: "¿Cuál es la unidad de medida de la energía?", opciones: ["Newton", "Watt", "Joule", "Pascal"], correcta: 2 }
];

const PREGUNTAS_POR_INTENTO = 5;

const btnEmpezar = document.getElementById("btn-empezar-examen");
const panelExamen = document.getElementById("panel-examen");
const panelResultado = document.getElementById("panel-resultado");
const progresoEl = document.getElementById("examen-progreso");
const enunciadoEl = document.getElementById("examen-enunciado");
const opcionesEl = document.getElementById("examen-opciones");
const resultadoTextoEl = document.getElementById("resultado-texto");
const statXpEl = document.getElementById("stat-xp");
const statRachaEl = document.getElementById("stat-racha");

let preguntasDelIntento = [];
let indiceActual = 0;
let aciertos = 0;

if (btnEmpezar) {
  btnEmpezar.addEventListener("click", () => {
    try {
      iniciarExamen();
    } catch (err) {
      console.error("Error al iniciar el examen:", err);
      if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (iniciar): " + err.message);
    }
  });
}

onAuthStateChanged(auth, async (user) => {
  if (!user) return;
  const snap = await getDoc(doc(db, "userPrivate", user.uid));
  if (snap.exists()) {
    statXpEl.textContent = snap.data().xp || 0;
    statRachaEl.textContent = snap.data().rachaActual || 0;
  }
});

function barajar(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function iniciarExamen() {
  preguntasDelIntento = barajar(BANCO_PREGUNTAS).slice(0, PREGUNTAS_POR_INTENTO);
  indiceActual = 0;
  aciertos = 0;
  btnEmpezar.classList.add("oculto");
  panelResultado.classList.add("oculto");
  panelExamen.classList.remove("oculto");
  mostrarPregunta();
}

function mostrarPregunta() {
  try {
    const pregunta = preguntasDelIntento[indiceActual];
    progresoEl.textContent = `Pregunta ${indiceActual + 1} de ${preguntasDelIntento.length} · ${pregunta.materia}`;
    enunciadoEl.textContent = pregunta.enunciado;
    opcionesEl.innerHTML = "";

    pregunta.opciones.forEach((texto, i) => {
      const btn = document.createElement("button");
      btn.className = "opcion-btn";
      btn.textContent = texto;
      btn.addEventListener("click", () => responder(i));
      opcionesEl.appendChild(btn);
    });
  } catch (err) {
    console.error("Error al mostrar la pregunta:", err);
    if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (pregunta): " + err.message);
  }
}

function responder(indiceElegido) {
  try {
    const pregunta = preguntasDelIntento[indiceActual];
    const botones = opcionesEl.querySelectorAll(".opcion-btn");
    botones.forEach((b) => (b.disabled = true));

    if (indiceElegido === pregunta.correcta) {
      aciertos++;
      botones[indiceElegido].classList.add("correcta");
    } else {
      botones[indiceElegido].classList.add("incorrecta");
      botones[pregunta.correcta].classList.add("correcta");
    }

    setTimeout(() => {
      indiceActual++;
      if (indiceActual < preguntasDelIntento.length) {
        mostrarPregunta();
      } else {
        finalizarExamen();
      }
    }, 900);
  } catch (err) {
    console.error("Error al responder:", err);
    if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (responder): " + err.message);
  }
}

function hoyMexico(offsetDias = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDias);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(d);
}

async function actualizarLeaderboards(uid, apodo, puntosGanados) {
  const periodos = obtenerPeriodos();
  const ids = [periodos.doce, periodos.semana, periodos.mes];

  for (const periodId of ids) {
    try {
      await runTransaction(db, async (tx) => {
        const ref = doc(db, "leaderboards", periodId, "entries", uid);
        const snap = await tx.get(ref);
        const puntosPrevios = snap.exists() ? snap.data().puntos : 0;
        tx.set(ref, {
          apodo,
          puntos: Math.min(puntosPrevios + puntosGanados, 100000),
          actualizado: serverTimestamp()
        });
      });
    } catch (err) {
      console.warn(`No se pudo actualizar el ranking de ${periodId}:`, err);
    }
  }
}

async function actualizarStatsPublicas(uid, xpNuevo, rachaActual) {
  try {
    const ref = doc(db, "statsPublicas", uid);
    const snap = await getDoc(ref);
    const previo = snap.exists() ? snap.data() : {};
    const rachaMaxima = Math.max(previo.rachaMaxima || 0, rachaActual);
    await setDoc(ref, {
      xp: xpNuevo,
      rachaMaxima,
      actualizado: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.warn("No se pudieron actualizar las estadísticas públicas:", err);
  }
}

async function finalizarExamen() {
  panelExamen.classList.add("oculto");
  const user = auth.currentUser;
  const total = preguntasDelIntento.length;

  if (!user) {
    resultadoTextoEl.textContent = `Obtuviste ${aciertos} de ${total}.`;
    panelResultado.classList.remove("oculto");
    btnEmpezar.classList.remove("oculto");
    return;
  }

  const hoy = hoyMexico(0);
  const ayer = hoyMexico(-1);

  const privadoRef = doc(db, "userPrivate", user.uid);
  const privadoSnap = await getDoc(privadoRef);
  const previo = privadoSnap.exists() ? privadoSnap.data() : {};

  let nuevaRacha = 1;
  if (previo.ultimoDia === hoy) {
    nuevaRacha = previo.rachaActual || 1;
  } else if (previo.ultimoDia === ayer) {
    nuevaRacha = (previo.rachaActual || 0) + 1;
  }

  const nuevoXp = (previo.xp || 0) + aciertos * 10;
  const materiasUsadas = [...new Set(preguntasDelIntento.map((p) => p.materia))].join(", ");

  try {
    await updateDoc(privadoRef, {
      xp: nuevoXp,
      rachaActual: nuevaRacha,
      ultimoDia: hoy,
      actualizado: serverTimestamp()
    });

    await addDoc(collection(db, "sesionesExamen"), {
      uid: user.uid,
      materia: materiasUsadas,
      aciertos,
      total,
      fecha: serverTimestamp()
    });

    if (aciertos === total) {
      await setDoc(doc(db, "medallas", user.uid), {
        lista: arrayUnion("examenPerfecto"),
        actualizado: serverTimestamp()
      }, { merge: true });
    }

    if (nuevaRacha >= 7) {
      await setDoc(doc(db, "medallas", user.uid), {
        lista: arrayUnion("racha7"),
        actualizado: serverTimestamp()
      }, { merge: true });
    }

    await actualizarStatsPublicas(user.uid, nuevoXp, nuevaRacha);

    const userSnap = await getDoc(doc(db, "users", user.uid));
    const apodoReal = userSnap.exists() ? userSnap.data().apodo : "anonimo";
    await actualizarLeaderboards(user.uid, apodoReal, aciertos * 10);
    await actualizarTabla();

    statXpEl.textContent = nuevoXp;
    statRachaEl.textContent = nuevaRacha;
  } catch (err) {
    console.error("No se pudo guardar el resultado del examen:", err);
    if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (guardar resultado): " + err.message);
  }

  resultadoTextoEl.textContent =
    aciertos === total
      ? `¡Examen perfecto! ${aciertos}/${total}. +${aciertos * 10} XP.`
      : `Obtuviste ${aciertos} de ${total}. +${aciertos * 10} XP.`;
  panelResultado.classList.remove("oculto");
  btnEmpezar.classList.remove("oculto");
  btnEmpezar.textContent = "Practicar de nuevo";
}
