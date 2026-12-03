import { Box, Card, CardContent, Typography } from "@mui/material";

export default function TarjetaResumen({ icono, titulo, valor, color = "primary" }) {
  return (
    <Card sx={{ borderTop: "3px solid", borderTopColor: `${color}.main` }}>
      <CardContent sx={{ display: "flex", alignItems: "center", gap: 2.25, py: 2.5 }}>
        <Box
          sx={{
            color: `${color}.main`,
            bgcolor: color === "secondary" ? "rgba(140, 74, 50, 0.09)" : "rgba(45, 74, 62, 0.09)",
            width: 54,
            height: 54,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {icono}
        </Box>
        <Box>
          <Typography variant="h4" className="precio-tabular" sx={{ lineHeight: 1.1 }}>
            {valor}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
            {titulo}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
