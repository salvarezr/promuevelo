import { useEffect, useState } from "react";
import { getCategorias } from "../../api/catalogo";
import { actualizarFichaPropia } from "../../api/negocios";
import type { Categoria, Negocio } from "../../api/types";
import { useNegocioAuth } from "../../context/NegocioAuthContext";
import { extraerMensajeError } from "../../lib/errores";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function FichaForm({ negocio }: { negocio: Negocio }) {
  const { recargar } = useNegocioAuth();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nombre, setNombre] = useState(negocio.nombre);
  const [descripcion, setDescripcion] = useState(negocio.descripcion ?? "");
  const [direccion, setDireccion] = useState(negocio.direccion ?? "");
  const [telefono, setTelefono] = useState(negocio.telefono ?? "");
  const [categoriaId, setCategoriaId] = useState(negocio.categoria_id);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getCategorias().then(setCategorias);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMensaje("");
    setGuardando(true);
    try {
      await actualizarFichaPropia({
        nombre,
        descripcion,
        direccion,
        telefono,
        categoria_id: categoriaId,
      });
      await recargar();
      setMensaje("Ficha actualizada.");
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Datos del negocio</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" required value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Categoría</Label>
            <Select value={categoriaId} onValueChange={setCategoriaId}>
              <SelectTrigger className="w-full">
                <SelectValue>{categorias.find((c) => c.id === categoriaId)?.nombre}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categorias.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea
              id="descripcion"
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="direccion">Dirección</Label>
            <Input id="direccion" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="telefono">Teléfono</Label>
            <Input id="telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
          {mensaje && <p className="text-sm text-emerald-600 dark:text-emerald-400">{mensaje}</p>}

          <Button type="submit" disabled={guardando} className="self-start">
            {guardando ? "Guardando…" : "Guardar cambios"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
