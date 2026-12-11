import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import {
  cancelarSuscripcion,
  crearCompra,
  getFacturacion,
  getMisCompras,
  type Facturacion,
} from "../../api/compras";
import type { Compra, Negocio } from "../../api/types";
import { useNegocioAuth } from "../../context/NegocioAuthContext";
import { formatearCLP } from "../../lib/constantes";
import { extraerMensajeError } from "../../lib/errores";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const PRECIO_MENSUAL = 13_000;
const PRECIO_ANUAL = 130_000;
const PRECIO_POR_DIA = 1_000;

const NOMBRE_PLAN: Record<string, string> = {
  free: "Free",
  mensual: "Mensual",
  anual: "Anual",
  bajo_demanda: "Bajo demanda",
};

export function FacturacionSection({ negocio }: { negocio: Negocio }) {
  const { recargar } = useNegocioAuth();
  const [facturacion, setFacturacion] = useState<Facturacion | null>(null);
  const [compras, setCompras] = useState<Compra[]>([]);
  const [fechasSeleccionadas, setFechasSeleccionadas] = useState<string[]>([]);
  const [nuevaFecha, setNuevaFecha] = useState("");
  const [enviando, setEnviando] = useState<string | null>(null);
  const [cancelando, setCancelando] = useState(false);
  const [error, setError] = useState("");

  function cargarFacturacion() {
    getFacturacion().then(setFacturacion);
  }

  function cargarCompras() {
    getMisCompras().then(setCompras);
  }

  useEffect(() => {
    cargarFacturacion();
    cargarCompras();
  }, []);

  function agregarFecha() {
    if (!nuevaFecha || fechasSeleccionadas.includes(nuevaFecha)) return;
    setFechasSeleccionadas([...fechasSeleccionadas, nuevaFecha].sort());
    setNuevaFecha("");
  }

  function quitarFecha(fecha: string) {
    setFechasSeleccionadas(fechasSeleccionadas.filter((f) => f !== fecha));
  }

  async function contratar(modalidad: "mensual" | "anual" | "bajo_demanda") {
    setError("");
    setEnviando(modalidad);
    try {
      await crearCompra(modalidad, modalidad === "bajo_demanda" ? fechasSeleccionadas : undefined);
      setFechasSeleccionadas([]);
      cargarCompras();
      cargarFacturacion();
      await recargar();
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setEnviando(null);
    }
  }

  async function onCancelar() {
    setCancelando(true);
    try {
      await cancelarSuscripcion();
      cargarFacturacion();
      await recargar();
    } finally {
      setCancelando(false);
    }
  }

  const hoy = new Date().toISOString().slice(0, 10);
  const plan = negocio.plan_actual;
  // Si ya tiene mensual o anual, no tiene sentido ofrecerle días sueltos —
  // ya está destacado todos los días.
  const puedeComprarBajoDemanda = plan === "free" || plan === "bajo_demanda";

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Mi facturación</CardTitle>
          <CardDescription>
            Plan actual: <strong className="text-foreground">{NOMBRE_PLAN[plan]}</strong>
            {facturacion && facturacion.dias_restantes > 0 && (
              <>
                {" "}
                — {facturacion.dias_restantes} día{facturacion.dias_restantes === 1 ? "" : "s"} restante
                {facturacion.dias_restantes === 1 ? "" : "s"} de visibilidad destacada
              </>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {(plan === "free" || plan === "bajo_demanda") && (
              <Button disabled={enviando !== null} onClick={() => contratar("mensual")}>
                {enviando === "mensual" ? "Procesando…" : `Contratar mensual — ${formatearCLP(PRECIO_MENSUAL)} (30 días)`}
              </Button>
            )}
            {plan !== "anual" && (
              <Button disabled={enviando !== null} onClick={() => contratar("anual")}>
                {enviando === "anual"
                  ? "Procesando…"
                  : plan === "mensual"
                    ? `Actualizar a anual — ${formatearCLP(PRECIO_ANUAL)} (365 días)`
                    : `Contratar anual — ${formatearCLP(PRECIO_ANUAL)} (365 días)`}
              </Button>
            )}
            {plan === "anual" && (
              <p className="text-sm text-muted-foreground">Ya tienes el plan con mejor precio por día. </p>
            )}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          {plan !== "free" && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-fit text-destructive hover:text-destructive">
                  Cancelar suscripción
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>¿Cancelar tu suscripción?</DialogTitle>
                  <DialogDescription>
                    Dejarás de estar destacado de inmediato y tu negocio volverá al plan free. Los días
                    pagados que te queden ({facturacion?.dias_restantes ?? 0}) no se reembolsan.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Volver</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button variant="destructive" onClick={onCancelar} disabled={cancelando}>
                      {cancelando ? "Cancelando…" : "Sí, cancelar"}
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </CardContent>
      </Card>

      {puedeComprarBajoDemanda && (
        <Card>
          <CardHeader>
            <CardTitle>Días específicos (bajo demanda)</CardTitle>
            <CardDescription>{formatearCLP(PRECIO_POR_DIA)} por día, sin descuento por volumen.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex gap-2">
              <Input
                type="date"
                className="w-44"
                min={hoy}
                value={nuevaFecha}
                onChange={(e) => setNuevaFecha(e.target.value)}
              />
              <Button type="button" variant="outline" onClick={agregarFecha}>
                Agregar día
              </Button>
            </div>

            {fechasSeleccionadas.length > 0 && (
              <ul className="flex flex-col gap-1.5">
                {fechasSeleccionadas.map((f) => (
                  <li key={f} className="flex items-center justify-between text-sm">
                    <span>{f}</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => quitarFecha(f)}
                      aria-label="Quitar"
                    >
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            <p className="text-sm">
              Total: <strong>{formatearCLP(fechasSeleccionadas.length * PRECIO_POR_DIA)}</strong> por{" "}
              {fechasSeleccionadas.length} día(s)
            </p>

            <Button
              disabled={fechasSeleccionadas.length === 0 || enviando !== null}
              className="self-start"
              onClick={() => contratar("bajo_demanda")}
            >
              {enviando === "bajo_demanda" ? "Procesando…" : "Contratar días seleccionados"}
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Historial de compras</CardTitle>
        </CardHeader>
        <CardContent>
          {compras.length === 0 ? (
            <p className="text-muted-foreground">Aún no tienes compras.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Monto</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Días</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {compras.map((c) => {
                  const activos = c.diasPublicados.filter((d) => d.estado === "activo").length;
                  const vencidos = c.diasPublicados.length - activos;
                  return (
                    <TableRow key={c.id}>
                      <TableCell>{new Date(c.fecha_compra).toLocaleDateString("es-CL")}</TableCell>
                      <TableCell>{formatearCLP(c.monto_total_clp)}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{c.estado}</Badge>
                      </TableCell>
                      <TableCell>
                        {activos} activo(s), {vencidos} vencido(s)
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
