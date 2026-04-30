import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { PageTemplate } from "./pages/PageTemplate";

const descriptions: Record<string, string> = {
  dashboard: "At-a-glance status for users, devices, policy health, and live protection.",
  users: "Manage admins/viewers and assign RBAC roles per organization.",
  devices: "Device registry, force sync, remote lock, and online/offline visibility.",
  policies: "Create strict policies and assign to users/devices with lock controls.",
  whitelist: "Manage exact, wildcard, and URL allow rules with temporary expirations.",
  blacklist: "Global override deny-list rules that always win over allow-list entries.",
  "image-filter-settings": "Configure skin blur, offensive blur, and human-removal enforcement levels.",
  "access-requests": "Review and approve/deny user access requests in real-time.",
  logs: "Ingested events from clients for forensic and compliance workflows.",
  reports: "Export trends (allowed/blocked/events) to analytics artifacts.",
  "system-health": "Service uptime, sync errors, queue pressure, and latency observability.",
  "organization-settings": "Tenant-level settings, security posture, and subscription controls.",
};

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {Object.entries(descriptions).map(([path, description]) => (
          <Route key={path} path={`/${path}`} element={<PageTemplate title={path.replaceAll("-", " ")} description={description} />} />
        ))}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
