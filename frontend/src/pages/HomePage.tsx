import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { getCategorias } from "../api/catalogo";
import { getNovedadesDeHoy } from "../api/negocios";
import type { Categoria, Negocio } from "../api/types";
import { CategoriaCard } from "../components/CategoriaCard";
import { NegocioCard } from "../components/NegocioCard";
import { PromoBanner } from "../components/PromoBanner";
import { PromoSlider } from "../components/PromoSlider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HomePage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [novedades, setNovedades] = useState<Negocio[]>([]);
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getCategorias().then(setCategorias);
    getNovedadesDeHoy().then(setNovedades);
  }, []);

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    navigate(`/buscar?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-12 pb-12">
      <PromoBanner />
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Negocios y servicios de Constitución</h1>
        <p className="text-muted-foreground">
          Encuentra, compara y contacta directo por WhatsApp o redes sociales.
        </p>

        <form onSubmit={buscar} className="flex w-full max-w-md gap-2">
          <Input
            placeholder="Busca por nombre del negocio..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Button type="submit">
            <Search /> Buscar
          </Button>
        </form>
      </div>

      <PromoSlider />

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6">
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Categorías</h2>
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5">
            {categorias.map((c) => (
              <CategoriaCard
                key={c.id}
                id={c.id}
                nombre={c.nombre}
                icono={c.icono}
                onClick={() => navigate(`/buscar?categoria_id=${c.id}`)}
              />
            ))}
          </div>
        </section>

        {novedades.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold">Novedades de hoy</h2>
            <p className="text-muted-foreground">
              Negocios con promoción activa hoy — ideal para ofertas de emprendedores esporádicos.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {novedades.map((n) => (
                <NegocioCard key={n.id} negocio={n} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
