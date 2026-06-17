import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";
import "./app.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", async (req, res) => {
    try {
        await pool.query("SELECT 1");
        res.json({ message: "Backend conectado a MySQL correctamente ✅" });
    } catch (error) {
        console.error(error); // 
        res.status(500).json({
            error: "Error de conexión a la BD",
            detalle: error.message
        });
    }
});


const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Servidor backend corriendo en puerto ${PORT}`);
});
