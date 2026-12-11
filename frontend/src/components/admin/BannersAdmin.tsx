import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImageOff, Pencil, Plus, Trash2, Upload } from "lucide-react";
import {
  actualizarBanner,
  crearBanner,
  eliminarBanner,
  getBannersAdmin,
  moverBanner,
  subirImagenBanner,
} from "../../api/banners";
import type { Banner } from "../../api/types";
import { extraerMensajeError } from "../../lib/errores";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface FormState {
  titulo: string;
  subtitulo: string;
  cta_texto: string;
  cta_link: string;
}

const FORM_VACIO: FormState = { titulo: "", subtitulo: "", cta_texto: "", cta_link: "" };

export function BannersAdmin() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [cargando, setCargando] = useState(true);
  const [dialogAbierto, setDialogAbierto] = useState(false);
  const [editando, setEditando] = useState<Banner | null>(null);
  const [form, setForm] = useState<FormState>(FORM_VACIO);
  const [archivoNuevo, setArchivoNuevo] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  function cargar() {
    setCargando(true);
    getBannersAdmin()
      .then(setBanners)
      .finally(() => setCargando(false));
  }

  useEffect(cargar, []);

  function abrirNuevo() {
    setEditando(null);
    setForm(FORM_VACIO);
    setArchivoNuevo(null);
    setError("");
    setDialogAbierto(true);
  }

  function abrirEditar(banner: Banner) {
    setEditando(banner);
    setForm({
      titulo: banner.titulo,
      subtitulo: banner.subtitulo ?? "",
      cta_texto: banner.cta_texto,
      cta_link: banner.cta_link,
    });
    setArchivoNuevo(null);
    setError("");
    setDialogAbierto(true);
  }

  async function onGuardar() {
    if (!form.titulo || !form.cta_texto || !form.cta_link) {
      setError("Título, texto del botón y link son obligatorios.");
      return;
    }
    setGuardando(true);
    setError("");
    try {
      const datos = {
        titulo: form.titulo,
        subtitulo: form.subtitulo || undefined,
        cta_texto: form.cta_texto,
        cta_link: form.cta_link,
      };
      const banner = editando ? await actualizarBanner(editando.id, datos) : await crearBanner(datos);
      if (archivoNuevo) {
        await subirImagenBanner(banner.id, archivoNuevo);
      }
      setDialogAbierto(false);
      cargar();
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setGuardando(false);
    }
  }

  async function onToggleActivo(banner: Banner) {
    await actualizarBanner(banner.id, { activo: !banner.activo });
    cargar();
  }

  async function onMover(id: string, direccion: "arriba" | "abajo") {
    await moverBanner(id, direccion);
    cargar();
  }

  async function onEliminar(id: string) {
    await eliminarBanner(id);
    cargar();
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Banners del home</CardTitle>
          <CardDescription>El slider promocional que se ve en la portada.</CardDescription>
        </div>
        <Dialog open={dialogAbierto} onOpenChange={setDialogAbierto}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={abrirNuevo}>
              <Plus className="size-4" /> Agregar banner
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editando ? "Editar banner" : "Nuevo banner"}</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="titulo">Título</Label>
                <Input
                  id="titulo"
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="subtitulo">Subtítulo (opcional)</Label>
                <Textarea
                  id="subtitulo"
                  rows={2}
                  value={form.subtitulo}
                  onChange={(e) => setForm({ ...form, subtitulo: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cta_texto">Texto del botón</Label>
                <Input
                  id="cta_texto"
                  value={form.cta_texto}
                  onChange={(e) => setForm({ ...form, cta_texto: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cta_link">Link (ej. /planes)</Label>
                <Input
                  id="cta_link"
                  value={form.cta_link}
                  onChange={(e) => setForm({ ...form, cta_link: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Imagen (opcional, si no hay se usa un color de relleno)</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => setArchivoNuevo(e.target.files?.[0] ?? null)}
                />
                <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="size-4" /> {archivoNuevo ? archivoNuevo.name : "Elegir imagen"}
                </Button>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancelar</Button>
              </DialogClose>
              <Button onClick={onGuardar} disabled={guardando}>
                {guardando ? "Guardando…" : "Guardar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {cargando ? (
          <p className="text-muted-foreground">Cargando…</p>
        ) : banners.length === 0 ? (
          <p className="text-muted-foreground">Aún no hay banners. El slider no se muestra en el home hasta que agregues uno.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {banners.map((banner, i) => (
              <div key={banner.id} className="flex items-center gap-3 rounded-lg border p-3">
                <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                  {banner.imagen_url ? (
                    <img src={banner.imagen_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <ImageOff className="size-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{banner.titulo}</p>
                  <p className="text-xs text-muted-foreground">
                    {banner.cta_texto} → {banner.cta_link}
                  </p>
                </div>
                <Badge variant={banner.activo ? "secondary" : "outline"}>
                  {banner.activo ? "Activo" : "Inactivo"}
                </Badge>
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Checkbox checked={banner.activo} onCheckedChange={() => onToggleActivo(banner)} />
                  mostrar
                </label>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={i === 0}
                    onClick={() => onMover(banner.id, "arriba")}
                    aria-label="Subir"
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={i === banners.length - 1}
                    onClick={() => onMover(banner.id, "abajo")}
                    aria-label="Bajar"
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => abrirEditar(banner)} aria-label="Editar">
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => onEliminar(banner.id)} aria-label="Eliminar">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
