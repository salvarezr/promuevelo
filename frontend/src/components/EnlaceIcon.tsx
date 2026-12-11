import { Globe, Link2 } from "lucide-react";
import { FaAirbnb, FaFacebook, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { SiBookingdotcom } from "react-icons/si";
import type { Plataforma } from "../api/types";

const NOMBRES: Record<Plataforma, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  booking: "Booking",
  airbnb: "Airbnb",
  sitio_web: "Sitio web",
  otro: "Otro enlace",
};

const ICONOS: Record<Plataforma, React.ComponentType<{ size?: number }>> = {
  instagram: FaInstagram,
  facebook: FaFacebook,
  whatsapp: FaWhatsapp,
  booking: SiBookingdotcom,
  airbnb: FaAirbnb,
  sitio_web: Globe,
  otro: Link2,
};

export function EnlaceIcon({ plataforma, size = 18 }: { plataforma: Plataforma; size?: number }) {
  const Icono = ICONOS[plataforma];
  return <Icono size={size} />;
}

export function nombrePlataforma(plataforma: Plataforma) {
  return NOMBRES[plataforma];
}

export const PLATAFORMAS: Plataforma[] = [
  "whatsapp",
  "instagram",
  "facebook",
  "booking",
  "airbnb",
  "sitio_web",
  "otro",
];
