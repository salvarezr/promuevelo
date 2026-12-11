import { Link } from "react-router-dom";
import { MapPin, Sparkles } from "lucide-react";
import type { Negocio } from "../api/types";
import { CategoriaIcon } from "./CategoriaIcon";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { estaAbiertoAhora } from "../lib/horarios";
import { degradadoPara } from "@/lib/colores";
import { cn } from "@/lib/utils";

export function NegocioCard({ negocio }: { negocio: Negocio }) {
  const destacado = (negocio.diasPublicados?.length ?? 0) > 0;
  const tieneHorarios = (negocio.horarios?.length ?? 0) > 0;
  // Fase 4: el plan free no muestra el indicador de abierto/cerrado.
  const mostrarEstadoHorario = negocio.plan_actual !== "free" && tieneHorarios;
  const abierto = mostrarEstadoHorario && estaAbiertoAhora(negocio.horarios ?? []);
  const imagen = negocio.banner_url ?? negocio.logo_url;

  return (
    <Link to={`/negocio/${negocio.id}`}>
      <Card
        className={cn(
          "h-full overflow-hidden py-0 transition-shadow hover:shadow-md",
          destacado && "ring-1 ring-primary/40",
        )}
      >
        <div
          className={cn(
            "flex h-28 items-center justify-center bg-gradient-to-br",
            !imagen && degradadoPara(negocio.categoria_id),
          )}
        >
          {imagen ? (
            <img src={imagen} alt="" className="h-full w-full object-cover" />
          ) : (
            <CategoriaIcon icono={negocio.categoria?.icono ?? ""} size={32} className="text-white" />
          )}
        </div>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CategoriaIcon icono={negocio.categoria?.icono ?? ""} size={18} className="text-primary" />
            {destacado && (
              <Badge>
                <Sparkles className="size-3" /> Destacado hoy
              </Badge>
            )}
          </div>
          <CardTitle className="text-base">{negocio.nombre}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 pb-4">
          <p className="text-sm text-muted-foreground">{negocio.categoria?.nombre}</p>
          {negocio.direccion && (
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5" /> {negocio.direccion}
            </p>
          )}
          {mostrarEstadoHorario && (
            <Badge variant={abierto ? "secondary" : "outline"} className="mt-1 w-fit">
              {abierto ? "Abierto ahora" : "Cerrado"}
            </Badge>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
