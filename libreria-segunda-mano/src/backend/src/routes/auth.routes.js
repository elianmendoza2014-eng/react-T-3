import { Router } from "express";
import {
  iniciarSesion,
  registrarUsuario,
  recuperarContrasena,
  obtenerPerfil,
} from "../controllers/auth.controller.js";
import { verificarToken } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/login", iniciarSesion);
router.post("/registro", registrarUsuario);
router.post("/recuperar", recuperarContrasena);
router.get("/perfil", verificarToken, obtenerPerfil);

export default router;
