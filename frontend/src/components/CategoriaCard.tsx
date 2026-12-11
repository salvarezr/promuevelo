import { CategoriaIcon } from "./CategoriaIcon";
import { degradadoPara } from "@/lib/colores";
import { cn } from "@/lib/utils";

// Tarjeta de categoría con imagen (placeholder por ahora: degradado + ícono
// grande). Reemplazar por foto real es tan simple como agregar una
// "imagenUrl" por categoría, igual que en PromoSlider.

export function CategoriaCard({
  id,
  nombre,
  icono,
  onClick,
}: {
  id: string;
  nombre: string;
  icono: string;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-2 text-center">
      <div
        className={cn(
          "flex aspect-square w-full items-center justify-center rounded-xl bg-gradient-to-br transition-transform hover:scale-[1.03]",
          degradadoPara(id),
        )}
      >
        <CategoriaIcon icono={icono} size={32} className="text-white drop-shadow-sm" />
      </div>
      <span className="text-sm font-medium">{nombre}</span>
    </button>
  );
}
