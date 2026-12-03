import { createContext, useState } from "react";
import * as servicioAuth from "../services/servicioAuth";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuarioActual, setUsuarioActual] = useState(() => servicioAuth.obtenerSesion());

  const iniciarSesion = async (datos) => {
    const sesion = await servicioAuth.iniciarSesion(datos);
    setUsuarioActual(sesion);
    return sesion;
  };

  const registrarUsuario = async (datos) => {
    const sesion = await servicioAuth.registrarUsuario(datos);
    setUsuarioActual(sesion);
    return sesion;
  };

  const cerrarSesion = () => {
    servicioAuth.cerrarSesion();
    setUsuarioActual(null);
  };

  return (
    <AuthContext.Provider value={{ usuarioActual, iniciarSesion, registrarUsuario, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}
