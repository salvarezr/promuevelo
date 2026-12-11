import { Plataforma } from "@prisma/client";

const PLATAFORMAS_VALIDAS = new Set(Object.values(Plataforma));
const HORA_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function esPlataformaValida(valor: unknown): valor is Plataforma {
  return typeof valor === "string" && PLATAFORMAS_VALIDAS.has(valor as Plataforma);
}

export function esDiaSemanaValido(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor >= 0 && valor <= 6;
}

export function esHoraValida(valor: unknown): valor is string {
  return typeof valor === "string" && HORA_REGEX.test(valor);
}
