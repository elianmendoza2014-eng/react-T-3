import { useState } from "react";
import { Alert, Stack, TextField, Typography, Link as EnlaceMui } from "@mui/material";
import { Link } from "react-router-dom";
import ContenedorAuth from "../../shared/components/ContenedorAuth";
import ButtonUsage from "../../shared/components/ButtonUsage";
import CampoContrasena from "../../shared/components/CampoContrasena";
import { recuperarContrasena } from "../../shared/services/servicioAuth";
import { contrasenaValida } from "../../shared/services/validaciones";

export default function RecuperarContrasena() {
  const [formulario, setFormulario] = useState({
    usuario: "",
    correo: "",
    nuevaContrasena: "",
    confirmar: "",
  });
  const [exito, setExito] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarCambio = (e) => {
    setError("");
    setExito("");
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const coinciden = formulario.nuevaContrasena === formulario.confirmar;
  const formularioValido =
    formulario.usuario.trim().length > 0 &&
    formulario.correo.trim().length > 0 &&
    contrasenaValida(formulario.nuevaContrasena) &&
    coinciden;

  const manejarEnvio = async (e) => {
    e.preventDefault();
    if (!formularioValido) return;
    setCargando(true);
    setError("");
    try {
      const res = await recuperarContrasena({
        usuario: formulario.usuario.trim(),
        correo: formulario.correo.trim(),
        nuevaContrasena: formulario.nuevaContrasena,
      });
      setExito(res.mensaje);
      setFormulario({ usuario: "", correo: "", nuevaContrasena: "", confirmar: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <ContenedorAuth
      titulo="Recuperar contraseña"
      subtitulo="Valida tu usuario y correo registrado para definir una nueva contraseña"
    >
      <form onSubmit={manejarEnvio}>
        <Stack spacing={2.25}>
          {error && <Alert severity="error">{error}</Alert>}
          {exito && <Alert severity="success">{exito}</Alert>}
          <TextField
            label="Usuario"
            name="usuario"
            value={formulario.usuario}
            onChange={manejarCambio}
            required
            fullWidth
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
          <CampoContrasena
            label="Nueva contraseña"
            name="nuevaContrasena"
            value={formulario.nuevaContrasena}
            onChange={manejarCambio}
          />
          <CampoContrasena
            label="Confirmar nueva contraseña"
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
            texto={cargando ? "Actualizando..." : "Actualizar contraseña"}
            tipo="submit"
            completo
            disabled={cargando || !formularioValido}
          />
          <Typography variant="body2" align="center" color="text.secondary">
            <EnlaceMui component={Link} to="/login" color="primary" underline="hover">
              Volver a iniciar sesión
            </EnlaceMui>
          </Typography>
        </Stack>
      </form>
    </ContenedorAuth>
  );
}
