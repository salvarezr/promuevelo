import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff, Sparkles, Trash2, Upload } from "lucide-react";
import {
  borrarBanner,
  borrarFoto,
  borrarLogo,
  subirBanner,
  subirFoto,
  subirLogo,
} from "../../api/negocios";
import type { Negocio } from "../../api/types";
import { useNegocioAuth } from "../../context/NegocioAuthContext";
import { extraerMensajeError } from "../../lib/errores";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function useSubidaImagen(subir: (archivo: File) => Promise<unknown>) {
  const { recargar } = useNegocioAuth();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  async function onSeleccionar(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    setError("");
    setEnviando(true);
    try {
      await subir(archivo);
      await recargar();
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return { onSeleccionar, enviando, error };
}

function ImagenConAccion({
  url,
  alto,
  onSubir,
  onQuitar,
  enviando,
  etiqueta,
}: {
  url: string | null;
  alto: string;
  onSubir: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onQuitar: () => void;
  enviando: boolean;
  etiqueta: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-2">
      <div className={`flex ${alto} items-center justify-center overflow-hidden rounded-lg border bg-muted`}>
        {url ? (
          <img src={url} alt={etiqueta} className="h-full w-full object-cover" />
        ) : (
          <ImageOff className="size-6 text-muted-foreground" />
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={onSubir} />
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={enviando}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="size-4" /> {enviando ? "Subiendo…" : url ? `Cambiar ${etiqueta}` : `Subir ${etiqueta}`}
        </Button>
        {url && (
          <Button type="button" variant="outline" size="sm" onClick={onQuitar} disabled={enviando}>
            <Trash2 className="size-4" /> Quitar
          </Button>
        )}
      </div>
    </div>
  );
}

export function FotosForm({ negocio }: { negocio: Negocio }) {
  const { recargar } = useNegocioAuth();
  const logo = useSubidaImagen(subirLogo);
  const banner = useSubidaImagen(subirBanner);
  const foto = useSubidaImagen(subirFoto);
  const fotosInputRef = useRef<HTMLInputElement>(null);
  const [borrandoFotoId, setBorrandoFotoId] = useState<string | null>(null);

  if (negocio.plan_actual === "free") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Logo, banner y fotos</CardTitle>
          <CardDescription>Disponible en planes pagados.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted-foreground">
            Con un plan pagado puedes agregar el logo de tu negocio, una imagen de portada y fotos del
            local para que los visitantes conozcan más antes de contactarte.
          </p>
          <Button asChild size="sm">
            <Link to="/planes">
              <Sparkles className="size-4" /> Ver planes
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  async function onQuitarLogo() {
    await borrarLogo();
    await recargar();
  }

  async function onQuitarBanner() {
    await borrarBanner();
    await recargar();
  }

  async function onBorrarFoto(fotoId: string) {
    setBorrandoFotoId(fotoId);
    try {
      await borrarFoto(fotoId);
      await recargar();
    } finally {
      setBorrandoFotoId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Logo</CardTitle>
          <CardDescription>Se muestra junto al nombre de tu negocio.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-w-40">
            <ImagenConAccion
              url={negocio.logo_url}
              alto="aspect-square"
              onSubir={logo.onSeleccionar}
              onQuitar={onQuitarLogo}
              enviando={logo.enviando}
              etiqueta="logo"
            />
          </div>
          {logo.error && <p className="mt-2 text-sm text-destructive">{logo.error}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Banner</CardTitle>
          <CardDescription>Imagen de portada en tu ficha pública.</CardDescription>
        </CardHeader>
        <CardContent>
          <ImagenConAccion
            url={negocio.banner_url}
            alto="h-40"
            onSubir={banner.onSeleccionar}
            onQuitar={onQuitarBanner}
            enviando={banner.enviando}
            etiqueta="banner"
          />
          {banner.error && <p className="mt-2 text-sm text-destructive">{banner.error}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fotos del local</CardTitle>
          <CardDescription>Agrega todas las fotos que quieras.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {negocio.fotos && negocio.fotos.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {negocio.fotos.map((f) => (
                <div key={f.id} className="group relative aspect-square overflow-hidden rounded-lg border">
                  <img src={f.url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => onBorrarFoto(f.id)}
                    disabled={borrandoFotoId === f.id}
                    aria-label="Quitar foto"
                    className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <input ref={fotosInputRef} type="file" accept="image/*" hidden onChange={foto.onSeleccionar} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            disabled={foto.enviando}
            onClick={() => fotosInputRef.current?.click()}
          >
            <Upload className="size-4" /> {foto.enviando ? "Subiendo…" : "Agregar foto"}
          </Button>
          {foto.error && <p className="text-sm text-destructive">{foto.error}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
