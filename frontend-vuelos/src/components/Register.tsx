import { useState } from 'react';
import axios, { AxiosError } from 'axios'; // Importa AxiosError
import './forms.css';

// Definimos un tipo para la respuesta de error esperada de nuestra API
interface ApiErrorResponse {
  message: string;
}

const Register = () => {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [numeroTarjeta, setNumeroTarjeta] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(''); // Limpiamos el mensaje anterior

    try {
      const payload: any = {
        nombre_completo: nombre,
        email: email,
        password: password,
      };
      if (numeroTarjeta.trim()) payload.numero_tarjeta = numeroTarjeta.trim();

      const response = await axios.post('http://localhost:3000/api/auth/register', payload);
      setMessage(response.data.message);
      
      
    } catch (error) {
      // Verificamos si el error es una instancia de AxiosError
      if (axios.isAxiosError(error)) {
        const serverError = error as AxiosError<ApiErrorResponse>;
        if (serverError && serverError.response) {
          // Si es un error de Axios con respuesta, mostramos el mensaje del servidor
          setMessage(serverError.response.data.message);
        }
      } else {
        // Para cualquier otro tipo de error
        setMessage('Ocurrió un error inesperado al conectar con el servidor.');
      }
    }
  };

  return (
    <div className="form-container">
      <h2>Registro de Nuevo Usuario</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nombre Completo:</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Correo Electrónico:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Contraseña:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Número de Tarjeta (opcional):</label>
          <input
            type="text"
            value={numeroTarjeta}
            onChange={(e) => setNumeroTarjeta(e.target.value)}
            placeholder="1234 5678 9012 3456"
          />
        </div>
        <button type="submit">Registrarse</button>
      </form>
      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default Register;