import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: '#1a1d2e',
      padding: '16px 32px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid #2e3250'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '22px' }}>📋</span>
        <span style={{ fontWeight: '800', fontSize: '20px', color: '#4f9cf9' }}>TaskBoard</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <span style={{ color: '#6b7599', fontSize: '14px' }}>Hola, <strong style={{ color: '#e8eaf2' }}>{user?.name}</strong></span>
        <button onClick={handleLogout} style={{
          background: 'transparent',
          border: '1px solid #2e3250',
          color: '#6b7599',
          padding: '6px 14px',
          borderRadius: '4px',
          fontSize: '13px',
          transition: 'all 0.2s'
        }}>
          Cerrar sesión
        </button>
      </div>
    </nav>
  );
}