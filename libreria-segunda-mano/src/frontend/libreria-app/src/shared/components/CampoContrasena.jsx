import { useState } from "react";
import { Box, IconButton, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { reglasContrasena, contrasenaValida } from "../services/validaciones";

export default function CampoContrasena({
  label = "Contraseña",
  name = "contrasena",
  value,
  onChange,
  mostrarReglas = true,
  ...resto
}) {
  const [verContrasena, setVerContrasena] = useState(false);
  const escribiendo = value.length > 0;

  return (
    <Stack spacing={1}>
      <TextField
        label={label}
        name={name}
        type={verContrasena ? "text" : "password"}
        value={value}
        onChange={onChange}
        required
        fullWidth
        error={mostrarReglas && escribiendo && !contrasenaValida(value)}
        slotProps={{
          htmlInput: { maxLength: 72 },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  edge="end"
                  aria-label="Mostrar u ocultar contraseña"
                  onClick={() => setVerContrasena(!verContrasena)}
                >
                  {verContrasena ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
        {...resto}
      />
      {mostrarReglas && escribiendo && (
        <Stack spacing={0.5}>
          {reglasContrasena.map((regla) => {
            const cumple = regla.cumple(value);
            return (
              <Box key={regla.id} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {cumple ? (
                  <CheckCircleIcon fontSize="small" color="success" />
                ) : (
                  <CancelIcon fontSize="small" color="error" />
                )}
                <Typography variant="body2" color={cumple ? "success.main" : "error.main"}>
                  {regla.texto}
                </Typography>
              </Box>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
