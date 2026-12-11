import { useSearchParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { Eye, Sparkles } from "lucide-react";
import { useNegocioAuth } from "../context/NegocioAuthContext";
import { FichaForm } from "../components/panel/FichaForm";
import { HorariosForm } from "../components/panel/HorariosForm";
import { EnlacesForm } from "../components/panel/EnlacesForm";
import { FacturacionSection } from "../components/panel/FacturacionSection";
import { FotosForm } from "../components/panel/FotosForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TABS = ["ficha", "horarios", "enlaces", "fotos", "facturacion"];

export function NegocioPanelPage() {
  const { negocio } = useNegocioAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  if (!negocio) return null;

  const tabInicial = TABS.includes(searchParams.get("tab") ?? "") ? searchParams.get("tab")! : "ficha";

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Panel de {negocio.nombre}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Eye className="size-4" />
            {negocio.vistas} {negocio.vistas === 1 ? "vista" : "vistas"} de tu ficha
          </p>
        </div>
        {!negocio.verificado && <Badge variant="secondary">Pendiente de verificación</Badge>}
      </div>

      {negocio.plan_actual === "free" && (
        <div className="flex flex-col items-start gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="size-4 shrink-0 text-primary" />
            <span>
              Tu negocio está en el plan free. Destácate hoy en los resultados de búsqueda con un plan pagado.
            </span>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/planes">Ver planes</Link>
            </Button>
            <Button size="sm" onClick={() => setSearchParams({ tab: "facturacion" })}>
              Actualizar plan
            </Button>
          </div>
        </div>
      )}

      <Tabs value={tabInicial} onValueChange={(tab) => setSearchParams({ tab })}>
        <TabsList>
          <TabsTrigger value="ficha">Ficha</TabsTrigger>
          <TabsTrigger value="horarios">Horarios</TabsTrigger>
          <TabsTrigger value="enlaces">Enlaces</TabsTrigger>
          <TabsTrigger value="fotos">Fotos</TabsTrigger>
          <TabsTrigger value="facturacion">Facturación</TabsTrigger>
        </TabsList>

        <TabsContent value="ficha">
          <FichaForm negocio={negocio} />
        </TabsContent>
        <TabsContent value="horarios">
          <HorariosForm horarios={negocio.horarios ?? []} />
        </TabsContent>
        <TabsContent value="enlaces">
          <EnlacesForm enlaces={negocio.enlaces ?? []} />
        </TabsContent>
        <TabsContent value="fotos">
          <FotosForm negocio={negocio} />
        </TabsContent>
        <TabsContent value="facturacion">
          <FacturacionSection negocio={negocio} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
