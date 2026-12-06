import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { api } from '../lib/api.js';
import { useAuth } from './AdminApp.jsx';
import EditorForm from './EditorForm.jsx';
import PageTitle from './PageTitle.jsx';

export default function ResourceForm({ name, config }) {
  const { id } = useParams();
  const { guard, scheduleDelete } = useAuth();
  const navigate = useNavigate();
  const created = useLocation().state?.created;
  const [item, setItem] = useState(id ? undefined : {});
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api(`${config.endpoint}/${id}`).catch(guard).then(setItem).catch((e) => setError(e.message));
  }, [id, config.endpoint, guard]);

  const save = async (values) => {
    const saved = id
      ? await api(`${config.endpoint}/${id}`, { method: 'PUT', body: values }).catch(guard)
      : await api(config.endpoint, { method: 'POST', body: values }).catch(guard);
    if (!id) navigate(`/admin/${name}/${saved.id}`, { replace: true, state: { created: true } });
    else setItem(saved);
  };

  const remove = () => {
    const label = config.columns.find((c) => c.main).value(item);
    scheduleDelete({ label, url: `${config.endpoint}/${id}`, restore: () => navigate(`/admin/${name}/${id}`) });
    navigate(`/admin/${name}`);
  };

  if (error) return <p role="alert" className="text-pop-red">{error}</p>;
  if (item === undefined) {
    return (
      <div className="max-w-measure space-y-4">
        <Skeleton className="h-8 w-1/2" />
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-control w-full" />)}
      </div>
    );
  }

  return (
    <div className="max-w-measure space-y-6">
      <PageTitle icon={config.icon} color={config.tone} title={id ? `Edit ${config.singular}` : `New ${config.singular}`} sub={item.ref ? `Property ID ${item.ref}` : undefined} />
      <EditorForm
        key={item.id ?? 'new'}
        sections={[{ fields: config.fields }]}
        source={item}
        onSave={save}
        initialStatus={created ? 'saved' : 'idle'}
        footer={(
          <>
            <Button to={`/admin/${name}`} variant="outline" icon={ArrowLeft}>Back</Button>
            {id && <Button variant="outline" icon={Trash2} onClick={remove} className="text-pop-red md:ml-auto">Delete</Button>}
          </>
        )}
      />
    </div>
  );
}
