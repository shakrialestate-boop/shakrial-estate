import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useTitle } from '../hooks/useTitle.js';
import AdminLayout from './AdminLayout.jsx';
import LoginPage from './LoginPage.jsx';
import Dashboard from './Dashboard.jsx';
import ResourceList from './ResourceList.jsx';
import ResourceForm from './ResourceForm.jsx';
import SettingsPage from './SettingsPage.jsx';
import AccountPage from './AccountPage.jsx';
import CommandMenu from './CommandMenu.jsx';
import { ToastStack, useToastsAndDeletes } from './Toasts.jsx';
import { resources } from './resources.js';

const AdminContext = createContext(null);
export const useAuth = () => useContext(AdminContext);

export default function AdminApp() {
  useTitle('Admin');
  const [user, setUser] = useState(undefined); // undefined = checking
  const [commandOpen, setCommandOpen] = useState(false);
  const { toasts, toast, dismiss, scheduleDelete, flush } = useToastsAndDeletes();

  useEffect(() => {
    api('/auth/me').then(setUser).catch(() => setUser(null));
  }, []);

  const logout = useCallback(async () => {
    flush();
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
  }, [flush]);

  /** Any 401 from an admin call sends the user back to the login form. */
  const guard = useCallback((error) => {
    if (error?.status === 401) setUser(null);
    throw error;
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [user]);

  if (user === undefined) return <p role="status" className="p-8 text-muted">Checking your session…</p>;
  if (!user) return <LoginPage onLogin={setUser} />;

  return (
    <AdminContext.Provider value={{ user, logout, guard, toast, scheduleDelete, openCommand: () => setCommandOpen(true) }}>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          {Object.entries(resources).map(([key, config]) => (
            <Route key={key} path={key}>
              <Route index element={<ResourceList key={key} name={key} config={config} />} />
              <Route path="new" element={<ResourceForm key={`${key}-new`} name={key} config={config} />} />
              <Route path=":id" element={<ResourceForm key={`${key}-edit`} name={key} config={config} />} />
            </Route>
          ))}
          <Route path="settings" element={<SettingsPage />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Route>
      </Routes>
      <CommandMenu open={commandOpen} onClose={() => setCommandOpen(false)} logout={logout} />
      <div className="ui-sharp"><ToastStack toasts={toasts} dismiss={dismiss} /></div>
    </AdminContext.Provider>
  );
}
