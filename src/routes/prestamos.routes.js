import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/* =======================
   GET – Listar préstamos
======================= */
router.get("/", async (req, res) => {
    const { usuario_id, rol } = req.query;

    try {
        let query = `
    SELECT 
        p.id,
        u.usuario AS usuario,
        l.titulo AS libro,
        p.fecha_prestamo,
        p.fecha_devolucion,
        p.fecha_devolucion_real,
        p.estado
    FROM prestamos p
    JOIN usuarios u ON p.usuario_id = u.id
    JOIN libros l ON p.libro_id = l.id
`;

        let params = [];

        if (rol === "estudiante") {
            query += " WHERE p.usuario_id = ?";
            params.push(usuario_id);
        }

        const [rows] = await pool.query(query, params);

        res.json(rows);

    } catch (error) {
        console.error("ERROR REAL:", error);
        res.status(500).json({
            message: "Error al obtener préstamos",
            detalle: error.message
        });
    }
});

/* =======================
   POST – Crear préstamo
======================= */
router.post("/", async (req, res) => {
    const { usuario_id, libro_id, fecha_devolucion } = req.body;

    try {
        const [result] = await pool.query(
            `INSERT INTO prestamos 
            (usuario_id, libro_id, fecha_prestamo, fecha_devolucion, estado)
            VALUES (?, ?, NOW(), ?, 'prestado')`,
            [usuario_id, libro_id, fecha_devolucion]
        );

        res.status(201).json({
            id: result.insertId,
            usuario_id,
            libro_id,
            fecha_devolucion,
            estado: "prestado"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al crear préstamo" });
    }
});

// 🔥 ESTO TAMBIÉN ES OBLIGATORIO
export default router;