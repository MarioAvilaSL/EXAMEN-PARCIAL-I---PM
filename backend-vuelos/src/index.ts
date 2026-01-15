import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Importamos todas las rutas que hemos creado
import authRoutes from './api/auth/auth.routes';
import vuelosRoutes from './api/vuelos/vuelos.routes';
import reservasRoutes from './api/reservas/reservas.routes';
import billetesRoutes from './api/billetes/billetes.routes';

// Cargar variables de entorno del archivo .env
dotenv.config();

// Inicialización de la aplicación Express
const app = express();
const port = process.env.PORT || 3001;

// --- Middlewares ---
// Habilita Cross-Origin Resource Sharing para permitir peticiones desde el frontend
app.use(cors());
// Habilita el parsing (lectura) de bodies en formato JSON
app.use(express.json());

// --- Rutas de la API ---

// Ruta principal de bienvenida para verificar que el servidor está en línea
app.get('/', (req, res) => {
  res.send('¡API de Vuelos funcionando correctamente!');
});

// Registrar las rutas de la API con sus prefijos correspondientes
app.use('/api/auth', authRoutes);       // Rutas para registro y login
app.use('/api/vuelos', vuelosRoutes);     // Rutas para buscar y ver detalles de vuelos
app.use('/api/reservas', reservasRoutes); // Rutas para crear reservas
app.use('/api/billetes', billetesRoutes); // Rutas para confirmar la compra de billetes

// --- Iniciar el servidor ---
app.listen(port, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
});