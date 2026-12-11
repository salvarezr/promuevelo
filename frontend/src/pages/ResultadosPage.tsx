import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getCategorias } from "../api/catalogo";
import { buscarNegocios } from "../api/negocios";
import type { Categoria, Negocio } from "../api/types";
import { NegocioCard } from "../components/NegocioCard";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const TODAS_LAS_CATEGORIAS = "todas";

export function ResultadosPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [negocios, setNegocios] = useState<Negocio[]>([]);
  const [cargando, setCargando] = useState(true);

  const q = searchParams.get("q") ?? "";
  const categoriaId = searchParams.get("categoria_id") ?? "";
  const abiertoAhora = searchParams.get("abierto_ahora") === "true";

  useEffect(() => {
    getCategorias().then(setCategorias);
  }, []);

  useEffect(() => {
    setCargando(true);
    buscarNegocios({ categoriaId: categoriaId || undefined, q: q || undefined, abiertoAhora })
      .then(setNegocios)
      .finally(() => setCargando(false));
  }, [q, categoriaId, abiertoAhora]);

  function actualizarParam(clave: string, valor: string) {
    const next = new URLSearchParams(searchParams);
    if (valor) next.set(clave, valor);
    else next.delete(clave);
    setSearchParams(next);
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-12">
      <h1 className="text-3xl font-bold">Buscar negocios</h1>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          className="max-w-56"
          placeholder="Nombre del negocio..."
          defaultValue={q}
          onBlur={(e) => actualizarParam("q", e.target.value)}
        />
        <Select
          value={categoriaId || TODAS_LAS_CATEGORIAS}
          onValueChange={(v) => actualizarParam("categoria_id", v === TODAS_LAS_CATEGORIAS ? "" : v)}
        >
          <SelectTrigger className="w-56">
            <SelectValue>
              {categoriaId ? categorias.find((c) => c.id === categoriaId)?.nombre : "Todas las categorías"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TODAS_LAS_CATEGORIAS}>Todas las categorías</SelectItem>
            {categorias.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={abiertoAhora}
            onCheckedChange={(checked) => actualizarParam("abierto_ahora", checked ? "true" : "")}
          />
          Abierto ahora
        </label>
      </div>

      {cargando ? (
        <p className="text-muted-foreground">Buscando…</p>
      ) : negocios.length === 0 ? (
        <p className="text-muted-foreground">No encontramos negocios con esos filtros.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {negocios.map((n) => (
            <NegocioCard key={n.id} negocio={n} />
          ))}
        </div>
      )}
    </div>
  );
}
