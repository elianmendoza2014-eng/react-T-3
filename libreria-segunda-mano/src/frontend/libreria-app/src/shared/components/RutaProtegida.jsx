import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function RutaProtegida({ rolesPermitidos, children }) {
  const { usuarioActual } = useAuth();

  if (!usuarioActual) return <Navigate to="/login" replace />;
  if (rolesPermitidos && !rolesPermitidos.includes(usuarioActual.rol)) {
    return <Navigate to="/principal" replace />;
  }
  return children;
}
