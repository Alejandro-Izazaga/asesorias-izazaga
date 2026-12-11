import { auth, db } from "./firebase-init.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const inputEdad = document.getElementById("input-edad");
const selectNivel = document.getElementById("select-nivel");
const checkConsentimiento = document.getElementById("check-consentimiento");
const estadoEl = document.getElementById("estado-perfil");
const btnGuardar = document.getElementById("btn-guardar-perfil");

function edadValida() {
  const edad = Number(inputEdad.value);
  return Number.isInteger(edad) && edad >= 5 && edad <= 99;
}

function revisarFormulario() {
  btnGuardar.disabled = !(edadValida() && checkConsentimiento.checked);
}

inputEdad.addEventListener("input", revisarFormulario);
checkConsentimiento.addEventListener("change", revisarFormulario);

btnGuardar.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user || !edadValida() || !checkConsentimiento.checked) return;

  btnGuardar.disabled = true;
  estadoEl.textContent = "Guardando…";
  estadoEl.className = "estado-apodo";

  const datos = {
    edad: Number(inputEdad.value),
    consentimientoEstadistico: true,
    actualizado: serverTimestamp()
  };

  if (selectNivel.value) {
    datos.nivelAcademico = selectNivel.value;
  }

  try {
    await setDoc(doc(db, "userPrivate", user.uid), datos);
    location.reload(); // auth.js detectará userPrivate y mostrará vista-app
  } catch (err) {
    console.error("No se pudo guardar el perfil:", err);
    estadoEl.textContent = "No se pudo guardar. Intenta de nuevo.";
    estadoEl.className = "estado-apodo error";
    btnGuardar.disabled = false;
  }
});
