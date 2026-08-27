import { Facebook, Twitter, Link2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { buildCampaignUrl } from '../../utils/buildCampaignUrl';

export function ShareButtons({ slug, title }) {
  const url = buildCampaignUrl(slug);
  const text = encodeURIComponent(`Support: ${title}`);

  const copyLink = () => {
    navigator.clipboard.writeText(url);
    toast.success('Link copied!');
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-500 mr-1">Share:</span>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600"
      >
        <Facebook size={16} />
      </a>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${text}`}
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600"
      >
        <Twitter size={16} />
      </a>
      <a
        href={`mailto:?subject=${text}&body=${encodeURIComponent(url)}`}
        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600"
      >
        <Mail size={16} />
      </a>
      <button
        onClick={copyLink}
        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600"
      >
        <Link2 size={16} />
      </button>
    </div>
  );
}
