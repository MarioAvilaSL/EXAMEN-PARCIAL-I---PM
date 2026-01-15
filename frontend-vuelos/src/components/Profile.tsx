import { useEffect, useState } from 'react';
import axios from 'axios';
import './forms.css';

interface ProfileData {
  id_usuario: number;
  nombre_completo: string;
  email: string;
  tarjeta: string | null;
}

const Profile = () => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [numeroTarjeta, setNumeroTarjeta] = useState('');
  const [saveCard, setSaveCard] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) return;
      try {
        const resp = await axios.get('http://localhost:3000/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
        setProfile(resp.data);
        setNombre(resp.data.nombre_completo);
        setEmail(resp.data.email);
      } catch (err) {
        setMessage('Error al cargar perfil');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const token = localStorage.getItem('authToken');
    if (!token) { setMessage('No autenticado'); return; }
    try {
      const payload: any = {};
      if (nombre && nombre !== profile?.nombre_completo) payload.nombre_completo = nombre;
      if (email && email !== profile?.email) payload.email = email;
      if (password) payload.password = password;
      if (numeroTarjeta) { payload.numero_tarjeta = numeroTarjeta; payload.save_card = saveCard; }
      const resp = await axios.put('http://localhost:3000/api/auth/me', payload, { headers: { Authorization: `Bearer ${token}` } });
      setProfile(resp.data);
      setMessage('Perfil actualizado correctamente');
      setPassword(''); setNumeroTarjeta(''); setSaveCard(false);
    } catch (err: any) {
      setMessage(err?.response?.data?.message || 'Error al actualizar');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('¿Estás seguro de eliminar tu cuenta? Esta acción no se puede deshacer.')) return;
    const token = localStorage.getItem('authToken');
    if (!token) return setMessage('No autenticado');
    try {
      await axios.delete('http://localhost:3000/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      // eliminar token y forzar logout
      localStorage.removeItem('authToken');
      window.location.reload();
    } catch (err: any) {
      setMessage(err?.response?.data?.message || 'Error al eliminar cuenta');
    }
  };

  if (loading) return <div className="form-container">Cargando perfil...</div>;

  return (
    <div className="form-container">
      <h2>Mi Perfil</h2>
      {message && <p className="message">{message}</p>}
      {profile && (
        <form onSubmit={handleUpdate}>
          <div className="form-group">
            <label>Nombre Completo:</label>
            <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Correo Electrónico:</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Nueva Contraseña (dejar en blanco para mantener):</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Tarjeta guardada:</label>
            <input type="text" value={profile.tarjeta || 'No hay tarjeta guardada'} readOnly />
          </div>
          <div className="form-group">
            <label>Agregar/Actualizar número de tarjeta:</label>
            <input type="text" value={numeroTarjeta} onChange={(e) => setNumeroTarjeta(e.target.value)} placeholder="1234 5678 9012 3456" />
            <div style={{ marginTop: '8px' }}>
              <label style={{ fontWeight: 500 }}>
                <input type="checkbox" checked={saveCard} onChange={(e) => setSaveCard(e.target.checked)} /> Guardar tarjeta en mi perfil
              </label>
            </div>
          </div>
          <button type="submit">Actualizar Perfil</button>
        </form>
      )}
      <hr />
      <button onClick={handleDelete} style={{ backgroundColor: '#e74c3c', color: 'white', marginTop: '12px' }}>Eliminar Cuenta</button>
    </div>
  );
};

export default Profile;
