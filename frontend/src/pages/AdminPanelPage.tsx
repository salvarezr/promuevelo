import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { aprobarNegocio, getNegociosPendientes, getTodasLasCompras } from "../api/admin";
import type { Compra, Negocio } from "../api/types";
import { useAdminAuth } from "../context/AdminAuthContext";
import { formatearCLP } from "../lib/constantes";
import { BannersAdmin } from "../components/admin/BannersAdmin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function AdminPanelPage() {
  const { logout } = useAdminAuth();
  const navigate = useNavigate();
  const [pendientes, setPendientes] = useState<Negocio[]>([]);
  const [compras, setCompras] = useState<Compra[]>([]);
  const [cargando, setCargando] = useState(true);

  function cargar() {
    setCargando(true);
    Promise.all([getNegociosPendientes(), getTodasLasCompras()])
      .then(([n, c]) => {
        setPendientes(n);
        setCompras(c);
      })
      .finally(() => setCargando(false));
  }

  useEffect(cargar, []);

  async function onAprobar(id: string) {
    await aprobarNegocio(id);
    cargar();
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Administración de Promuévelo</h1>
        <Button
          variant="outline"
          onClick={() => {
            logout();
            navigate("/");
          }}
        >
          Salir
        </Button>
      </div>

      {cargando ? (
        <p className="text-muted-foreground">Cargando…</p>
      ) : (
        <>
          <BannersAdmin />

          <Card>
            <CardHeader>
              <CardTitle>Negocios pendientes de verificación</CardTitle>
            </CardHeader>
            <CardContent>
              {pendientes.length === 0 ? (
                <p className="text-muted-foreground">No hay negocios pendientes.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Categoría</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendientes.map((n) => (
                      <TableRow key={n.id}>
                        <TableCell>{n.nombre}</TableCell>
                        <TableCell>{n.email}</TableCell>
                        <TableCell>{n.categoria?.nombre}</TableCell>
                        <TableCell>
                          <Button size="sm" onClick={() => onAprobar(n.id)}>
                            Aprobar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Todas las compras</CardTitle>
            </CardHeader>
            <CardContent>
              {compras.length === 0 ? (
                <p className="text-muted-foreground">Aún no hay compras.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Negocio</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Monto</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {compras.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>{c.negocio?.nombre}</TableCell>
                        <TableCell>{new Date(c.fecha_compra).toLocaleDateString("es-CL")}</TableCell>
                        <TableCell>{formatearCLP(c.monto_total_clp)}</TableCell>
                        <TableCell>{c.estado}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
