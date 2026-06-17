import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/* =======================
   POST – Login
======================= */
router.post("/login", async (req, res) => {
    const { usuario, password } = req.body;

    try {
        const [rows] = await pool.query(
            "SELECT * FROM usuarios WHERE usuario = ? AND password = ?",
            [usuario, password]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                message: "Usuario o contraseña incorrectos"
            });
        }

        const user = rows[0];

        res.json({
            id: user.id,
            usuario: user.usuario,
            rol: user.rol,
            habilitado: user.habilitado
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error en el login" });
    }
});

export default router;