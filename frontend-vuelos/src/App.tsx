import { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import FlightSearch from './components/FlightSearch';
import FlightDetails from './components/FlightDetails';
import MyReservations from './components/MyReservations';
import FlightList from './components/FlightList';
import HomePage from './components/HomePage';
import Profile from './components/Profile';
import './App.css';

function App() {
  // --- ESTADOS DE LA APLICACIÓN ---

  // Guarda el token JWT para saber si el usuario está autenticado
  const [token, setToken] = useState<string | null>(null);
  
  // Controla si se muestra el formulario de Login o el de Registro
  const [showLogin, setShowLogin] = useState(true);
  
  // Controla qué vista principal se muestra después de iniciar sesión
  const [currentView, setCurrentView] = useState<'home' | 'search' | 'details' | 'reservations' | 'list' | 'profile'>('home');
  
  // Guarda el ID del vuelo que el usuario ha seleccionado para ver en detalle
  const [selectedFlightId, setSelectedFlightId] = useState<number | null>(null);

  // --- EFECTOS Y FUNCIONES ---

  // Este efecto se ejecuta solo una vez, cuando la aplicación carga por primera vez
  useEffect(() => {
    // Busca un token en el almacenamiento local del navegador para mantener la sesión iniciada
    const storedToken = localStorage.getItem('authToken');
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  // Función que se ejecuta cuando el login es exitoso
  const handleLoginSuccess = (newToken: string) => {
    localStorage.setItem('authToken', newToken); // Guarda el token para persistir la sesión
    setToken(newToken);
    // Al iniciar sesión, llevar al usuario a la página principal (HomePage)
    setCurrentView('home');
  };

  // Función para cerrar la sesión del usuario
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setToken(null);
    setCurrentView('search'); // Regresa a la vista de búsqueda por defecto
    setSelectedFlightId(null);
  };

  // Función para cambiar a la vista de detalles de un vuelo
  const handleFlightSelect = (flightId: number) => {
    setSelectedFlightId(flightId);
    setCurrentView('details');
  };

  // Función para regresar a la vista de búsqueda desde los detalles
  const handleBackToSearch = () => {
    setSelectedFlightId(null);
    setCurrentView('search');
  };

  // --- RENDERIZADO CONDICIONAL ---

  // Si NO hay token, muestra la pantalla de autenticación (Login o Registro)
  if (!token) {
    return (
      <div>
        {showLogin ? (
          <>
            <Login onLoginSuccess={handleLoginSuccess} />
            <p style={{ textAlign: 'center' }}>
              ¿No tienes una cuenta?{' '}
              <button onClick={() => setShowLogin(false)} style={{ all: 'unset', color: 'blue', cursor: 'pointer' }}>
                Regístrate
              </button>
            </p>
          </>
        ) : (
          <>
            <Register />
            <p style={{ textAlign: 'center' }}>
              ¿Ya tienes una cuenta?{' '}
              <button onClick={() => setShowLogin(true)} style={{ all: 'unset', color: 'blue', cursor: 'pointer' }}>
                Inicia Sesión
              </button>
            </p>
          </>
        )}
      </div>
    );
  }

  // Si HAY token, muestra la aplicación principal con todas sus funcionalidades
  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <h1>AeroViajes</h1>
          </div>
          <nav className="main-nav">
            <button 
              className={`nav-button ${currentView === 'home' ? 'active' : ''}`}
              onClick={() => setCurrentView('home')}
            >
              Inicio
            </button>
            <button 
              className={`nav-button ${currentView === 'search' ? 'active' : ''}`}
              onClick={() => setCurrentView('search')}
            >
              Buscar Vuelos
            </button>
            <button 
              className={`nav-button ${currentView === 'list' ? 'active' : ''}`}
              onClick={() => setCurrentView('list')}
            >
              Listar Vuelos
            </button>
            <button 
              className={`nav-button ${currentView === 'profile' ? 'active' : ''}`}
              onClick={() => setCurrentView('profile')}
            >
              Mi Perfil
            </button>
            <button 
              className={`nav-button ${currentView === 'reservations' ? 'active' : ''}`}
              onClick={() => setCurrentView('reservations')}
            >
              Mis Reservas
            </button>
          </nav>
          <button onClick={handleLogout} className="logout-button">Cerrar Sesión</button>
        </div>
      </header>
      <main className="main-content">
        {currentView === 'home' && <HomePage onActionClick={(view) => setCurrentView(view)} />}
        {currentView === 'search' && <FlightSearch onFlightSelect={handleFlightSelect} />}
        {currentView === 'list' && <FlightList />}
  {currentView === 'profile' && <Profile />}
        {currentView === 'details' && selectedFlightId && (
          <FlightDetails flightId={selectedFlightId} onBack={handleBackToSearch} />
        )}
        {currentView === 'reservations' && <MyReservations />}
      </main>
    </div>
  );
}

export default App;