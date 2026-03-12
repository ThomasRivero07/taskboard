import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('https://taskboard-hkh1.onrender.com/api/auth/register', form);
      login(res.data.user, res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrarse');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#1a1d2e', padding: '40px', borderRadius: '8px', width: '100%', maxWidth: '400px', border: '1px solid #2e3250' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <span style={{ fontSize: '40px' }}>📋</span>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#4f9cf9', marginTop: '8px' }}>TaskBoard</h1>
          <p style={{ color: '#6b7599', fontSize: '14px', marginTop: '4px' }}>Creá tu cuenta gratis</p>
        </div>

        {error && <div style={{ background: 'rgba(249,79,106,0.1)', border: '1px solid rgba(249,79,106,0.3)', color: '#f94f6a', padding: '10px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '13px' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '11px', color: '#6b7599', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Nombre</label>
            <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
              style={{ width: '100%', background: '#0f1117', border: '1px solid #2e3250', color: '#e8eaf2', padding: '10px 14px', borderRadius: '4px', fontSize: '14px' }}
              placeholder="Tu nombre" required />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '11px', color: '#6b7599', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Email</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
              style={{ width: '100%', background: '#0f1117', border: '1px solid #2e3250', color: '#e8eaf2', padding: '10px 14px', borderRadius: '4px', fontSize: '14px' }}
              placeholder="tu@email.com" required />
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '11px', color: '#6b7599', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Contraseña</label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
              style={{ width: '100%', background: '#0f1117', border: '1px solid #2e3250', color: '#e8eaf2', padding: '10px 14px', borderRadius: '4px', fontSize: '14px' }}
              placeholder="••••••••" required />
          </div>
          <button type="submit" style={{ width: '100%', background: '#4f9cf9', color: '#000', border: 'none', padding: '12px', borderRadius: '4px', fontWeight: '700', fontSize: '15px' }}>
            Crear cuenta
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#6b7599' }}>
          ¿Ya tenés cuenta? <Link to="/login" style={{ color: '#4f9cf9', textDecoration: 'none', fontWeight: '600' }}>Iniciá sesión</Link>
        </p>
      </div>
    </div>
  );
}