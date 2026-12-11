import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { actualizarEnlacesPropios } from "../../api/negocios";
import type { EnlaceNegocio, Plataforma } from "../../api/types";
import { PLATAFORMAS, nombrePlataforma } from "../EnlaceIcon";
import { extraerMensajeError } from "../../lib/errores";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type FilaEnlace = { plataforma: Plataforma; url: string };

export function EnlacesForm({ enlaces }: { enlaces: EnlaceNegocio[] }) {
  const [filas, setFilas] = useState<FilaEnlace[]>(
    enlaces.map((e) => ({ plataforma: e.plataforma, url: e.url })),
  );
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  function agregarFila() {
    setFilas([...filas, { plataforma: "whatsapp", url: "" }]);
  }

  function actualizarFila(i: number, cambios: Partial<FilaEnlace>) {
    setFilas(filas.map((f, idx) => (idx === i ? { ...f, ...cambios } : f)));
  }

  function quitarFila(i: number) {
    setFilas(filas.filter((_, idx) => idx !== i));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMensaje("");
    setGuardando(true);
    try {
      await actualizarEnlacesPropios(filas);
      setMensaje("Enlaces actualizados.");
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Enlaces externos</CardTitle>
        <CardDescription>WhatsApp, Instagram, Booking, Airbnb, sitio web u otro enlace.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          {filas.map((fila, i) => (
            <div key={i} className="flex items-center gap-2">
              <Select
                value={fila.plataforma}
                onValueChange={(v) => actualizarFila(i, { plataforma: v as Plataforma })}
              >
                <SelectTrigger className="w-36">
                  <SelectValue>{nombrePlataforma(fila.plataforma)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {PLATAFORMAS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {nombrePlataforma(p)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="url"
                placeholder="https://..."
                required
                className="flex-1"
                value={fila.url}
                onChange={(e) => actualizarFila(i, { url: e.target.value })}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => quitarFila(i)}
                aria-label="Quitar"
              >
                <Trash2 />
              </Button>
            </div>
          ))}

          <Button type="button" variant="outline" onClick={agregarFila} className="self-start">
            <Plus /> Agregar enlace
          </Button>

          {error && <p className="text-sm text-destructive">{error}</p>}
          {mensaje && <p className="text-sm text-emerald-600 dark:text-emerald-400">{mensaje}</p>}

          <Button type="submit" disabled={guardando} className="self-start">
            {guardando ? "Guardando…" : "Guardar enlaces"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
