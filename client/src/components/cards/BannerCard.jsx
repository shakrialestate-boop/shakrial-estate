import Card from '../ui/Card.jsx';

/** Outlined strip with a heading, a line of text and one action (or any content). */
export default function BannerCard({ title, text, action, level = 'h3' }) {
  const Heading = level;
  return (
    <Card tone="outline" className="flex flex-col items-start gap-6 p-card md:flex-row md:items-center md:justify-between">
      <div className="space-y-2">
        <Heading className={level === 'h2' ? 'text-h2' : 'text-h3'}>{title}</Heading>
        {text && <p className="max-w-measure text-muted">{text}</p>}
      </div>
      {action}
    </Card>
  );
}
