// MySQL guarda las columnas @db.Date como medianoche UTC, sin importar la hora
// local del servidor. Estos helpers toman el día calendario LOCAL (hora de Chile)
// y lo construyen como medianoche UTC, que es como Prisma lee de vuelta la fecha
// guardada — así las comparaciones de igualdad con columnas `fecha` calzan siempre.

export function inicioDeHoyUTC() {
  const ahora = new Date();
  return new Date(Date.UTC(ahora.getFullYear(), ahora.getMonth(), ahora.getDate()));
}

export function diaUTC(fecha: Date, offsetDias: number) {
  const copia = new Date(fecha);
  copia.setUTCDate(copia.getUTCDate() + offsetDias);
  return copia;
}
