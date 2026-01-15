import { useState } from 'react';
import axios, { AxiosError } from 'axios';
import './forms.css';

// Definimos una interfaz para la función que se pasará como prop
interface LoginProps {
  onLoginSuccess: (token: string) => void;
}

interface ApiErrorResponse {
  message: string;
}

const Login = ({ onLoginSuccess }: LoginProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    try {
      // Llamamos al endpoint de login del backend
      const response = await axios.post('http://localhost:3000/api/auth/login', {
        email: email,
        password: password,
      });

      // Si el login es exitoso, llamamos a la función del padre
      onLoginSuccess(response.data.token);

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
    <div className="form-container">
      <h2>Iniciar Sesión</h2>
      <form onSubmit={handleSubmit}>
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
        <button type="submit">Ingresar</button>
      </form>
      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default Login;