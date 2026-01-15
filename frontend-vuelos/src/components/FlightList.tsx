import { useEffect, useState } from 'react';
import './FlightList.css';
import FlightDetails from './FlightDetails';

interface Flight {
  id_vuelo: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  fecha_hora_salida: string;
  fecha_hora_llegada: string;
  aerolinea: string;
  asientos_disponibles: number;
}

const FlightList = () => {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFlightId, setSelectedFlightId] = useState<number | null>(null); // Nuevo estado para el vuelo seleccionado

  useEffect(() => {
    const fetchFlights = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/vuelos/lista');
        if (!response.ok) {
          throw new Error('Error al cargar los vuelos');
        }
        const data = await response.json();
        setFlights(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido');
      } finally {
        setLoading(false);
      }
    };

    fetchFlights();
  }, []);

  if (loading) return <div className="loading">Cargando vuelos...</div>;
  if (error) return <div className="error">{error}</div>;

  // Renderiza FlightDetails si hay un vuelo seleccionado
  if (selectedFlightId !== null) {
    return <FlightDetails flightId={selectedFlightId} onBack={() => setSelectedFlightId(null)} />;
  }

  return (
    <div className="flight-list-container">
      <h2>Lista de Vuelos Disponibles</h2>
      <div className="flight-list">
        {flights.map((flight) => (
          <div key={flight.id_vuelo} className="flight-card">
            <div className="flight-header">
              <span className="airline">{flight.aerolinea}</span>
              <span className="flight-number">Vuelo: {flight.numero_vuelo}</span>
            </div>
            <div className="flight-main">
              <div className="route">
                <div className="origin">
                  <strong>{flight.origen}</strong>
                  <div>{new Date(flight.fecha_hora_salida).toLocaleString()}</div>
                </div>
                <div className="arrow">→</div>
                <div className="destination">
                  <strong>{flight.destino}</strong>
                  <div>{new Date(flight.fecha_hora_llegada).toLocaleString()}</div>
                </div>
              </div>
            </div>
            <div className="flight-footer">
              <span className="seats">
                Asientos disponibles: {flight.asientos_disponibles}
              </span>
              <button
                onClick={() => setSelectedFlightId(flight.id_vuelo)} // Establece el vuelo seleccionado
                className="details-button"
              >
                Ver detalles
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FlightList;
