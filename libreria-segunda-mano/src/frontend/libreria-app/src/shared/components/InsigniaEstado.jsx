import { Chip } from "@mui/material";

const ESTILOS_ESTADO = {
  "Como nuevo": {
    bgcolor: "#E7F0EB",
    color: "#234235",
    borderColor: "#BFD3C8",
  },
  "Muy buen estado": {
    bgcolor: "#EEF1EA",
    color: "#364B3C",
    borderColor: "#CCD5C4",
  },
  "Buen estado": {
    bgcolor: "#F4EDE2",
    color: "#6C5132",
    borderColor: "#DFD0BA",
  },
  "Leído / Con marcas de uso": {
    bgcolor: "#F5E9E4",
    color: "#8C4A32",
    borderColor: "#E0C4B8",
  },
};

export default function InsigniaEstado({ estado, size = "small" }) {
  const estilo = ESTILOS_ESTADO[estado] ?? ESTILOS_ESTADO["Buen estado"];

  return (
    <Chip
      label={estado}
      size={size}
      variant="outlined"
      sx={{
        bgcolor: estilo.bgcolor,
        color: estilo.color,
        borderColor: estilo.borderColor,
        fontWeight: 600,
        fontSize: size === "small" ? "0.75rem" : "0.84rem",
      }}
    />
  );
}
