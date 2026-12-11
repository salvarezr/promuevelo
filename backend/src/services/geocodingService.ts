// Geocodificación de direcciones vía Nominatim (OpenStreetMap) — gratis, sin
// API key. Política de uso de Nominatim exige un User-Agent identificable y
// como máximo ~1 solicitud por segundo; acá se llama solo cuando un negocio
// crea o actualiza su dirección (muy poco frecuente), así que no hace falta
// una cola de rate-limiting.
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

export async function geocodificarDireccion(direccion: string, ciudad?: string, region?: string) {
  const partes = [direccion, ciudad, region, "Chile"].filter(Boolean);
  const query = partes.join(", ");

  const url = `${NOMINATIM_URL}?format=json&limit=1&q=${encodeURIComponent(query)}`;

  try {
    const respuesta = await fetch(url, {
      headers: { "User-Agent": "Promuevelo/1.0 (directorio local Constitucion, Chile)" },
    });
    if (!respuesta.ok) return null;

    const resultados = (await respuesta.json()) as { lat: string; lon: string }[];
    if (resultados.length === 0) return null;

    return { latitud: Number(resultados[0].lat), longitud: Number(resultados[0].lon) };
  } catch {
    return null;
  }
}
