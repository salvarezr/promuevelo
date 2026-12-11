import {
  BedDouble,
  Car,
  Dumbbell,
  HeartPulse,
  Scissors,
  ShoppingBag,
  Sparkles,
  Store,
  Tent,
  Utensils,
  Wrench,
  type LucideProps,
} from "lucide-react";

const ICONOS: Record<string, React.ComponentType<LucideProps>> = {
  utensils: Utensils,
  "bed-double": BedDouble,
  scissors: Scissors,
  "heart-pulse": HeartPulse,
  wrench: Wrench,
  "shopping-bag": ShoppingBag,
  dumbbell: Dumbbell,
  car: Car,
  tent: Tent,
  sparkles: Sparkles,
};

export function CategoriaIcon({ icono, ...props }: { icono: string } & LucideProps) {
  const Icono = ICONOS[icono] ?? Store;
  return <Icono {...props} />;
}
