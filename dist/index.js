"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
class ServicioUsuarios {
    constructor() {
        this.usuarios = [];
        this.contadorId = 1;
    }
    agregarUsuario(nombre, email) {
        const nuevoUsuario = {
            id: this.contadorId++,
            nombre,
            email,
            fechaCreacion: new Date()
        };
        this.usuarios.push(nuevoUsuario);
        return nuevoUsuario;
    }
    obtenerUsuarios() {
        return this.usuarios;
    }
    buscarPorId(id) {
        return this.usuarios.find(usuario => usuario.id === id);
    }
    eliminarUsuario(id) {
        const index = this.usuarios.findIndex(usuario => usuario.id === id);
        if (index !== -1) {
            this.usuarios.splice(index, 1);
            return true;
        }
        return false;
    }
}
const app = (0, express_1.default)();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
const servicioUsuarios = new ServicioUsuarios();
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use((req, _res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});
app.get('/', (_req, res) => {
    const respuesta = {
        success: true,
        data: 'Servidor Express con TypeScript funcionando!',
        message: 'API lista para usar'
    };
    return res.json(respuesta);
});
app.get('/api/usuarios', (_req, res) => {
    const usuarios = servicioUsuarios.obtenerUsuarios();
    const respuesta = {
        success: true,
        data: usuarios,
        message: `Se encontraron ${usuarios.length} usuarios`
    };
    return res.json(respuesta);
});
app.get('/api/usuarios/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const usuario = servicioUsuarios.buscarPorId(id);
    if (usuario) {
        const respuesta = {
            success: true,
            data: usuario,
            message: 'Usuario encontrado'
        };
        return res.json(respuesta);
    }
    else {
        const respuesta = {
            success: false,
            message: 'Usuario no encontrado'
        };
        return res.status(404).json(respuesta);
    }
});
app.post('/api/usuarios', (req, res) => {
    const { nombre, email } = req.body;
    if (!nombre || !email) {
        const respuesta = {
            success: false,
            message: 'Nombre y email son requeridos'
        };
        return res.status(400).json(respuesta);
    }
    const nuevoUsuario = servicioUsuarios.agregarUsuario(nombre, email);
    const respuesta = {
        success: true,
        data: nuevoUsuario,
        message: 'Usuario creado exitosamente'
    };
    return res.status(201).json(respuesta);
});
app.delete('/api/usuarios/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const eliminado = servicioUsuarios.eliminarUsuario(id);
    if (eliminado) {
        const respuesta = {
            success: true,
            message: 'Usuario eliminado exitosamente'
        };
        return res.json(respuesta);
    }
    else {
        const respuesta = {
            success: false,
            message: 'Usuario no encontrado'
        };
        return res.status(404).json(respuesta);
    }
});
app.listen(PORT, () => {
    console.log('🚀 Servidor Express con TypeScript iniciado');
    console.log(`📡 Servidor corriendo en: http://localhost:${PORT}`);
    console.log(`📅 Fecha de inicio: ${new Date().toLocaleString('es-ES')}`);
    console.log('💡 Modifica los archivos y el servidor se recargará automáticamente');
});
//# sourceMappingURL=index.js.map