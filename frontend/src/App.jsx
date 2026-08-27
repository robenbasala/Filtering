import { Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { RequireAuth } from './components/layout/RequireAuth';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DashboardHome from './pages/dashboard/DashboardHome';
import CampaignList from './pages/dashboard/CampaignList';
import CampaignEditor from './pages/dashboard/CampaignEditor';
import DonationList from './pages/dashboard/DonationList';
import ManualDonation from './pages/dashboard/ManualDonation';
import Settings from './pages/dashboard/Settings';
import PlaceholderPage from './pages/dashboard/PlaceholderPage';
import PublicCampaignPage from './pages/public/PublicCampaignPage';
import DonationSuccess from './pages/public/DonationSuccess';
import DonationCancel from './pages/public/DonationCancel';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/campaign/:slug" element={<PublicCampaignPage />} />
      <Route path="/campaign/:slug/success" element={<DonationSuccess />} />
      <Route path="/campaign/:slug/cancel" element={<DonationCancel />} />

      {/* Auth routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={
        <PlaceholderPage title="Forgot Password" description="Password reset coming soon" />
      } />

      {/* Dashboard routes */}
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardHome />} />
        <Route path="campaigns" element={<CampaignList />} />
        <Route path="campaigns/new" element={<CampaignEditor />} />
        <Route path="campaigns/:id" element={<CampaignEditor />} />
        <Route path="donations" element={<DonationList />} />
        <Route path="donors" element={<DonationList />} />
        <Route path="manual-donations" element={<ManualDonation />} />
        <Route path="subscriptions" element={<PlaceholderPage title="Subscriptions" description="Recurring donation management" />} />
        <Route path="withdrawals" element={<PlaceholderPage title="Withdrawals" description="Payout and withdrawal management" />} />
        <Route path="donor-rescue" element={<PlaceholderPage title="Donor Rescue" description="Recover abandoned donations" />} />
        <Route path="phone-donate" element={<PlaceholderPage title="Phone Donate" description="Phone-based donation collection" />} />
        <Route path="donor-retention" element={<PlaceholderPage title="Donor Retention" description="Donor engagement tools" />} />
        <Route path="promote-design" element={<PlaceholderPage title="Promote Design" description="Marketing and promotion tools" />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
