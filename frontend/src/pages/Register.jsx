import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api.js';
import { homeFor } from './Login.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await register(form);
      if (u.requiresVerification) {
        navigate('/verify-email', { state: { email: u.email, demoCode: u.demoCode } });
      } else {
        navigate(homeFor(u.role));
      }
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="narrow card pad">
      <h2>Create your account</h2>
      {error && <p className="alert">{error}</p>}
      <form onSubmit={submit} className="stack">
        <label>Name<input required value={form.name} onChange={set('name')} /></label>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
        <label>Password (min 6 characters)<input type="password" minLength={6} required value={form.password} onChange={set('password')} /></label>
        <label>I want to
          <select value={form.role} onChange={set('role')}>
            <option value="customer">Book tables</option>
            <option value="owner">List my restaurant</option>
          </select>
        </label>
        <button className="btn" disabled={busy}>{busy ? 'Creating...' : 'Sign up'}</button>
      </form>
      <p className="muted">Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}
