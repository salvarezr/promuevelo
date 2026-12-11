import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { MapPin, Phone, Sparkles } from "lucide-react";
import { SiWaze, SiGooglemaps, SiApple } from "react-icons/si";
import { getFichaPublica } from "../api/negocios";
import type { Negocio } from "../api/types";
import { CategoriaIcon } from "../components/CategoriaIcon";
import { EnlaceIcon, nombrePlataforma } from "../components/EnlaceIcon";
import { estaAbiertoAhora } from "../lib/horarios";
import { DIAS_SEMANA } from "../lib/constantes";
import { urlAppleMaps, urlGoogleMaps, urlWaze } from "../lib/mapas";
import { MapaNegocios } from "../components/MapaNegocios";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function FichaNegocioPage() {
  const { id } = useParams<{ id: string }>();
  const [negocio, setNegocio] = useState<Negocio | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    getFichaPublica(id)
      .then(setNegocio)
      .catch(() => setError(true));
  }, [id]);

  if (error) return <div className="mx-auto max-w-2xl px-6 py-12">No encontramos este negocio.</div>;
  if (!negocio) return <div className="mx-auto max-w-2xl px-6 py-12">Cargando…</div>;

  const destacado = (negocio.diasPublicados?.length ?? 0) > 0;
  const tieneHorarios = (negocio.horarios?.length ?? 0) > 0;
  // Fase 4: el plan free no muestra el indicador de abierto/cerrado.
  const mostrarEstadoHorario = negocio.plan_actual !== "free" && tieneHorarios;
  const abierto = mostrarEstadoHorario && estaAbiertoAhora(negocio.horarios ?? []);

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-8 px-6 py-8 lg:flex-row lg:items-start lg:gap-8 lg:px-10">
      {/* Columna izquierda: contenido de la ficha */}
      <div className="flex flex-1 flex-col gap-6">
        {negocio.banner_url && (
          <img
            src={negocio.banner_url}
            alt=""
            className="h-48 w-full rounded-xl object-cover sm:h-64"
          />
        )}

        <div className="flex flex-wrap items-center gap-2">
          {negocio.logo_url && (
            <img
              src={negocio.logo_url}
              alt={`Logo de ${negocio.nombre}`}
              className="size-10 rounded-full border object-cover"
            />
          )}
          <CategoriaIcon icono={negocio.categoria?.icono ?? ""} size={26} className="text-primary" />
          <span className="text-muted-foreground">{negocio.categoria?.nombre}</span>
          {destacado && (
            <Badge>
              <Sparkles className="size-3" /> Destacado hoy
            </Badge>
          )}
          {mostrarEstadoHorario && (
            <Badge variant={abierto ? "secondary" : "outline"}>{abierto ? "Abierto ahora" : "Cerrado"}</Badge>
          )}
        </div>

        <h1 className="text-3xl font-bold">{negocio.nombre}</h1>

        {negocio.descripcion && <p>{negocio.descripcion}</p>}

        <div className="flex flex-col gap-1.5">
          {negocio.direccion && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="size-4" /> {negocio.direccion}
            </p>
          )}
          {negocio.telefono && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Phone className="size-4" /> {negocio.telefono}
            </p>
          )}
        </div>

        {negocio.direccion && (
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <a
                href={urlWaze(negocio.direccion, negocio.ciudad?.nombre)}
                target="_blank"
                rel="noreferrer"
              >
                <SiWaze /> Cómo llegar en Waze
              </a>
            </Button>
            <Button asChild variant="outline">
              <a
                href={urlGoogleMaps(negocio.direccion, negocio.ciudad?.nombre)}
                target="_blank"
                rel="noreferrer"
              >
                <SiGooglemaps /> Cómo llegar en Google Maps
              </a>
            </Button>
            <Button asChild variant="outline">
              <a
                href={urlAppleMaps(negocio.direccion, negocio.ciudad?.nombre)}
                target="_blank"
                rel="noreferrer"
              >
                <SiApple /> Cómo llegar en Apple Maps
              </a>
            </Button>
          </div>
        )}

        {/* En mobile/tablet el mapa va inline; en desktop se muestra fijo a la derecha */}
        <MapaNegocios negocioActualId={negocio.id} className="lg:hidden" />

        {negocio.horarios && negocio.horarios.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Horario de atención</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {negocio.horarios
                .slice()
                .sort((a, b) => a.dia_semana - b.dia_semana)
                .map((h) => (
                  <div key={h.id} className="flex justify-between text-sm">
                    <span>{DIAS_SEMANA[h.dia_semana]}</span>
                    <span className="text-muted-foreground">
                      {h.hora_apertura} – {h.hora_cierre}
                    </span>
                  </div>
                ))}
            </CardContent>
          </Card>
        )}

        {negocio.enlaces && negocio.enlaces.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {negocio.enlaces.map((e) => (
              <Button key={e.id} asChild variant="outline">
                <a href={e.url} target="_blank" rel="noreferrer">
                  <EnlaceIcon plataforma={e.plataforma} />
                  {nombrePlataforma(e.plataforma)}
                </a>
              </Button>
            ))}
          </div>
        )}

        {negocio.fotos && negocio.fotos.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {negocio.fotos.map((f) => (
              <img key={f.id} src={f.url} alt="" className="aspect-square rounded-lg border object-cover" />
            ))}
          </div>
        )}
      </div>

      {/* Columna derecha: mapa fijo, estilo Airbnb (solo desktop) */}
      <div className="hidden lg:sticky lg:top-6 lg:block lg:w-[45%] lg:shrink-0">
        <MapaNegocios
          negocioActualId={negocio.id}
          scrollWheelZoom
          className="lg:h-[calc(100vh-3rem)] rounded-2xl"
        />
      </div>
    </div>
  );
}
