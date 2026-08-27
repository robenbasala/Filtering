import { Card, CardContent } from '../../components/ui/Card';

export default function PlaceholderPage({ title, description }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-gray-500 mt-1">{description}</p>
      </div>
      <Card>
        <CardContent className="py-16 text-center">
          <p className="text-gray-400">Coming soon — this feature is on the roadmap.</p>
        </CardContent>
      </Card>
    </div>
  );
}
