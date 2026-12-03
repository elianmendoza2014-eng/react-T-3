import { Router } from "express";
import { listarUsuarios } from "../controllers/usuarios.controller.js";
import { verificarToken, soloAdmin } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", verificarToken, soloAdmin, listarUsuarios);

export default router;
