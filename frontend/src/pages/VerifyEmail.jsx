import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { homeFor } from './Login.jsx';

export default function VerifyEmail() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { save } = useAuth();
  const [email, setEmail] = useState(state?.email || '');
  const [code, setCode] = useState(state?.demoCode || '');
  const [demoCode, setDemoCode] = useState(state?.demoCode || '');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const verify = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMsg('');
    try {
      const { data } = await api.post('/auth/verify-email', { email, code });
      const user = save(data);
      navigate(homeFor(user.role));
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    setError('');
    setMsg('');
    try {
      const { data } = await api.post('/auth/resend-code', { email });
      setDemoCode(data.demoCode || '');
      if (data.demoCode) setCode(data.demoCode);
      setMsg(data.message);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="narrow card pad">
      <h2>Verify your email</h2>
      <p className="muted">Enter the 6-digit code sent to your email to finish creating your account.</p>
      {demoCode && (
        <p className="ok">Demo mode — no email was sent. Your code is <strong>{demoCode}</strong></p>
      )}
      {msg && <p className="ok">{msg}</p>}
      {error && <p className="alert">{error}</p>}
      <form onSubmit={verify} className="stack">
        <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Verification code
          <input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
        </label>
        <button className="btn" disabled={busy}>{busy ? 'Verifying...' : 'Verify email'}</button>
      </form>
      <p className="muted">Didn't get a code? <button type="button" className="link-btn" disabled={busy || !email} onClick={resend}>Send a new code</button></p>
      <p className="muted"><Link to="/login">Back to log in</Link></p>
    </div>
  );
}
