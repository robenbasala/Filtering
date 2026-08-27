const publicAppUrl = import.meta.env.VITE_PUBLIC_APP_URL || 'http://localhost:5173';

export function buildCampaignUrl(slug) {
  return `${publicAppUrl}/campaign/${slug}`;
}

export function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
