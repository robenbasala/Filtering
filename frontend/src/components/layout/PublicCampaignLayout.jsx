export function PublicCampaignLayout({ children, campaign }) {
  const primaryColor = campaign?.primaryColor || '#facc15';

  return (
    <div className="min-h-screen bg-white" style={{ '--campaign-primary': primaryColor }}>
      {children}
    </div>
  );
}
