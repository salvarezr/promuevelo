import { Link } from "react-router-dom";
import { Check, Sparkles } from "lucide-react";
import { useNegocioAuth } from "../context/NegocioAuthContext";
import { formatearCLP } from "../lib/constantes";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Plan {
  nombre: string;
  precio: string;
  detallePrecio: string;
  destacado?: boolean;
  incluye: string[];
  ctaTexto: string;
}

const PLANES: Plan[] = [
  {
    nombre: "Free",
    precio: formatearCLP(0),
    detallePrecio: "siempre",
    incluye: [
      "Ficha básica: nombre, categoría, dirección y teléfono",
      "Aparece en el buscador",
      "Menor prioridad frente a negocios destacados",
    ],
    ctaTexto: "Empezar gratis",
  },
  {
    nombre: "Bajo demanda",
    precio: formatearCLP(1_000),
    detallePrecio: "por día",
    incluye: [
      "Elige exactamente los días que quieres destacarte",
      "Ideal para ferias, eventos o temporadas puntuales",
      "Sin compromiso mensual",
    ],
    ctaTexto: "Elegir días",
  },
  {
    nombre: "Mensual",
    precio: formatearCLP(13_000),
    detallePrecio: "30 días",
    destacado: true,
    incluye: [
      "Destacado continuo por 30 días",
      "Prioridad frente a negocios en plan free",
      "Enlaces externos y horario completo visibles",
    ],
    ctaTexto: "Contratar mensual",
  },
  {
    nombre: "Anual",
    precio: formatearCLP(130_000),
    detallePrecio: "365 días",
    incluye: [
      "El mejor precio por día de todos los planes",
      "Destacado continuo todo el año",
      "Prioridad frente a negocios en plan free",
    ],
    ctaTexto: "Contratar anual",
  },
];

export function PlanesPage() {
  const { negocio } = useNegocioAuth();

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-12">
      <div className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Planes de visibilidad</h1>
        <p className="max-w-xl text-muted-foreground">
          Todos los negocios aparecen gratis en Promuévelo. Los planes pagados te ponen primero en los
          resultados de búsqueda y en la sección "Novedades de hoy".
        </p>
        <Badge variant="secondary" className="text-sm font-normal">
          🎉 Todo negocio nuevo recibe 30 días de prueba gratis del plan destacado al registrarse
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PLANES.map((plan) => (
          <Card key={plan.nombre} className={cn(plan.destacado && "border-primary shadow-md")}>
            <CardHeader>
              {plan.destacado && (
                <Badge className="mb-2 w-fit">
                  <Sparkles className="size-3" /> Más elegido
                </Badge>
              )}
              <CardTitle className="text-lg">{plan.nombre}</CardTitle>
              <CardDescription>
                <span className="text-2xl font-bold text-foreground">{plan.precio}</span>{" "}
                <span className="text-sm">{plan.detallePrecio}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <ul className="flex flex-col gap-2 text-sm">
                {plan.incluye.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Button asChild variant={plan.destacado ? "default" : "outline"} className="w-full">
                {negocio ? (
                  <Link to={plan.nombre === "Free" ? "/panel" : "/panel?tab=facturacion"}>{plan.ctaTexto}</Link>
                ) : (
                  <Link to="/panel/registro">{plan.ctaTexto}</Link>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
