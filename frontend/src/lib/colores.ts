// Paleta de degradados de relleno, usados como placeholder de imagen
// (categorías sin foto, negocios sin banner) hasta que haya una real.
const DEGRADADOS = [
  "from-rose-500 to-orange-400",
  "from-amber-500 to-yellow-400",
  "from-emerald-500 to-teal-400",
  "from-sky-500 to-blue-400",
  "from-indigo-500 to-violet-400",
  "from-fuchsia-500 to-pink-400",
  "from-cyan-500 to-sky-400",
  "from-lime-500 to-green-400",
];

export function degradadoPara(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return DEGRADADOS[hash % DEGRADADOS.length];
}
