import { useState, useEffect } from 'react';
import axios, { AxiosError } from 'axios';
// Small helper to extract payload from JWT without external lib
const decodeToken = (token: string) => {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch (e) {
    return null;
  }
};
import './MyReservations.css';

// --- INTERFACES ---
interface VueloInfo {
  numero_vuelo: string;
  origen: string;
  destino: string;
}
interface Reserva {
  id_reserva: number;
  estado: string;
  fecha_creacion: string;
  monto_total: string;
  vuelos: VueloInfo[];
}
interface DecodedToken {
  user: { id: number };
}
interface ApiErrorResponse {
  message: string;
}

const MyReservations = () => {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  // Carga las reservas del usuario cuando el componente se monta
  useEffect(() => {
    const fetchReservas = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setMessage('No se encontró token de autenticación.');
        setLoading(false);
        return;
      }
      try {
  const decoded = decodeToken(token) as any as DecodedToken | null;
  const id_usuario = decoded?.user?.id;
        const response = await axios.get(`http://localhost:3000/api/reservas/${id_usuario}`);
        setReservas(response.data);
      } catch (error) {
        // --- CORRECCIÓN AQUÍ ---
        // Ahora usamos la variable 'error' para dar un mensaje más específico
        if (axios.isAxiosError(error)) {
            setMessage('Error del servidor al cargar las reservas.');
        } else {
            setMessage('Ocurrió un error inesperado al cargar las reservas.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchReservas();
  }, []);

  // Maneja la lógica para comprar un billete
  const handleBuyTicket = async (reserva: Reserva) => {
    setMessage('');
    const token = localStorage.getItem('authToken');
    if (!token) {
      setMessage('Sesión expirada. Por favor, inicie sesión de nuevo.');
      return;
    }
    try {
  const decoded = decodeToken(token) as any as DecodedToken | null;
  const id_usuario = decoded?.user?.id;
      // Primero comprobamos si el usuario tiene tarjeta guardada (el endpoint /api/auth/me devuelve tarjeta enmascarada si existe)
      const profileResp = await axios.get('http://localhost:3000/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      const hasCard = !!profileResp.data?.tarjeta;

      // Si tiene tarjeta guardada, no necesitamos enviar el número desde el frontend (backend lo leerá)
      if (hasCard) {
        await axios.post('http://localhost:3000/api/billetes', {
          id_reserva: reserva.id_reserva,
          id_usuario: id_usuario
        }, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        // Si no tiene tarjeta guardada, pedir número al usuario (prompt simple o puedes mejorar con un modal)
        const numero = window.prompt('No tienes tarjeta guardada. Ingresa tu número de tarjeta para procesar la compra (solo números):');
        if (!numero) {
          setMessage('Compra cancelada: no se proporcionó número de tarjeta.');
          return;
        }
        await axios.post('http://localhost:3000/api/billetes', {
          id_reserva: reserva.id_reserva,
          id_usuario: id_usuario,
          numero_tarjeta: numero
        }, { headers: { Authorization: `Bearer ${token}` } });
      }

      setMessage(`¡Billete para reserva #${reserva.id_reserva} comprado con éxito!`);
      // Actualiza la UI para que la reserva aparezca como 'Confirmada'
      setReservas(prev => prev.map(r => r.id_reserva === reserva.id_reserva ? { ...r, estado: 'Confirmada' } : r));

    } catch (error) {
      if (axios.isAxiosError(error)) {
        const serverError = error as AxiosError<ApiErrorResponse>;
        setMessage(serverError.response?.data?.message || 'Error al procesar la compra.');
      } else {
        setMessage('Ocurrió un error inesperado durante la compra.');
      }
    }
  };

  // Maneja la lógica para cancelar una reserva pendiente
  const handleCancelReserva = async (reserva: Reserva) => {
    setMessage('');
    const token = localStorage.getItem('authToken');
    if (!token) {
      setMessage('Sesión expirada. Por favor, inicie sesión de nuevo.');
      return;
    }

    try {
      const decoded = decodeToken(token) as any as DecodedToken | null;
      const id_usuario = decoded?.user?.id;
      if (!id_usuario) {
        setMessage('Usuario no identificado');
        return;
      }

      await axios.post(`http://localhost:3000/api/reservas/${reserva.id_reserva}/cancel`, { id_usuario }, { headers: { Authorization: `Bearer ${token}` } });

      setMessage(`Reserva #${reserva.id_reserva} cancelada correctamente.`);
      // Actualiza la UI para que la reserva aparezca como 'Cancelada'
      setReservas(prev => prev.map(r => r.id_reserva === reserva.id_reserva ? { ...r, estado: 'Cancelada' } : r));

    } catch (error) {
      if (axios.isAxiosError(error)) {
        const serverError = error as AxiosError<ApiErrorResponse>;
        setMessage(serverError.response?.data?.message || 'Error al cancelar la reserva.');
      } else {
        setMessage('Ocurrió un error inesperado durante la cancelación.');
      }
    }
  };

  if (loading) {
    return <div className="reservations-container"><h2>Cargando tus reservas...</h2></div>;
  }

  return (
    <div className="reservations-container">
      <h2>Mis Reservas</h2>
      {message && <p className="message">{message}</p>}
      <div className="reservations-list">
        {reservas.length === 0 ? (
          <p>No tienes reservas.</p>
        ) : (
          reservas.map(reserva => (
            <div key={reserva.id_reserva} className="reservation-card">
              <div className="card-header">
                <strong>Reserva #{reserva.id_reserva}</strong>
                <span className={`status ${reserva.estado.toLowerCase()}`}>{reserva.estado}</span>
              </div>
              <div className="card-body">
                <p><strong>Vuelo:</strong> {reserva.vuelos[0].numero_vuelo} ({reserva.vuelos[0].origen} a {reserva.vuelos[0].destino})</p>
                <p><strong>Fecha de Creación:</strong> {new Date(reserva.fecha_creacion).toLocaleString()}</p>
                <p><strong>Total a Pagar:</strong> ${reserva.monto_total}</p>
              </div>
              {reserva.estado === 'Pendiente' && (
                <div className="card-footer">
                  <button onClick={() => handleBuyTicket(reserva)} className="buy-button">Comprar Billete</button>
                  <button onClick={() => handleCancelReserva(reserva)} className="cancel-button">Cancelar</button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default MyReservations;