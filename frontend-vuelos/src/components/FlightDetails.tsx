import { useState, useEffect } from 'react';
import axios, { AxiosError } from 'axios';

const decodeToken = (token: string) => {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch (e) {
    return null;
  }
};
import './FlightDetails.css';

// --- INTERFACES ---
// Definen la "forma" de los datos que manejamos

interface Asiento {
  id_asiento: number;
  numero_asiento: string;
  disponible: boolean;
}

interface VueloDetallado {
  id_vuelo: number;
  numero_vuelo: string;
  origen: string;
  destino: string;
  aerolinea: string;
  estado?: string;
  asientos_disponibles?: number;
  fecha_hora_salida?: string;
  fecha_hora_llegada?: string;
  esta_en_hora?: boolean;
  asientos: Asiento[];
}

interface FlightDetailsProps {
  flightId: number;
  onBack: () => void;
}

interface ApiErrorResponse {
  message: string;
}

// Interfaz para la información que extraemos del token JWT
interface DecodedToken {
  user: {
    id: number;
  };
}


const FlightDetails = ({ flightId, onBack }: FlightDetailsProps) => {
  const [vuelo, setVuelo] = useState<VueloDetallado | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  
  // Se ejecuta una vez para cargar los detalles del vuelo desde la API
  useEffect(() => {
    const fetchFlightDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/vuelos/${flightId}`);
        setVuelo(response.data);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          setMessage('Error del servidor al cargar los detalles del vuelo.');
        } else {
          setMessage('Ocurrió un error inesperado.');
        }
      }
    };
    fetchFlightDetails();
  }, [flightId]);

  // Maneja la lógica de hacer clic en un asiento para seleccionarlo o deseleccionarlo
  const handleSeatClick = (seatId: number) => {
    setSelectedSeats(prev =>
      prev.includes(seatId)
        ? prev.filter(id => id !== seatId) // Si ya está, lo quita (deseleccionar)
        : [...prev, seatId] // Si no está, lo añade (seleccionar)
    );
  };

  // Maneja la creación final de la reserva
  const handleReserve = async () => {
    setMessage('');
    const token = localStorage.getItem('authToken');
    if (!token) {
      setMessage('Error de autenticación. Por favor, inicie sesión de nuevo.');
      return;
    }

    try {
  // Decodifica el token para obtener el ID del usuario
  const decoded = decodeToken(token) as any as DecodedToken | null;
  const id_usuario = decoded?.user?.id;

      // Prepara los datos que se enviarán a la API
      const reservaData = {
        id_usuario,
        asientos: selectedSeats.map(seatId => ({
          id_asiento: seatId,
          nombre_pasajero: 'Pasajero por definir', // Simplificado por ahora
        })),
      };

      // Llama al endpoint para crear la reserva en el backend
      const response = await axios.post('http://localhost:3000/api/reservas', reservaData);
      
      setMessage(`¡Reserva creada con éxito! ID de Reserva: ${response.data.id_reserva}`);
      setSelectedSeats([]); // Limpia la selección
      
      // Vuelve a cargar los detalles del vuelo para mostrar los asientos como ocupados
      const updatedFlightDetails = await axios.get(`http://localhost:3000/api/vuelos/${flightId}`);
      setVuelo(updatedFlightDetails.data);

    } catch (error) {
      if (axios.isAxiosError(error)) {
        const serverError = error as AxiosError<ApiErrorResponse>;
        if (serverError && serverError.response) {
          setMessage(serverError.response.data.message || 'Error al crear la reserva.');
        }
      } else {
        setMessage('Ocurrió un error inesperado.');
      }
    }
  };

  if (!vuelo) return <p>Cargando detalles del vuelo...</p>;

  return (
    <div className="details-container">
      <button onClick={onBack} className="back-button">← Volver a la búsqueda</button>
      <h2>Detalles del Vuelo {vuelo.numero_vuelo}</h2>

      <div className="flight-meta">
        <p><strong>Ruta:</strong> {vuelo.origen} → {vuelo.destino} ({vuelo.aerolinea})</p>
  <p><strong>Salida:</strong> {vuelo.fecha_hora_salida ? new Date(vuelo.fecha_hora_salida).toLocaleString() : 'N/A'}</p>
  <p><strong>Llegada:</strong> {vuelo.fecha_hora_llegada ? new Date(vuelo.fecha_hora_llegada).toLocaleString() : 'N/A'}</p>
        <p><strong>Estado:</strong> <span className={`${vuelo.estado ? vuelo.estado.replace(/\s+/g, '-').toLowerCase() : ''}`}>{vuelo.estado || 'Desconocido'}</span></p>
        <p><strong>Asientos disponibles:</strong> {vuelo.asientos_disponibles ?? vuelo.asientos.length}</p>
        {vuelo.esta_en_hora && <p className="on-time">Este vuelo sale hoy y está en hora ✅</p>}
      </div>

      <h3 id="seating-chart">Selecciona tus Asientos</h3>
      <div className="seating-chart" id="seating-chart">
        {vuelo.asientos.map(seat => (
          <div
            key={seat.id_asiento}
            className={`
              seat
              ${!seat.disponible ? 'occupied' : ''}
              ${selectedSeats.includes(seat.id_asiento) ? 'selected' : ''}
            `}
            onClick={() => seat.disponible && handleSeatClick(seat.id_asiento)}
          >
            {seat.numero_asiento}
          </div>
        ))}
      </div>

      {selectedSeats.length > 0 && (
        <div className="reservation-summary">
          <p>Asientos seleccionados: {selectedSeats.length}</p>
          <button onClick={handleReserve} className="reserve-button">Crear Reserva</button>
        </div>
      )}

      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default FlightDetails;