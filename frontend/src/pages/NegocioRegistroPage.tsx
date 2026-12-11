import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCategorias, getCiudades } from "../api/catalogo";
import type { Categoria, Ciudad } from "../api/types";
import { useNegocioAuth } from "../context/NegocioAuthContext";
import { extraerMensajeError } from "../lib/errores";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function NegocioRegistroPage() {
  const { registro } = useNegocioAuth();
  const navigate = useNavigate();

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [ciudades, setCiudades] = useState<Ciudad[]>([]);

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ciudadId, setCiudadId] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");

  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    getCategorias().then((cats) => {
      setCategorias(cats);
      if (cats.length > 0) {
        setCategoriaId(cats[0].id);
      }
    });
    getCiudades().then((ciudadesResp) => {
      setCiudades(ciudadesResp);
      if (ciudadesResp.length > 0) {
        setCiudadId(ciudadesResp[0].id);
      }
    });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await registro({
        nombre,
        email,
        password,
        ciudad_id: ciudadId,
        categoria_id: categoriaId,
        telefono: telefono || undefined,
        direccion: direccion || undefined,
      });
      navigate("/panel");
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Publica tu negocio en Promuévelo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nombre">Nombre del negocio</Label>
              <Input id="nombre" required value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Ciudad</Label>
              {ciudades.length > 0 && (
                <Select value={ciudadId} onValueChange={setCiudadId}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{ciudades.find((c) => c.id === ciudadId)?.nombre}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ciudades.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Categoría</Label>
              {categorias.length > 0 && (
                <Select value={categoriaId} onValueChange={setCategoriaId}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{categorias.find((c) => c.id === categoriaId)?.nombre}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categorias.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="telefono">Teléfono (opcional)</Label>
              <Input id="telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="direccion">Dirección (opcional)</Label>
              <Input id="direccion" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" disabled={enviando}>
              {enviando ? "Creando cuenta…" : "Crear cuenta"}
            </Button>

            <p className="text-sm text-muted-foreground">
              ¿Ya tienes cuenta?{" "}
              <Link to="/panel/login" className="text-primary underline underline-offset-2">
                Ingresa aquí
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
