import { Link, useNavigate } from "react-router-dom";
import { useNegocioAuth } from "../context/NegocioAuthContext";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { negocio, logout } = useNegocioAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link to="/">
          <img src="/logo-promuevelo.png" alt="Promuévelo" className="h-9 w-auto" />
        </Link>
        <nav className="flex items-center gap-2">
          <Button asChild>
            <Link to="/planes">Planes</Link>
          </Button>
          {negocio ? (
            <>
              <Button asChild variant="outline">
                <Link to="/panel">Mi panel</Link>
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                Salir
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="outline">
                <Link to="/panel/login">Ingresar mi negocio</Link>
              </Button>
              <Button asChild>
                <Link to="/panel/registro">Publicar mi negocio</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
