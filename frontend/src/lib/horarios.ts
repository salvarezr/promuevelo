import type { Horario } from "../api/types";

function horaActualHHMM() {
  const ahora = new Date();
  return `${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}`;
}

export function estaAbiertoAhora(horarios: Horario[]) {
  const diaSemana = new Date().getDay();
  const horaActual = horaActualHHMM();
  return horarios.some(
    (h) => h.dia_semana === diaSemana && h.hora_apertura <= horaActual && h.hora_cierre >= horaActual,
  );
}
