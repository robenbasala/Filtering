import { useEffect, useState } from "react";
import { apiClient } from "../lib/api";

type Device = {
  id: string;
  deviceName: string;
  deviceIdentifier: string;
  status: number;
  lastSyncAtUtc: string;
};

type Policy = {
  id: string;
  name: string;
  strictMode: boolean;
};

const statusLabel: Record<number, string> = {
  0: "Offline",
  1: "Online",
  2: "Syncing",
  3: "Locked",
};

export function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [selectedPolicy, setSelectedPolicy] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);
  const [activationCode, setActivationCode] = useState("DEV-PAIR-12345");
  const [deviceName, setDeviceName] = useState("");
  const [deviceIdentifier, setDeviceIdentifier] = useState("");
  const [deviceToken, setDeviceToken] = useState<string | null>(null);

  async function load() {
    try {
      setError(null);
      const [devicesResponse, policiesResponse] = await Promise.all([
        apiClient.get<Device[]>("/devices"),
        apiClient.get<Policy[]>("/policies"),
      ]);
      setDevices(devicesResponse.data);
      setPolicies(policiesResponse.data);
    } catch {
      setError("Unable to load devices/policies. Login first via API token.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function assignPolicy(deviceId: string) {
    const policyId = selectedPolicy[deviceId];
    if (!policyId) {
      return;
    }

    setAssigning(deviceId);
    try {
      await apiClient.post(`/devices/${deviceId}/assign-policy`, { policyId });
      await load();
    } finally {
      setAssigning(null);
    }
  }

  async function registerDevice() {
    if (!deviceName.trim() || !deviceIdentifier.trim() || !activationCode.trim()) {
      setError("Activation code, device name, and identifier are required.");
      return;
    }

    setRegistering(true);
    setError(null);
    try {
      const response = await apiClient.post<{ deviceToken: string }>("/devices/register", {
        activationCode,
        deviceName: deviceName.trim(),
        deviceIdentifier: deviceIdentifier.trim(),
      });
      setDeviceToken(response.data.deviceToken);
      setDeviceName("");
      setDeviceIdentifier("");
      await load();
    } catch {
      setError("Device registration failed.");
    } finally {
      setRegistering(false);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Devices</h2>
      <p className="text-slate-300">Register devices and assign policy per device from the UI.</p>
      <div className="grid gap-3 rounded-lg border border-slate-800 bg-slate-900 p-4 md:grid-cols-4">
        <input
          className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
          placeholder="Activation code"
          value={activationCode}
          onChange={(e) => setActivationCode(e.target.value)}
        />
        <input
          className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
          placeholder="Device name"
          value={deviceName}
          onChange={(e) => setDeviceName(e.target.value)}
        />
        <input
          className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
          placeholder="Unique identifier"
          value={deviceIdentifier}
          onChange={(e) => setDeviceIdentifier(e.target.value)}
        />
        <button
          className="rounded bg-indigo-600 px-4 py-2 font-medium disabled:opacity-50"
          onClick={registerDevice}
          disabled={registering}
        >
          {registering ? "Registering..." : "Register Device"}
        </button>
      </div>
      {deviceToken ? (
        <div className="rounded-md border border-amber-700 bg-amber-950 px-3 py-2 text-sm text-amber-200">
          Device token (save securely): <span className="font-mono">{deviceToken}</span>
        </div>
      ) : null}
      {error ? <div className="rounded-md border border-rose-700 bg-rose-950 px-3 py-2 text-sm text-rose-200">{error}</div> : null}
      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-900 text-slate-300">
            <tr>
              <th className="px-3 py-2 text-left">Device</th>
              <th className="px-3 py-2 text-left">Identifier</th>
              <th className="px-3 py-2 text-left">Status</th>
              <th className="px-3 py-2 text-left">Last Sync</th>
              <th className="px-3 py-2 text-left">Policy</th>
              <th className="px-3 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((device) => (
              <tr key={device.id} className="border-t border-slate-800">
                <td className="px-3 py-2">{device.deviceName}</td>
                <td className="px-3 py-2 text-slate-400">{device.deviceIdentifier}</td>
                <td className="px-3 py-2">{statusLabel[device.status] ?? "Unknown"}</td>
                <td className="px-3 py-2 text-slate-400">{new Date(device.lastSyncAtUtc).toLocaleString()}</td>
                <td className="px-3 py-2">
                  <select
                    className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1"
                    value={selectedPolicy[device.id] ?? ""}
                    onChange={(e) => setSelectedPolicy((prev) => ({ ...prev, [device.id]: e.target.value }))}
                  >
                    <option value="">Select policy</option>
                    {policies.map((policy) => (
                      <option key={policy.id} value={policy.id}>
                        {policy.name} {policy.strictMode ? "(strict)" : ""}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2">
                  <button
                    className="rounded bg-indigo-600 px-3 py-1 font-medium disabled:opacity-50"
                    onClick={() => assignPolicy(device.id)}
                    disabled={!selectedPolicy[device.id] || assigning === device.id}
                  >
                    {assigning === device.id ? "Assigning..." : "Assign + Sync"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
