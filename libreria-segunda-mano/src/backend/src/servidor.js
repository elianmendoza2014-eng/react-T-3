import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool, motorBaseDeDatos, inicializarBaseDeDatos } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import librosRoutes from "./routes/libros.routes.js";
import pedidosRoutes from "./routes/pedidos.routes.js";

const app = express();
const PUERTO = Number(process.env.PORT) || 3001;

const origenesPermitidos = [
  process.env.FRONTEND_URL,
  ...(process.env.CORS_ORIGINS ?? "").split(","),
]
  .map((origen) => origen?.trim().replace(/\/+$/, ""))
  .filter(Boolean);

if (origenesPermitidos.length === 0) {
  origenesPermitidos.push("http://localhost:5173", "http://127.0.0.1:5173");
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origenesPermitidos.includes(origin.replace(/\/+$/, ""))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    aplicacion: "El Anaquel — API Librería de Segunda Mano",
    estado: "activo",
    salud: "/api/salud",
  });
});

app.get("/api/salud", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT NOW() AS hora");
    res.json({
      estado: "ok",
      aplicacion: "El Anaquel - Librería de Segunda Mano",
      baseDeDatos: motorBaseDeDatos,
      hora: rows[0].hora,
    });
  } catch (error) {
    res.status(500).json({ estado: "error", mensaje: error.message });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/libros", librosRoutes);
app.use("/api/pedidos", pedidosRoutes);

const iniciarServidor = async () => {
  try {
    if (process.env.AUTO_INICIALIZAR_DB !== "false") {
      await inicializarBaseDeDatos();
    }
    app.listen(PUERTO, "0.0.0.0", () => {
      console.log(`Servidor "El Anaquel" listo en http://0.0.0.0:${PUERTO}`);
      console.log(`Base de datos activa: ${motorBaseDeDatos}`);
      console.log("Orígenes permitidos:", origenesPermitidos.join(", "));
    });
  } catch (error) {
    console.error("Error fatal al iniciar el servidor:", error);
    process.exit(1);
  }
};

iniciarServidor();
