import { api } from '../lib/api.js';
import { useAuth } from './AdminApp.jsx';
import EditorForm from './EditorForm.jsx';
import { UserCog } from 'lucide-react';
import PageTitle from './PageTitle.jsx';

const fields = [
  { name: 'current', label: 'Current password', type: 'password' },
  { name: 'next', label: 'New password', type: 'password', help: 'At least 10 characters. Other devices will be logged out.' },
];

export default function AccountPage() {
  const { guard, user } = useAuth();
  return (
    <div className="max-w-measure space-y-6">
      <PageTitle icon={UserCog} color="blue" title="Account" sub={`Logged in as ${user.email}`} />
      <EditorForm
        sections={[{ title: 'Change password', fields }]}
        source={{}}
        submitLabel="Change password"
        successMessage="Password changed. Other devices are logged out."
        onSave={(values) => api('/auth/password', { method: 'POST', body: values }).catch(guard)}
      />
    </div>
  );
}
