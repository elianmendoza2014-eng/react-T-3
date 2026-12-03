import { Router } from "express";
import { crearPedido, listarPedidos } from "../controllers/pedidos.controller.js";
import { verificarToken, verificarTokenOpcional } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", verificarTokenOpcional, crearPedido);
router.get("/", verificarToken, listarPedidos);

export default router;
