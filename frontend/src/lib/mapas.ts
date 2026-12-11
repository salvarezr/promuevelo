// Links directos a apps de navegación a partir de una dirección de texto —
// sin API key ni geocodificación, para que alguien manejando solo toque y
// listo. Cualquier navegador/app que soporte estos esquemas los abre directo.
function direccionCompleta(direccion: string, ciudad?: string) {
  return ciudad ? `${direccion}, ${ciudad}, Chile` : `${direccion}, Chile`;
}

export function urlGoogleMaps(direccion: string, ciudad?: string) {
  const query = encodeURIComponent(direccionCompleta(direccion, ciudad));
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function urlWaze(direccion: string, ciudad?: string) {
  const query = encodeURIComponent(direccionCompleta(direccion, ciudad));
  return `https://waze.com/ul?q=${query}&navigate=yes`;
}

export function urlAppleMaps(direccion: string, ciudad?: string) {
  const query = encodeURIComponent(direccionCompleta(direccion, ciudad));
  return `https://maps.apple.com/?q=${query}`;
}
