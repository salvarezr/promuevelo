import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";

// Banner promocional fijo del home. Para cambiar el mensaje o el link,
// edita el texto y el "to" del botón directamente aquí abajo.
export function PromoBanner() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="border-b bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3 text-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 shrink-0" />
          <span>
            ¿Tienes un negocio en Constitución? Publícalo gratis y aparece en los resultados de búsqueda hoy mismo.
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button asChild size="sm" variant="secondary">
            <Link to="/panel/registro">Publicar mi negocio</Link>
          </Button>
          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label="Cerrar"
            className="rounded p-1 hover:bg-primary-foreground/10"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
