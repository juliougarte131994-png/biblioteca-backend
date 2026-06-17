import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/* =======================
   GET – Usuarios para mensajes
======================= */
router.get("/usuarios", async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT id, usuario, rol
            FROM usuarios
            WHERE rol IN ('admin','bibliotecario','profesor')
        `);

        res.json(rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error al obtener usuarios"
        });
    }
});

/* =======================
   GET – Mis mensajes
======================= */
router.get("/", async (req, res) => {
    const { usuario_id } = req.query;

    try {
        const [rows] = await pool.query(`
            SELECT 
                m.id,
                u.usuario AS emisor,
                m.mensaje,
                m.fecha,
                m.leido
            FROM mensajes m
            JOIN usuarios u ON m.emisor_id = u.id
            WHERE m.receptor_id = ?
            ORDER BY m.fecha DESC
        `, [usuario_id]);

        res.json(rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error al obtener mensajes"
        });
    }
});

/* =======================
   POST – Enviar mensaje
======================= */
router.post("/", async (req, res) => {
    const { emisor_id, receptor_id, mensaje } = req.body;

    try {
        const [result] = await pool.query(
            "INSERT INTO mensajes (emisor_id, receptor_id, mensaje) VALUES (?, ?, ?)",
            [emisor_id, receptor_id, mensaje]
        );

        res.status(201).json({
            id: result.insertId,
            mensaje
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error al enviar mensaje"
        });
    }
});

export default router;