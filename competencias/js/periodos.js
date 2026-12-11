function obtenerFechaHoraMexico() {
  const ahora = new Date();
  const fecha = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(ahora);
  const hora = parseInt(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Mexico_City", hour: "numeric", hourCycle: "h23" }).format(ahora),
    10
  );
  return { fecha, hora };
}

function semanaIso(fechaStr) {
  const d = new Date(fechaStr + "T00:00:00Z");
  const dia = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dia + 3);
  const primerJueves = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const semana = 1 + Math.round(
    ((d - primerJueves) / 86400000 - 3 + ((primerJueves.getUTCDay() + 6) % 7)) / 7
  );
  return `${d.getUTCFullYear()}-W${String(semana).padStart(2, "0")}`;
}

export function obtenerPeriodos() {
  const { fecha, hora } = obtenerFechaHoraMexico();
  return {
    doce: `${fecha}-${hora < 12 ? "AM" : "PM"}`,
    semana: semanaIso(fecha),
    mes: fecha.slice(0, 7)
  };
}
