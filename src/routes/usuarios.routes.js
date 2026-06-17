import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/* =======================
   GET – Listar usuarios
======================= */
router.get("/", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id, usuario, rol, habilitado FROM usuarios"
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener usuarios" });
    }
});

/* =======================
   POST – Crear usuario
======================= */
router.post("/", async (req, res) => {
    const { usuario, password, rol } = req.body;

    try {
        // 🔥 Validar duplicado
        const [existing] = await pool.query(
            "SELECT * FROM usuarios WHERE usuario = ?",
            [usuario]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                message: "El usuario ya existe"
            });
        }

        // 🔥 Insertar usuario con habilitado
        const [result] = await pool.query(
            "INSERT INTO usuarios (usuario, password, rol, habilitado) VALUES (?, ?, ?, 1)",
            [usuario, password, rol]
        );

        res.status(201).json({
            id: result.insertId,
            usuario,
            rol,
            habilitado: 1
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al crear usuario" });
    }
});

/* =======================
   PUT – Inhabilitar usuario
======================= */
router.put("/inhabilitar/:id", async (req, res) => {
    const { id } = req.params;

    try {
        await pool.query(
            "UPDATE usuarios SET habilitado = 0 WHERE id = ?",
            [id]
        );

        res.json({ message: "Usuario inhabilitado" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al inhabilitar usuario" });
    }
});

/* =======================
   PUT – Habilitar usuario
======================= */
router.put("/habilitar/:id", async (req, res) => {
    const { id } = req.params;

    try {
        await pool.query(
            "UPDATE usuarios SET habilitado = 1 WHERE id = ?",
            [id]
        );

        res.json({ message: "Usuario habilitado" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al habilitar usuario" });
    }
});

export default router;