import './HomePage.css';

interface HomePageProps {
  onActionClick: (view: 'search' | 'list' | 'reservations') => void;
}

const HomePage = ({ onActionClick }: HomePageProps) => {
  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <h1>Bienvenido a AeroViajes</h1>
          <p>Tu destino soñado está a solo un clic de distancia</p>
          <button className="cta-button" onClick={() => onActionClick('search')}>
            Reserva tu vuelo ahora
          </button>
        </div>
      </section>

      <section className="features-section">
        <h2>¿Por qué elegir AeroViajes?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <i className="feature-icon">✈️</i>
            <h3>Vuelos Directos</h3>
            <p>Conexiones directas a los destinos más importantes</p>
          </div>
          <div className="feature-card">
            <i className="feature-icon">💰</i>
            <h3>Mejores Precios</h3>
            <p>Tarifas competitivas y ofertas especiales</p>
          </div>
          <div className="feature-card">
            <i className="feature-icon">🛡️</i>
            <h3>Seguridad Garantizada</h3>
            <p>Tu seguridad es nuestra prioridad</p>
          </div>
          <div className="feature-card">
            <i className="feature-icon">🎫</i>
            <h3>Reservas Flexibles</h3>
            <p>Cambios y cancelaciones sin complicaciones</p>
          </div>
        </div>
      </section>

      <section className="about-section">
        <div className="about-content">
          <h2>Quiénes Somos</h2>
          <p>
            AeroViajes es una empresa líder en el sector de viajes aéreos, comprometida
            con brindar la mejor experiencia a nuestros clientes desde 2020. Nos
            especializamos en conectar personas y destinos, haciendo que cada viaje
            sea una experiencia memorable.
          </p>
          <p>
            Nuestra misión es hacer que viajar sea accesible, cómodo y seguro para
            todos nuestros pasajeros, ofreciendo un servicio de calidad y atención
            personalizada.
          </p>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-content">
          <h2>Comienza Tu Próxima Aventura</h2>
          <div className="cta-buttons">
            <button onClick={() => onActionClick('search')} className="primary-button">
              Buscar Vuelos
            </button>
            <button onClick={() => onActionClick('list')} className="secondary-button">
              Ver Todos los Vuelos
            </button>
            <button onClick={() => onActionClick('reservations')} className="secondary-button">
              Mis Reservas
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;