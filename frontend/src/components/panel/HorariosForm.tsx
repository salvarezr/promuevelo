import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { actualizarHorariosPropios } from "../../api/negocios";
import type { Horario } from "../../api/types";
import { DIAS_SEMANA } from "../../lib/constantes";
import { extraerMensajeError } from "../../lib/errores";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type FilaHorario = { dia_semana: number; hora_apertura: string; hora_cierre: string };

function aFilas(horarios: Horario[]): FilaHorario[] {
  return horarios.map((h) => ({
    dia_semana: h.dia_semana,
    hora_apertura: h.hora_apertura,
    hora_cierre: h.hora_cierre,
  }));
}

export function HorariosForm({ horarios }: { horarios: Horario[] }) {
  const [filas, setFilas] = useState<FilaHorario[]>(aFilas(horarios));
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  function agregarFila() {
    setFilas([...filas, { dia_semana: 1, hora_apertura: "09:00", hora_cierre: "18:00" }]);
  }

  function actualizarFila(i: number, cambios: Partial<FilaHorario>) {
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
      await actualizarHorariosPropios(filas);
      setMensaje("Horarios actualizados.");
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Horario de atención</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          {filas.map((fila, i) => (
            <div key={i} className="flex items-center gap-2">
              <Select
                value={String(fila.dia_semana)}
                onValueChange={(v) => actualizarFila(i, { dia_semana: Number(v) })}
              >
                <SelectTrigger className="w-36">
                  <SelectValue>{DIAS_SEMANA[fila.dia_semana]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {DIAS_SEMANA.map((d, idx) => (
                    <SelectItem key={idx} value={String(idx)}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="time"
                className="w-32"
                value={fila.hora_apertura}
                onChange={(e) => actualizarFila(i, { hora_apertura: e.target.value })}
              />
              <span className="text-muted-foreground">a</span>
              <Input
                type="time"
                className="w-32"
                value={fila.hora_cierre}
                onChange={(e) => actualizarFila(i, { hora_cierre: e.target.value })}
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
            <Plus /> Agregar día
          </Button>

          {error && <p className="text-sm text-destructive">{error}</p>}
          {mensaje && <p className="text-sm text-emerald-600 dark:text-emerald-400">{mensaje}</p>}

          <Button type="submit" disabled={guardando} className="self-start">
            {guardando ? "Guardando…" : "Guardar horarios"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
