import { Router } from "express";
import autenticar from "../middleware/autenticar.js";
import {
  atualizar,
  buscarPorId,
  criar,
  excluir,
  listar
} from "../controllers/racasController.js";

const router = Router();

/**
 * @swagger
 * /racas:
 *   get:
 *     summary: Lista as raças
 *     tags: [Raças]
 *     responses:
 *       200:
 *         description: Lista de raças.
 */
router.get("/", listar);

/**
 * @swagger
 * /racas/{id}:
 *   get:
 *     summary: Consulta uma raça por ID
 *     tags: [Raças]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Raça encontrada.
 *       404:
 *         description: Raça não encontrada.
 */
router.get("/:id", buscarPorId);

/**
 * @swagger
 * /racas:
 *   post:
 *     summary: Cadastra uma raça
 *     tags: [Raças]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Raça cadastrada.
 */
router.post("/", autenticar, criar);

/**
 * @swagger
 * /racas/{id}:
 *   patch:
 *     summary: Atualiza uma raça
 *     tags: [Raças]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Raça atualizada.
 */
router.patch("/:id", autenticar, atualizar);

/**
 * @swagger
 * /racas/{id}:
 *   delete:
 *     summary: Exclui uma raça
 *     tags: [Raças]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Raça excluída.
 */
router.delete("/:id", autenticar, excluir);

export default router;
