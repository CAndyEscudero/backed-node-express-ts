import express, { Request, Response, Application, NextFunction } from "express";
import { RespuestaAPI, Usuario } from "./types";
import * as repo from "./repositories/usuarioRepo";

const app: Application = express();
const PORT: number = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Home
app.get("/", (_req: Request, res: Response) => {
  const respuesta: RespuestaAPI<string> = {
    success: true,
    data: "Servidor Express + TypeScript + MySQL funcionando!",
    message: "API lista para usar",
  };
  return res.json(respuesta);
});

// Obtener todos
app.get("/api/usuarios", async (_req: Request, res: Response) => {
  try {
    const usuarios = await repo.getAll();
    const respuesta: RespuestaAPI<Usuario[]> = {
      success: true,
      data: usuarios,
      message: `Se encontraron ${usuarios.length} usuarios`,
    };
    return res.json(respuesta);
  } catch (e: any) {
    return res.status(500).json({ success: false, message: e?.message ?? "Error" });
  }
});

// Obtener por ID
app.get("/api/usuarios/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const usuario = await repo.getById(id);
    if (!usuario) {
      return res.status(404).json({ success: false, message: "Usuario no encontrado" });
    }
    const respuesta: RespuestaAPI<Usuario> = {
      success: true,
      data: usuario,
      message: "Usuario encontrado",
    };
    return res.json(respuesta);
  } catch (e: any) {
    return res.status(500).json({ success: false, message: e?.message ?? "Error" });
  }
});

// Crear uno
app.post("/api/usuarios", async (req: Request, res: Response) => {
  try {
    const { nombre, email } = req.body;
    if (!nombre || !email) {
      return res
        .status(400)
        .json({ success: false, message: "Nombre y email son requeridos" });
    }
    const nuevo = await repo.create(nombre, email);
    const respuesta: RespuestaAPI<Usuario> = {
      success: true,
      data: nuevo,
      message: "Usuario creado exitosamente",
    };
    return res.status(201).json(respuesta);
  } catch (e: any) {
    if (e?.code === "ER_DUP_ENTRY" || e?.errno === 1062) {
      return res.status(409).json({ success: false, message: "El email ya existe" });
    }
    return res.status(500).json({ success: false, message: e?.message ?? "Error" });
  }
});

// Crear una LISTA (bulk)
app.post("/api/usuarios/lista", async (req: Request, res: Response) => {
  try {
    const lista: Array<{ nombre: string; email: string }> = req.body;
    if (!Array.isArray(lista) || lista.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Se espera un array con usuarios" });
    }
    const { insertados, duplicados, usuarios } = await repo.createMany(lista);
    const detalle =
      duplicados.length > 0
        ? ` Insertados: ${insertados}. Duplicados: ${duplicados.join(", ")}`
        : ` Insertados: ${insertados}.`;

    const respuesta: RespuestaAPI<Usuario[]> = {
      success: true,
      data: usuarios,
      message: "Carga masiva realizada." + detalle,
    };
    return res.status(201).json(respuesta);
  } catch (e: any) {
    return res.status(500).json({ success: false, message: e?.message ?? "Error" });
  }
});

// Eliminar
app.delete("/api/usuarios/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const ok = await repo.removeById(id);
    if (!ok) {
      return res.status(404).json({ success: false, message: "Usuario no encontrado" });
    }
    return res.json({ success: true, message: "Usuario eliminado exitosamente" });
  } catch (e: any) {
    return res.status(500).json({ success: false, message: e?.message ?? "Error" });
  }
});

app.listen(PORT, () => {
  console.log(`📡 http://localhost:${PORT}`);
});
