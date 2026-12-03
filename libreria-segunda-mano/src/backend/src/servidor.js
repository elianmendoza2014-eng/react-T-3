import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool, motorBaseDeDatos } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import librosRoutes from "./routes/libros.routes.js";
import pedidosRoutes from "./routes/pedidos.routes.js";

const app = express();
const PUERTO = process.env.PORT ?? 3001;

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
      if (!origin || origenesPermitidos.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json());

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

app.listen(PUERTO, () => {
  console.log(`Servidor "El Anaquel" listo en http://localhost:${PUERTO}`);
  console.log(`Base de datos activa: ${motorBaseDeDatos}`);
  console.log("Orígenes permitidos:", origenesPermitidos.join(", "));
});
