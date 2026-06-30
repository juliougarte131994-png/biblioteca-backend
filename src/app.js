import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import librosRoutes from "./routes/libros.routes.js";
import prestamosRoutes from "./routes/prestamos.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import authRoutes from "./routes/auth.routes.js";
import mensajesRoutes from "./routes/mensajes.routes.js";
import solicitudesRoutes from "./routes/solicitudes.routes.js";

dotenv.config();

const app = express();

app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://biblioteca-frontend-pink.vercel.app"
    ],
    methods: ["GET","POST","PUT","DELETE"],
    credentials: true
}));

app.use(express.json());

// RUTA DE PRUEBA
app.get("/", (req, res) => {
    res.send("Backend activo ");
});

// RUTA LIBROS
app.use("/api/libros", librosRoutes);
app.use("/api/prestamos", prestamosRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/solicitudes", solicitudesRoutes);
app.use("/api/mensajes", mensajesRoutes);

app.listen(process.env.PORT, () => {
    console.log(`Servidor corriendo en puerto ${process.env.PORT}`);
});

export default app;
