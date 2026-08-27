import { useParams, Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function DonationCancel() {
  const { slug } = useParams();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full text-center bg-white rounded-2xl shadow-lg p-8">
        <XCircle size={48} className="mx-auto text-gray-400 mb-6" />
        <h1 className="text-2xl font-bold text-gray-900">Donation Cancelled</h1>
        <p className="text-gray-500 mt-2">
          Your donation was not completed. You can try again anytime.
        </p>
        <Link to={`/campaign/${slug}`} className="block mt-8">
          <Button variant="brand" className="w-full">Return to Campaign</Button>
        </Link>
      </div>
    </div>
  );
}
