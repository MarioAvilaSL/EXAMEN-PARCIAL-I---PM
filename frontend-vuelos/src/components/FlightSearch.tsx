import { useState } from 'react';
import axios, { AxiosError } from 'axios';
import './forms.css'; // Reutilizamos los estilos de los formularios
import './FlightSearch.css'; // Y añadimos los nuevos para los resultados

// Definimos la estructura de un Vuelo según nuestra API
interface Vuelo {
  id_vuelo: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  fecha_hora_salida: string;
  aerolinea: string;
  asientos_disponibles: number | string;
  estado?: string;
  esta_en_hora?: boolean;
  precio_minimo?: number | null;
}

// Interfaz para la respuesta de error de la API
interface ApiErrorResponse {
  message: string;
}

// Interfaz para las props del componente
interface FlightSearchProps {
  onFlightSelect: (flightId: number) => void;
}

const FlightSearch = ({ onFlightSelect }: FlightSearchProps) => {
  // Estados para los campos de búsqueda
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [fecha, setFecha] = useState('');
  const [mode, setMode] = useState<'horario' | 'tarifas'>('horario');
  const [horaDesde, setHoraDesde] = useState('');
  const [horaHasta, setHoraHasta] = useState('');
  const [categoria, setCategoria] = useState('');
  const [aerolinea, setAerolinea] = useState('');

  // Estados para los resultados y mensajes
  const [vuelos, setVuelos] = useState<Vuelo[]>([]);
  const [message, setMessage] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setVuelos([]); // Limpiamos los resultados anteriores
    setMessage('');

    try {
      // Construir params dinámicamente
      const params: any = { origen, destino, mode };
      if (fecha) params.fecha = fecha;
      if (horaDesde) params.hora_desde = horaDesde;
      if (horaHasta) params.hora_hasta = horaHasta;
      if (categoria) params.categoria = categoria;
      if (aerolinea) params.aerolinea = aerolinea;

      // Petición GET
      const response = await axios.get('http://localhost:3000/api/vuelos', { params });
      setVuelos(response.data);

    } catch (error) {
      if (axios.isAxiosError(error)) {
        const serverError = error as AxiosError<ApiErrorResponse>;
        if (serverError && serverError.response) {
          setMessage(serverError.response.data.message);
        }
      } else {
        setMessage('Ocurrió un error inesperado.');
      }
    }
  };

  return (
    <div>
      <div className="form-container">
        <h2>Consultar Vuelos</h2>
        <form onSubmit={handleSearch}>
          <div className="form-group">
            <label>Origen:</label>
            <input type="text" value={origen} onChange={(e) => setOrigen(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Destino:</label>
            <input type="text" value={destino} onChange={(e) => setDestino(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Modo de búsqueda:</label>
            <select value={mode} onChange={(e) => setMode(e.target.value as 'horario' | 'tarifas')}>
              <option value="horario">Por horario (ordenado por salida)</option>
              <option value="tarifas">Por tarifas (ordenado por precio)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Fecha (opcional):</label>
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </div>

          <div className="form-group">
            <label>Hora desde (opcional):</label>
            <input type="time" value={horaDesde} onChange={(e) => setHoraDesde(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Hora hasta (opcional):</label>
            <input type="time" value={horaHasta} onChange={(e) => setHoraHasta(e.target.value)} />
          </div>

          <div className="form-group">
            <label>Categoría de Asiento (opcional):</label>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="">Todas</option>
              <option value="Turista">Turista</option>
              <option value="Ejecutiva">Ejecutiva</option>
              <option value="Clase Alta">Clase Alta</option>
            </select>
          </div>

          <div className="form-group">
            <label>Aerolínea (opcional):</label>
            <select value={aerolinea} onChange={(e) => setAerolinea(e.target.value)}>
              <option value="">Todas</option>
              <option value="LATAM">LATAM</option>
              <option value="Avianca">Avianca</option>
            </select>
          </div>
          <button type="submit">Buscar Vuelos</button>
        </form>
      </div>

      {/* Sección para mostrar los resultados */}
      <div className="results-container">
        {message && <p className="message">{message}</p>}
        {vuelos.length > 0 && (
          <div className="flight-list">
            <h3>Vuelos Encontrados</h3>
            {vuelos.map((vuelo) => (
              <div 
                key={vuelo.id_vuelo} 
                className="flight-item" 
                onClick={() => onFlightSelect(vuelo.id_vuelo)} 
                style={{ cursor: 'pointer' }}
              >
                <p><strong>Vuelo:</strong> {vuelo.numero_vuelo} ({vuelo.aerolinea})</p>
                <p><strong>Ruta:</strong> {vuelo.origen} → {vuelo.destino}</p>
                <p><strong>Salida:</strong> {new Date(vuelo.fecha_hora_salida).toLocaleString()}</p>
                <p><strong>Asientos Disponibles:</strong> {vuelo.asientos_disponibles}</p>
                {vuelo.precio_minimo !== undefined && vuelo.precio_minimo !== null && (
                  <p><strong>Precio mínimo:</strong> ${vuelo.precio_minimo}</p>
                )}
                {vuelo.estado && <p><strong>Estado:</strong> {vuelo.estado}</p>}
                {vuelo.esta_en_hora && <p className="on-time">Sale hoy y está en hora ✅</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FlightSearch;