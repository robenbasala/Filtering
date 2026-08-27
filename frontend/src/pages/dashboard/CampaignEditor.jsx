import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Save, Eye, Copy, Rocket, ArrowLeft } from 'lucide-react';
import { campaignApi } from '../../api/campaignApi';
import { getErrorMessage } from '../../api/client';
import { buildCampaignUrl, slugify } from '../../utils/buildCampaignUrl';
import { buildCampaignPayload } from '../../utils/buildCampaignPayload';
import { isValidUuid } from '../../utils/isValidUuid';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Switch } from '../../components/ui/Switch';
import { Tabs } from '../../components/ui/Tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { FileUpload } from '../../components/ui/FileUpload';
import { RichTextEditor } from '../../components/ui/RichTextEditor';
import { ColorPicker } from '../../components/ui/ColorPicker';
import { LayoutSelector } from '../../components/campaign/LayoutSelector';
import { CampaignPreview } from '../../components/campaign/CampaignPreview';
import { Select } from '../../components/ui/Select';

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY',
].map((s) => ({ value: s, label: s }));

const defaultForm = {
  title: '',
  slug: '',
  goalAmount: '',
  bonusGoalAmount: '',
  shortStory: '',
  storyHtml: '',
  featuredImageUrl: null,
  customDomainEnabled: false,
  customDomain: '',
  startDate: '',
  endDate: '',
  primaryColor: '#facc15',
  secondaryColor: '#22c55e',
  layoutType: 'HERO',
  presetTitle: '',
  recurringPresetTitle: '',
  showPresetImage: false,
  showTeamImage: false,
  sliderMode: '',
  sliderTime: '',
  sliderHeightSm: '',
  sliderHeightMd: '',
  sliderHeightLg: '',
  hideAmountRaised: false,
  hideRecentDonationsBox: false,
  campaignArchived: false,
  confettiEnabled: false,
  processingFeeDiamondEnabled: true,
  defaultDonationAmountEnabled: false,
  defaultDonationAmount: '',
  matchersEnabled: false,
  minimumDonationAmount: '5',
  allowProcessingFeeCover: true,
  disableCampaignTitle: false,
  disableSideBox: false,
  disableShare: false,
  disableAddTeam: false,
  disablePreset: false,
  disableDonors: false,
  disableTeamList: false,
  disablePhoneDonations: false,
  disableSlider: false,
  fundraiserEmail: '',
  sendEmailToFundraiser: false,
  fundraiserPhone: '',
  organizationDisplayName: '',
  organizationWebsite: '',
  specialInstructions: '',
  presets: [],
  widgets: [],
};

function campaignToForm(campaign) {
  if (!campaign) return defaultForm;
  return {
    ...defaultForm,
    ...campaign,
    goalAmount: campaign.goalAmount?.toString() || '',
    bonusGoalAmount: campaign.bonusGoalAmount?.toString() || '',
    defaultDonationAmount: campaign.defaultDonationAmount?.toString() || '',
    minimumDonationAmount: campaign.minimumDonationAmount?.toString() || '5',
    startDate: campaign.startDate ? campaign.startDate.slice(0, 10) : '',
    endDate: campaign.endDate ? campaign.endDate.slice(0, 10) : '',
    presets: campaign.presets || [],
    widgets: campaign.widgetBlocks || [],
  };
}

export default function CampaignEditor() {
  const { id } = useParams();
  const isNew = id === 'new' || !isValidUuid(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(defaultForm);
  const [dirty, setDirty] = useState(false);
  const [advancedTab, setAdvancedTab] = useState('campaign');
  const [themeTab, setThemeTab] = useState('appearance');
  const [slugManual, setSlugManual] = useState(false);

  const { data: campaignData, isLoading, isError: loadError } = useQuery({
    queryKey: ['campaign', id],
    queryFn: () => campaignApi.get(id).then((r) => r.data.campaign),
    enabled: !isNew && isValidUuid(id),
    retry: false,
  });

  useEffect(() => {
    if (campaignData) {
      setForm(campaignToForm(campaignData));
      setSlugManual(true);
    }
  }, [campaignData]);

  useEffect(() => {
    const handler = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const update = useCallback((field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'title' && !slugManual && isNew) {
        next.slug = slugify(value);
      }
      return next;
    });
    setDirty(true);
  }, [slugManual, isNew]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = buildCampaignPayload(form);

      if (isNew) {
        const { data } = await campaignApi.create(payload);
        return { campaign: data.campaign, created: true };
      }

      try {
        const { data } = await campaignApi.update(id, payload);
        return { campaign: data.campaign, created: false };
      } catch (err) {
        if (err.response?.status === 404) {
          const { data } = await campaignApi.create(payload);
          return { campaign: data.campaign, created: true };
        }
        throw err;
      }
    },
    onSuccess: ({ campaign, created }) => {
      setDirty(false);
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaign saved');
      if (created) {
        navigate(`/dashboard/campaigns/${campaign.id}`, { replace: true });
      } else {
        queryClient.invalidateQueries({ queryKey: ['campaign', id] });
      }
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const publishMutation = useMutation({
    mutationFn: () => campaignApi.publish(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaign', id] });
      toast.success('Campaign published!');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const addPreset = () => {
    update('presets', [
      ...form.presets,
      { title: 'New Preset', amount: '18', sortOrder: form.presets.length },
    ]);
  };

  const updatePreset = (index, field, value) => {
    const presets = [...form.presets];
    presets[index] = { ...presets[index], [field]: value };
    update('presets', presets);
  };

  const removePreset = (index) => {
    update('presets', form.presets.filter((_, i) => i !== index));
  };

  const updateWidget = (type, field, value) => {
    const widgets = [...(form.widgets || [])];
    const idx = widgets.findIndex((w) => w.type === type);
    if (idx >= 0) {
      widgets[idx] = { ...widgets[idx], [field]: value };
    } else {
      widgets.push({ type, enabled: false, contentHtml: '', sortOrder: 0, [field]: value });
    }
    update('widgets', widgets);
  };

  const getWidget = (type) => form.widgets?.find((w) => w.type === type) || { type, enabled: false, contentHtml: '' };

  if (!isNew && isLoading) {
    return <div className="animate-pulse h-96 bg-gray-200 rounded-xl" />;
  }

  if (!isNew && loadError) {
    return (
      <div className="max-w-lg mx-auto text-center py-16 space-y-4">
        <h2 className="text-xl font-semibold">Campaign not found</h2>
        <p className="text-gray-500 text-sm">This campaign may have been deleted or the link is invalid.</p>
        <Link to="/dashboard/campaigns/new">
          <Button variant="brand">Create New Campaign</Button>
        </Link>
      </div>
    );
  }

  const publicUrl = form.slug ? buildCampaignUrl(form.slug) : '';
  const isActive = campaignData?.status === 'ACTIVE';

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/dashboard/campaigns">
            <Button variant="ghost" size="sm"><ArrowLeft size={18} /></Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{isNew ? 'New Campaign' : 'Edit Campaign'}</h1>
            {campaignData?.status && (
              <span className="text-sm text-gray-500">Status: {campaignData.status}</span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {form.slug && (
            <>
              <Button variant="secondary" size="sm" onClick={() => {
                navigator.clipboard.writeText(publicUrl);
                toast.success('Link copied!');
              }}>
                <Copy size={16} /> Copy Link
              </Button>
              {isActive && (
                <a href={publicUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="secondary" size="sm"><Eye size={16} /> Preview</Button>
                </a>
              )}
            </>
          )}
          {!isNew && campaignData?.status === 'DRAFT' && (
            <Button variant="brand" size="sm" loading={publishMutation.isPending} onClick={() => publishMutation.mutate()}>
              <Rocket size={16} /> Publish
            </Button>
          )}
          <Button loading={saveMutation.isPending} onClick={() => saveMutation.mutate()}>
            <Save size={16} /> Save
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          {/* Section 1: Cause Information */}
          <Card>
            <CardHeader><CardTitle>Cause Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Goal Amount ($)" type="number" value={form.goalAmount} onChange={(e) => update('goalAmount', e.target.value)} required />
                <Input
                  label="Bonus Goal Amount"
                  type="number"
                  value={form.bonusGoalAmount}
                  onChange={(e) => update('bonusGoalAmount', e.target.value)}
                  placeholder="Leave blank to hide"
                />
              </div>
              <Input label="Campaign Page Title" value={form.title} onChange={(e) => update('title', e.target.value)} required />
              <div>
                <Input
                  label="Campaign URL Slug"
                  value={form.slug}
                  onChange={(e) => { setSlugManual(true); update('slug', e.target.value); }}
                  disabled={isActive}
                />
                {form.slug && (
                  <p className="text-xs text-gray-500 mt-1">
                    {publicUrl}
                  </p>
                )}
                <p className="text-xs text-amber-600 mt-1 font-medium">
                  ⚠ This cannot be changed later once the campaign is active!
                </p>
              </div>
              <Switch label="Custom Domain" checked={form.customDomainEnabled} onChange={(v) => update('customDomainEnabled', v)} />
              {form.customDomainEnabled && (
                <Input label="Custom Domain" value={form.customDomain} onChange={(e) => update('customDomain', e.target.value)} placeholder="donate.yourorg.org" />
              )}
            </CardContent>
          </Card>

          {/* Section 2: Content */}
          <Card>
            <CardHeader><CardTitle>Content</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Textarea label="Short Story" value={form.shortStory} onChange={(e) => update('shortStory', e.target.value)} rows={3} />
              <RichTextEditor label="Full Story" value={form.storyHtml} onChange={(v) => update('storyHtml', v)} />
              <FileUpload label="Featured Image" value={form.featuredImageUrl} onChange={(v) => update('featuredImageUrl', v)} />
              <Button variant="secondary" size="sm" disabled>Generate With AI (coming soon)</Button>
            </CardContent>
          </Card>

          {/* Section 3: Advanced Settings */}
          <Card>
            <CardHeader><CardTitle>Advanced Settings</CardTitle></CardHeader>
            <CardContent>
              <Tabs
                tabs={[
                  { id: 'campaign', label: 'Campaign' },
                  { id: 'payment', label: 'Payment' },
                ]}
                activeTab={advancedTab}
                onChange={setAdvancedTab}
              />
              <div className="mt-4 space-y-4">
                {advancedTab === 'campaign' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input label="Start Date" type="date" value={form.startDate} onChange={(e) => update('startDate', e.target.value)} />
                      <Input label="End Date" type="date" value={form.endDate} onChange={(e) => update('endDate', e.target.value)} />
                    </div>
                    <Switch label="Matchers" checked={form.matchersEnabled} onChange={(v) => update('matchersEnabled', v)} />
                    <Switch label="Default Donation Amount" checked={form.defaultDonationAmountEnabled} onChange={(v) => update('defaultDonationAmountEnabled', v)} />
                    {form.defaultDonationAmountEnabled && (
                      <Input label="Default Amount" type="number" value={form.defaultDonationAmount} onChange={(e) => update('defaultDonationAmount', e.target.value)} />
                    )}
                    <Switch label="Confetti on donation" checked={form.confettiEnabled} onChange={(v) => update('confettiEnabled', v)} />
                    <Switch label="Processing Fee Diamond" checked={form.processingFeeDiamondEnabled} onChange={(v) => update('processingFeeDiamondEnabled', v)} />
                    <Switch label="Hide Amount Raised" checked={form.hideAmountRaised} onChange={(v) => update('hideAmountRaised', v)} />
                    <Switch label="Hide Recent Donations Box" checked={form.hideRecentDonationsBox} onChange={(v) => update('hideRecentDonationsBox', v)} />
                    <Switch label="Campaign Archived" checked={form.campaignArchived} onChange={(v) => update('campaignArchived', v)} />
                  </>
                )}
                {advancedTab === 'payment' && (
                  <>
                    <Switch label="Allow one-time donations" checked={true} onChange={() => {}} />
                    <Switch label="Allow recurring donations" checked={false} onChange={() => {}} description="Coming soon" />
                    <Input label="Minimum Donation Amount" type="number" value={form.minimumDonationAmount} onChange={(e) => update('minimumDonationAmount', e.target.value)} />
                    <Switch label="Allow donor to cover processing fee" checked={form.allowProcessingFeeCover} onChange={(v) => update('allowProcessingFeeCover', v)} />
                    <div className="pt-2">
                      <p className="text-sm font-medium text-gray-700">Suggested Donation Amounts</p>
                      <div className="mt-2 space-y-2">
                        {form.presets.map((preset, i) => (
                          <div key={i} className="flex gap-2 items-end">
                            <Input label="Title" value={preset.title} onChange={(e) => updatePreset(i, 'title', e.target.value)} className="flex-1" />
                            <Input label="Amount" type="number" value={preset.amount} onChange={(e) => updatePreset(i, 'amount', e.target.value)} className="w-28" />
                            <Button variant="ghost" size="sm" onClick={() => removePreset(i)}>×</Button>
                          </div>
                        ))}
                        <Button variant="secondary" size="sm" onClick={addPreset}>+ Add Preset</Button>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">Stripe mode: test (configure STRIPE_SECRET_KEY)</p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Theme */}
          <Card>
            <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
            <CardContent>
              <Tabs
                tabs={[
                  { id: 'appearance', label: 'Appearance' },
                  { id: 'widgets', label: 'Widgets & Features' },
                ]}
                activeTab={themeTab}
                onChange={setThemeTab}
              />
              <div className="mt-4 space-y-4">
                {themeTab === 'appearance' && (
                  <>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-3">Layout</p>
                      <LayoutSelector value={form.layoutType} onChange={(v) => update('layoutType', v)} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <ColorPicker label="Primary Color" value={form.primaryColor} onChange={(v) => update('primaryColor', v)} />
                      <ColorPicker label="Secondary Color" value={form.secondaryColor} onChange={(v) => update('secondaryColor', v)} />
                    </div>
                    <Input label="Preset Title" value={form.presetTitle} onChange={(e) => update('presetTitle', e.target.value)} />
                    <Input label="Recurring Preset Title" value={form.recurringPresetTitle} onChange={(e) => update('recurringPresetTitle', e.target.value)} />
                    <Switch label="Show Preset Image" checked={form.showPresetImage} onChange={(v) => update('showPresetImage', v)} />
                    <Switch label="Show Team Image" checked={form.showTeamImage} onChange={(v) => update('showTeamImage', v)} />
                    <Select label="Slider Mode" value={form.sliderMode || ''} onChange={(e) => update('sliderMode', e.target.value)} options={[
                      { value: '', label: 'None' },
                      { value: 'fade', label: 'Fade' },
                      { value: 'slide', label: 'Slide' },
                    ]} />
                    <div className="grid grid-cols-3 gap-3">
                      <Input label="Slider Time" value={form.sliderTime} onChange={(e) => update('sliderTime', e.target.value)} />
                      <Input label="Height SM" value={form.sliderHeightSm} onChange={(e) => update('sliderHeightSm', e.target.value)} />
                      <Input label="Height MD" value={form.sliderHeightMd} onChange={(e) => update('sliderHeightMd', e.target.value)} />
                    </div>
                    <Input label="Height LG" value={form.sliderHeightLg} onChange={(e) => update('sliderHeightLg', e.target.value)} />
                  </>
                )}
                {themeTab === 'widgets' && (
                  <>
                    {['WIDGET_1', 'WIDGET_2', 'PAYMENT_WIDGET', 'TITLE_WIDGET'].map((type) => {
                      const w = getWidget(type);
                      const label = type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
                      return (
                        <div key={type} className="border border-gray-100 rounded-lg p-4 space-y-3">
                          <Switch
                            label={label}
                            checked={w.enabled}
                            onChange={(v) => updateWidget(type, 'enabled', v)}
                          />
                          {w.enabled && (
                            <RichTextEditor
                              value={w.contentHtml}
                              onChange={(v) => updateWidget(type, 'contentHtml', v)}
                            />
                          )}
                        </div>
                      );
                    })}
                    <div className="border-t border-gray-100 pt-4 space-y-3">
                      <p className="text-sm font-medium text-gray-700">Feature Toggles</p>
                      <Switch label="Disable Campaign Title" checked={form.disableCampaignTitle} onChange={(v) => update('disableCampaignTitle', v)} />
                      <Switch label="Disable Side Box" checked={form.disableSideBox} onChange={(v) => update('disableSideBox', v)} />
                      <Switch label="Disable Share" checked={form.disableShare} onChange={(v) => update('disableShare', v)} />
                      <Switch label="Disable Add Team" checked={form.disableAddTeam} onChange={(v) => update('disableAddTeam', v)} />
                      <Switch label="Disable Preset" checked={form.disablePreset} onChange={(v) => update('disablePreset', v)} />
                      <Switch label="Disable Donors" checked={form.disableDonors} onChange={(v) => update('disableDonors', v)} />
                      <Switch label="Disable Team List" checked={form.disableTeamList} onChange={(v) => update('disableTeamList', v)} />
                      <Switch label="Disable Phone Donations" checked={form.disablePhoneDonations} onChange={(v) => update('disablePhoneDonations', v)} />
                      <Switch label="Disable Slider" checked={form.disableSlider} onChange={(v) => update('disableSlider', v)} />
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Section 5: Fundraiser Info */}
          <Card>
            <CardHeader><CardTitle>Fundraiser Info</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Input label="Fundraiser Email" type="email" value={form.fundraiserEmail} onChange={(e) => update('fundraiserEmail', e.target.value)} />
              <Switch label="Send Email To Fundraiser" checked={form.sendEmailToFundraiser} onChange={(v) => update('sendEmailToFundraiser', v)} />
              <Input label="Phone" value={form.fundraiserPhone} onChange={(e) => update('fundraiserPhone', e.target.value)} />
              <Input label="Organization" value={form.organizationDisplayName} onChange={(e) => update('organizationDisplayName', e.target.value)} />
              <Input label="Website" value={form.organizationWebsite} onChange={(e) => update('organizationWebsite', e.target.value)} />
              <Textarea label="Special Instructions" value={form.specialInstructions} onChange={(e) => update('specialInstructions', e.target.value)} />
            </CardContent>
          </Card>
        </div>

        {/* Live Preview Panel */}
        <div className="xl:col-span-1">
          <div className="sticky top-24">
            <CampaignPreview campaign={{ ...form, amountRaised: campaignData?.amountRaised || 0 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
