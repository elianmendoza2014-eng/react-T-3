import { useState } from "react";
import { Alert, Stack, TextField, Typography, Link as EnlaceMui } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import ContenedorAuth from "../../shared/components/ContenedorAuth";
import ButtonUsage from "../../shared/components/ButtonUsage";
import CampoContrasena from "../../shared/components/CampoContrasena";
import { useAuth } from "../../shared/hooks/useAuth";
import { contrasenaValida } from "../../shared/services/validaciones";

export default function Registro() {
  const { registrarUsuario } = useAuth();
  const navegar = useNavigate();
  const [formulario, setFormulario] = useState({
    usuario: "",
    correo: "",
    contrasena: "",
    confirmar: "",
  });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarCambio = (e) => {
    setError("");
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const coinciden = formulario.contrasena === formulario.confirmar;
  const formularioValido =
    formulario.usuario.trim().length >= 3 &&
    formulario.correo.trim().length > 0 &&
    contrasenaValida(formulario.contrasena) &&
    coinciden;

  const manejarEnvio = async (e) => {
    e.preventDefault();
    if (!formularioValido) return;
    setError("");
    setCargando(true);
    try {
      await registrarUsuario({
        usuario: formulario.usuario.trim(),
        correo: formulario.correo.trim(),
        contrasena: formulario.contrasena,
      });
      navegar("/principal");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <ContenedorAuth
      titulo="Crear cuenta"
      subtitulo="Regístrate en El Anaquel para reservar ejemplares y consultar tu historial"
    >
      <form onSubmit={manejarEnvio}>
        <Stack spacing={2.25}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Nombre de usuario"
            name="usuario"
            value={formulario.usuario}
            onChange={manejarCambio}
            required
            fullWidth
            helperText="Mínimo 3 caracteres"
          />
          <TextField
            label="Correo electrónico"
            name="correo"
            type="email"
            value={formulario.correo}
            onChange={manejarCambio}
            required
            fullWidth
          />
          <CampoContrasena value={formulario.contrasena} onChange={manejarCambio} />
          <CampoContrasena
            label="Confirmar contraseña"
            name="confirmar"
            value={formulario.confirmar}
            onChange={manejarCambio}
            mostrarReglas={false}
            error={formulario.confirmar.length > 0 && !coinciden}
            helperText={
              formulario.confirmar.length > 0 && !coinciden ? "Las contraseñas no coinciden" : ""
            }
          />
          <ButtonUsage
            texto={cargando ? "Creando cuenta..." : "Registrarme"}
            tipo="submit"
            completo
            disabled={cargando || !formularioValido}
          />
          <Typography variant="body2" align="center" color="text.secondary">
            ¿Ya tienes cuenta?{" "}
            <EnlaceMui component={Link} to="/login" color="primary" underline="hover" sx={{ fontWeight: 600 }}>
              Inicia sesión
            </EnlaceMui>
          </Typography>
        </Stack>
      </form>
    </ContenedorAuth>
  );
}
