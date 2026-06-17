import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/* =======================
   GET – Listar solicitudes
======================= */
/* =======================
   GET – Listar solicitudes
======================= */
router.get("/", async (req, res) => {
    const { usuario_id } = req.query;

    try {
        let query = `
    SELECT 
        s.id,
        s.libro_id,
        u.usuario,
        l.titulo,
        s.estado,
        s.fecha_solicitud,
        p.id AS prestamo_id,
        p.estado AS estado_prestamo,
        p.fecha_devolucion_real
    FROM solicitudes s
    JOIN usuarios u ON s.usuario_id = u.id
    JOIN libros l ON s.libro_id = l.id
    LEFT JOIN prestamos p 
        ON p.usuario_id = s.usuario_id
        AND p.libro_id = s.libro_id
`;

        let params = [];

        if (usuario_id) {
            query += " WHERE s.usuario_id = ?";
            params.push(usuario_id);
        }

        query += " ORDER BY s.fecha_solicitud DESC";

        const [rows] = await pool.query(query, params);

        res.json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Error al obtener solicitudes"
        });
    }
});

/* =======================
   POST – Crear solicitud
======================= */
router.post("/", async (req, res) => {
    const { usuario_id, libro_id } = req.body;

    try {
        const [result] = await pool.query(
            "INSERT INTO solicitudes (usuario_id, libro_id) VALUES (?, ?)",
            [usuario_id, libro_id]
        );

        res.status(201).json({ id: result.insertId });
    } catch (error) {
        res.status(500).json({ message: "Error al crear solicitud" });
    }
});

/* =======================
   PUT – Aprobar solicitud
======================= */
router.put("/:id/aprobar", async (req, res) => {
    const { id } = req.params;

    try {
        // 🔥 Obtener solicitud
        const [rows] = await pool.query(
            "SELECT * FROM solicitudes WHERE id = ?",
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Solicitud no encontrada"
            });
        }

        const solicitud = rows[0];

        // 🔥 Verificar disponibilidad del libro
        const [libros] = await pool.query(
            "SELECT cantidad_disponible FROM libros WHERE id = ?",
            [solicitud.libro_id]
        );

        const libro = libros[0];

        if (!libro) {
            return res.status(404).json({
                message: "Libro no encontrado"
            });
        }

        if (libro.cantidad_disponible <= 0) {
            return res.status(400).json({
                message: "No hay stock disponible"
            });
        }

        // 🔥 Crear préstamo
        await pool.query(
            `INSERT INTO prestamos 
            (usuario_id, libro_id, fecha_prestamo, fecha_devolucion, estado)
            VALUES (?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), 'prestado')`,
            [solicitud.usuario_id, solicitud.libro_id]
        );

        // 🔥 Descontar disponibilidad
        await pool.query(
            `UPDATE libros
            SET cantidad_disponible = cantidad_disponible - 1
            WHERE id = ?`,
            [solicitud.libro_id]
        );

        // 🔥 Marcar solicitud
        await pool.query(
            "UPDATE solicitudes SET estado = 'aprobado' WHERE id = ?",
            [id]
        );

        res.json({
            message: "Solicitud aprobada correctamente"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Error al aprobar solicitud"
        });
    }
});
/* =======================
   PUT – Registrar devolución
======================= */
router.put("/:id/devolver", async (req, res) => {
    const { id } = req.params;

    try {
        // 🔥 Buscar préstamo
        const [rows] = await pool.query(
            "SELECT * FROM prestamos WHERE id = ?",
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Préstamo no encontrado"
            });
        }

        const prestamo = rows[0];

        // 🔥 Evitar doble devolución
        if (prestamo.estado === "devuelto") {
            return res.status(400).json({
                message: "El préstamo ya fue devuelto"
            });
        }

        // 🔥 Marcar préstamo como devuelto
        await pool.query(
            `UPDATE prestamos
            SET estado = 'devuelto',
                fecha_devolucion_real = NOW()
            WHERE id = ?`,
            [id]
        );

        // 🔥 AUMENTAR DISPONIBILIDAD
        await pool.query(
            `UPDATE libros
            SET cantidad_disponible = cantidad_disponible + 1
            WHERE id = ?`,
            [prestamo.libro_id]
        );

        res.json({
            message: "Libro devuelto correctamente"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Error al registrar devolución"
        });
    }
});

export default router;