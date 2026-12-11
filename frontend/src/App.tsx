import { BrowserRouter, Route, Routes } from "react-router-dom";
import { NegocioAuthProvider } from "./context/NegocioAuthContext";
import { AdminAuthProvider } from "./context/AdminAuthContext";
import { Navbar } from "./components/Navbar";
import { RutaProtegidaNegocio } from "./components/RutaProtegidaNegocio";
import { RutaProtegidaAdmin } from "./components/RutaProtegidaAdmin";
import { HomePage } from "./pages/HomePage";
import { ResultadosPage } from "./pages/ResultadosPage";
import { FichaNegocioPage } from "./pages/FichaNegocioPage";
import { NegocioLoginPage } from "./pages/NegocioLoginPage";
import { NegocioRegistroPage } from "./pages/NegocioRegistroPage";
import { NegocioPanelPage } from "./pages/NegocioPanelPage";
import { PlanesPage } from "./pages/PlanesPage";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { AdminPanelPage } from "./pages/AdminPanelPage";

function App() {
  return (
    <BrowserRouter>
      <NegocioAuthProvider>
        <AdminAuthProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/buscar" element={<ResultadosPage />} />
            <Route path="/negocio/:id" element={<FichaNegocioPage />} />
            <Route path="/planes" element={<PlanesPage />} />

            <Route path="/panel/login" element={<NegocioLoginPage />} />
            <Route path="/panel/registro" element={<NegocioRegistroPage />} />
            <Route
              path="/panel"
              element={
                <RutaProtegidaNegocio>
                  <NegocioPanelPage />
                </RutaProtegidaNegocio>
              }
            />

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <RutaProtegidaAdmin>
                  <AdminPanelPage />
                </RutaProtegidaAdmin>
              }
            />
          </Routes>
        </AdminAuthProvider>
      </NegocioAuthProvider>
    </BrowserRouter>
  );
}

export default App;
