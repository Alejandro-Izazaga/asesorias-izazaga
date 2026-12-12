const inputCompartir = document.getElementById("input-compartir");
const btnCopiar = document.getElementById("btn-copiar");

if (btnCopiar && inputCompartir) {
  btnCopiar.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(inputCompartir.value);
      const textoOriginal = btnCopiar.textContent;
      btnCopiar.textContent = "¡Copiado!";
      setTimeout(() => {
        btnCopiar.textContent = textoOriginal;
      }, 1500);
    } catch (err) {
      inputCompartir.select();
      document.execCommand("copy");
    }
  });
}
