import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getBanners } from "../api/banners";
import type { Banner } from "../api/types";
import { degradadoPara } from "@/lib/colores";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const INTERVALO_MS = 5000;

export function PromoSlider() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [indice, setIndice] = useState(0);
  const [enPausa, setEnPausa] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    getBanners().then(setBanners);
  }, []);

  const siguiente = useCallback(() => {
    setIndice((i) => (banners.length === 0 ? 0 : (i + 1) % banners.length));
  }, [banners.length]);

  const anterior = useCallback(() => {
    setIndice((i) => (banners.length === 0 ? 0 : (i - 1 + banners.length) % banners.length));
  }, [banners.length]);

  useEffect(() => {
    if (enPausa || banners.length <= 1) return;
    timerRef.current = setInterval(siguiente, INTERVALO_MS);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [enPausa, siguiente, banners.length]);

  if (banners.length === 0) return null;

  const banner = banners[indice] ?? banners[0];

  return (
    <div
      className="relative w-full overflow-hidden"
      onMouseEnter={() => setEnPausa(true)}
      onMouseLeave={() => setEnPausa(false)}
    >
      <div
        className={cn(
          "flex h-56 flex-col items-center justify-center gap-3 bg-gradient-to-br px-6 text-center text-white transition-colors duration-500 sm:h-72",
          !banner.imagen_url && degradadoPara(banner.id),
        )}
        style={
          banner.imagen_url
            ? { backgroundImage: `url(${banner.imagen_url})`, backgroundSize: "cover", backgroundPosition: "center" }
            : undefined
        }
      >
        <h2 className="text-2xl font-bold drop-shadow-sm sm:text-3xl">{banner.titulo}</h2>
        {banner.subtitulo && <p className="max-w-md text-sm text-white/90 sm:text-base">{banner.subtitulo}</p>}
        <Button asChild variant="secondary" size="sm" className="mt-1">
          <Link to={banner.cta_link}>{banner.cta_texto}</Link>
        </Button>
      </div>

      {banners.length > 1 && (
        <>
          <button
            type="button"
            onClick={anterior}
            aria-label="Anterior"
            className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full bg-black/20 p-1.5 text-white hover:bg-black/40"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={siguiente}
            aria-label="Siguiente"
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-black/20 p-1.5 text-white hover:bg-black/40"
          >
            <ChevronRight className="size-5" />
          </button>

          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setIndice(i)}
                aria-label={`Ir al slide ${i + 1}`}
                className={cn(
                  "size-2 rounded-full bg-white/50 transition-colors",
                  i === indice && "bg-white",
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
