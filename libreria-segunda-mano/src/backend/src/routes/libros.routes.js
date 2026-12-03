import { Router } from "express";
import {
  listarLibros,
  obtenerLibro,
  crearLibro,
  actualizarLibro,
  eliminarLibro,
} from "../controllers/libros.controller.js";
import { verificarToken, soloAdmin } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", listarLibros);
router.get("/:id", obtenerLibro);
router.post("/", verificarToken, soloAdmin, crearLibro);
router.put("/:id", verificarToken, soloAdmin, actualizarLibro);
router.delete("/:id", verificarToken, soloAdmin, eliminarLibro);

export default router;
