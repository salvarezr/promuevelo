import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getNegociosParaMapa } from "../api/negocios";
import type { NegocioMapa } from "../api/types";
import { cn } from "@/lib/utils";

// Constitución, Región del Maule, Chile — centro de respaldo si el negocio
// actual no tiene coordenadas.
const CENTRO_CONSTITUCION: [number, number] = [-35.3332, -72.4174];

function crearIcono(destacado: boolean) {
  const color = destacado ? "#f97316" : "#0f172a";
  const tamano = destacado ? 34 : 26;
  return L.divIcon({
    className: "",
    html: `<svg width="${tamano}" height="${tamano}" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="1.5">
      <path d="M12 0C7.6 0 4 3.6 4 8c0 5.4 7 15 8 16 1-1 8-10.6 8-16 0-4.4-3.6-8-8-8z"/>
      <circle cx="12" cy="8" r="3" fill="white"/>
    </svg>`,
    iconSize: [tamano, tamano],
    iconAnchor: [tamano / 2, tamano],
    popupAnchor: [0, -tamano],
  });
}

export function MapaNegocios({
  negocioActualId,
  className,
  scrollWheelZoom = false,
}: {
  negocioActualId?: string;
  className?: string;
  scrollWheelZoom?: boolean;
}) {
  const [negocios, setNegocios] = useState<NegocioMapa[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    getNegociosParaMapa().then(setNegocios);
  }, []);

  if (negocios.length === 0) return null;

  const actual = negocios.find((n) => n.id === negocioActualId);
  const centro: [number, number] = actual ? [actual.latitud, actual.longitud] : CENTRO_CONSTITUCION;

  return (
    <div className={cn("h-72 w-full overflow-hidden rounded-xl border sm:h-80", className)}>
      <MapContainer center={centro} zoom={14} scrollWheelZoom={scrollWheelZoom} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {negocios.map((n) => (
          <Marker
            key={n.id}
            position={[n.latitud, n.longitud]}
            icon={crearIcono(n.id === negocioActualId)}
            eventHandlers={{ click: () => navigate(`/negocio/${n.id}`) }}
          >
            <Popup>
              <strong>{n.nombre}</strong>
              <br />
              {n.categoria?.nombre}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
