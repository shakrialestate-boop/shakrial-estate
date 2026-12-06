import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from './AdminApp.jsx';
import EditorForm from './EditorForm.jsx';
import { settingsSections } from './resources.js';
import { Settings } from 'lucide-react';
import PageTitle from './PageTitle.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';

export default function SettingsPage() {
  const { guard } = useAuth();
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/settings').catch(guard).then(setSettings).catch((e) => setError(e.message));
  }, [guard]);

  if (error) return <p role="alert" className="text-error">{error}</p>;
  if (!settings) return <div className="max-w-measure space-y-4">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-control w-full" />)}</div>;

  return (
    <div className="max-w-measure space-y-6">
      <PageTitle icon={Settings} color="yellow" title="Settings" sub="Contact details, company info and links used across the site" />
      <EditorForm
        sections={settingsSections}
        source={settings}
        onSave={async (values) => setSettings(await api('/admin/settings', { method: 'PUT', body: values }).catch(guard))}
        submitLabel="Save settings"
        successMessage="Settings saved. The website shows them on the next visit."
      />
    </div>
  );
}
