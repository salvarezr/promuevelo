export type Plataforma = "instagram" | "facebook" | "whatsapp" | "booking" | "airbnb" | "sitio_web" | "otro";

export type PlanActual = "free" | "mensual" | "anual" | "bajo_demanda";

export interface Ciudad {
  id: string;
  nombre: string;
  region: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  icono: string;
}

export interface Horario {
  id: string;
  dia_semana: number;
  hora_apertura: string;
  hora_cierre: string;
}

export interface EnlaceNegocio {
  id: string;
  plataforma: Plataforma;
  url: string;
}

export interface DiaPublicado {
  id: string;
  fecha: string;
  estado: "activo" | "vencido";
}

export interface FotoNegocio {
  id: string;
  url: string;
  creado_en: string;
}

export interface Negocio {
  id: string;
  nombre: string;
  descripcion: string | null;
  direccion: string | null;
  email: string;
  telefono: string | null;
  verificado: boolean;
  plan_actual: PlanActual;
  vistas: number;
  logo_url: string | null;
  banner_url: string | null;
  latitud: number | null;
  longitud: number | null;
  creado_en: string;
  ciudad_id: string;
  categoria_id: string;
  ciudad?: Ciudad;
  categoria?: Categoria;
  horarios?: Horario[];
  enlaces?: EnlaceNegocio[];
  diasPublicados?: DiaPublicado[];
  fotos?: FotoNegocio[];
}

export interface NegocioMapa {
  id: string;
  nombre: string;
  latitud: number;
  longitud: number;
  categoria: { nombre: string; icono: string } | null;
}

export interface Banner {
  id: string;
  titulo: string;
  subtitulo: string | null;
  imagen_url: string | null;
  cta_texto: string;
  cta_link: string;
  orden: number;
  activo: boolean;
  creado_en: string;
}

export interface Compra {
  id: string;
  negocio_id: string;
  monto_total_clp: number;
  pasarela: string | null;
  estado: "pendiente" | "pagada" | "fallida" | "cortesia";
  fecha_compra: string;
  diasPublicados: DiaPublicado[];
  negocio?: { id: string; nombre: string; email: string };
}
