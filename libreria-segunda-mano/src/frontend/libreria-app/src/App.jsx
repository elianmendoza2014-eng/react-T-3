import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Landing from "./feature/landing/Landing";
import Catalogo from "./feature/catalogo/Catalogo";
import DetalleLibro from "./feature/catalogo/DetalleLibro";
import Carrito from "./feature/carrito/Carrito";
import Login from "./feature/auth/Login";
import Registro from "./feature/auth/Registro";
import RecuperarContrasena from "./feature/auth/RecuperarContrasena";
import Principal from "./feature/main/Principal";
import RutaProtegida from "./shared/components/RutaProtegida";

function ScrollArriba() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollArriba />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/libro/:id" element={<DetalleLibro />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<RecuperarContrasena />} />
        <Route
          path="/principal"
          element={
            <RutaProtegida rolesPermitidos={["admin", "cliente", "usuario"]}>
              <Principal />
            </RutaProtegida>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
