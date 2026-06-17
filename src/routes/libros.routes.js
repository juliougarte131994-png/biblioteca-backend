import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/* =======================
   GET – Listar libros
======================= */
router.get("/", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM libros");
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener libros" });
    }
});

/* =======================
   POST – Crear libro
======================= */
router.post("/", async (req, res) => {
    const { titulo, autor, cantidad_total } = req.body;

    try {
        const [result] = await pool.query(
            "INSERT INTO libros (titulo, autor, cantidad_total, cantidad_disponible) VALUES (?, ?, ?, ?)",
            [titulo, autor, cantidad_total, cantidad_total]
        );

        res.status(201).json({
            id: result.insertId,
            titulo,
            autor,
            cantidad
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al crear libro" });
    }
});

/* =======================
   PUT – Actualizar libro
======================= */
router.put("/:id", async (req, res) => {
    const { id } = req.params;
    const { titulo, autor, cantidad_total, cantidad_disponible } = req.body;

    try {
        await pool.query(
            `UPDATE libros
     SET titulo = ?, autor = ?, cantidad_total = ?, cantidad_disponible = ?
     WHERE id = ?`,
            [titulo, autor, cantidad_total, cantidad_disponible, id]
        );

        res.json({ message: "Libro actualizado correctamente" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al actualizar libro" });
    }
});

/* =======================
   DELETE – Eliminar libro
======================= */
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    try {
        await pool.query("DELETE FROM libros WHERE id = ?", [id]);
        res.json({ message: "Libro eliminado correctamente" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al eliminar libro" });
    }
});

export default router;

