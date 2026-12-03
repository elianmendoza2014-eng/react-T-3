import { createTheme } from "@mui/material/styles";

const FUENTE_SERIF = '"Playfair Display", "Georgia", "Times New Roman", serif';
const FUENTE_SANS = '"Source Sans 3", "Segoe UI", "Helvetica Neue", Arial, sans-serif';

export const PALETA_EDITORIAL = {
  fondoPapel: "#F7F5F0",
  tarjetaBlancoHueso: "#FFFFFF",
  tintaCarbon: "#2C2A29",
  grisPizarra: "#5C5855",
  verdeBosque: "#2D4A3E",
  verdeBosqueOscuro: "#21382E",
  terracotaCuero: "#8C4A32",
  terracotaOscuro: "#6F3824",
  bordeSuave: "#E4DDD1",
  papelSecundario: "#EFECE4",
};

export const tema = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: PALETA_EDITORIAL.verdeBosque,
      dark: PALETA_EDITORIAL.verdeBosqueOscuro,
      light: "#446B5A",
      contrastText: "#F7F5F0",
    },
    secondary: {
      main: PALETA_EDITORIAL.terracotaCuero,
      dark: PALETA_EDITORIAL.terracotaOscuro,
      light: "#AA664C",
      contrastText: "#FFFFFF",
    },
    background: {
      default: PALETA_EDITORIAL.fondoPapel,
      paper: PALETA_EDITORIAL.tarjetaBlancoHueso,
    },
    text: {
      primary: PALETA_EDITORIAL.tintaCarbon,
      secondary: PALETA_EDITORIAL.grisPizarra,
    },
    divider: PALETA_EDITORIAL.bordeSuave,
    success: {
      main: "#2D6A4F",
    },
    warning: {
      main: "#9E6A22",
    },
    error: {
      main: "#9B2C2C",
    },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: FUENTE_SANS,
    h1: {
      fontFamily: FUENTE_SERIF,
      fontWeight: 700,
      letterSpacing: "-0.015em",
      color: PALETA_EDITORIAL.tintaCarbon,
    },
    h2: {
      fontFamily: FUENTE_SERIF,
      fontWeight: 700,
      letterSpacing: "-0.01em",
      color: PALETA_EDITORIAL.tintaCarbon,
    },
    h3: {
      fontFamily: FUENTE_SERIF,
      fontWeight: 600,
      letterSpacing: "-0.01em",
      color: PALETA_EDITORIAL.tintaCarbon,
    },
    h4: {
      fontFamily: FUENTE_SERIF,
      fontWeight: 600,
      color: PALETA_EDITORIAL.tintaCarbon,
    },
    h5: {
      fontFamily: FUENTE_SERIF,
      fontWeight: 600,
      color: PALETA_EDITORIAL.tintaCarbon,
    },
    h6: {
      fontFamily: FUENTE_SERIF,
      fontWeight: 600,
      color: PALETA_EDITORIAL.tintaCarbon,
    },
    subtitle1: {
      fontFamily: FUENTE_SANS,
      fontWeight: 600,
    },
    button: {
      fontFamily: FUENTE_SANS,
      fontWeight: 600,
      textTransform: "none",
      letterSpacing: "0.01em",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: PALETA_EDITORIAL.fondoPapel,
          color: PALETA_EDITORIAL.tintaCarbon,
          fontFeatureSettings: '"kern" 1, "liga" 1',
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: "none",
          border: `1px solid ${PALETA_EDITORIAL.bordeSuave}`,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundColor: PALETA_EDITORIAL.tarjetaBlancoHueso,
          border: `1px solid ${PALETA_EDITORIAL.bordeSuave}`,
          boxShadow: "0 2px 10px rgba(44, 42, 41, 0.04)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          boxShadow: "none",
          "&:hover": {
            boxShadow: "0 2px 8px rgba(45, 74, 62, 0.14)",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: "medium",
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
          "& fieldset": {
            borderColor: "#D6CEC0",
          },
          "&:hover fieldset": {
            borderColor: PALETA_EDITORIAL.verdeBosque,
          },
        },
      },
    },
  },
});
