import { useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Field from '../components/ui/Field.jsx';
import Logo from '../components/layout/Logo.jsx';
import { api } from '../lib/api.js';
import { Stripe } from './ui.jsx';

export default function LoginPage({ onLogin }) {
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      onLogin(await api('/auth/login', { method: 'POST', body: values }));
    } catch (err) {
      setError(err.status === 400 ? 'Enter your email and password.' : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main id="main" className="ui-sharp flex min-h-screen items-center justify-center bg-surface p-gutter">
      <form onSubmit={submit} className="w-full max-w-measure-heading border bg-white shadow-raised">
        <Stripe />
        <div className="space-y-5 p-panel">
          <div className="flex items-center gap-3">
            <Logo small />
            <div>
              <h1 className="text-title">Shakrial Admin</h1>
              <p className="text-small text-muted">Log in to manage the website</p>
            </div>
          </div>
          <Field label="Email" type="email" autoComplete="username" required value={values.email}
            onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))} />
          <Field label="Password" type="password" autoComplete="current-password" required value={values.password}
            onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))} />
          {error && <p role="alert" className="text-small text-pop-red">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</Button>
        </div>
      </form>
    </main>
  );
}
