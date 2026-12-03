import { Button } from "@mui/material";

export default function ButtonUsage({
  texto,
  tipo = "button",
  variante = "contained",
  color = "primary",
  tamano = "large",
  completo = false,
  icono = null,
  ...resto
}) {
  return (
    <Button
      type={tipo}
      variant={variante}
      color={color}
      size={tamano}
      fullWidth={completo}
      startIcon={icono}
      {...resto}
    >
      {texto}
    </Button>
  );
}
