import { useEffect, useState } from "react";
import { apiClient } from "../lib/api";

type Policy = { id: string; name: string };
type Device = { id: string; deviceName: string };

type FormState = {
  enabled: boolean;
  mode: number;
  nsfwThreshold: number;
  skinSensitivity: number;
  personConfidence: number;
  blurStrength: number;
};

const defaultState: FormState = {
  enabled: true,
  mode: 2,
  nsfwThreshold: 0.65,
  skinSensitivity: 0.5,
  personConfidence: 0.55,
  blurStrength: 24,
};

export function ImageFilterSettingsPage() {
  const [scope, setScope] = useState<"organization" | "policy" | "device">("organization");
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedPolicyId, setSelectedPolicyId] = useState("");
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [state, setState] = useState<FormState>(defaultState);
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      const [policiesResponse, devicesResponse] = await Promise.all([
        apiClient.get<Policy[]>("/policies"),
        apiClient.get<Device[]>("/devices"),
      ]);
      setPolicies(policiesResponse.data);
      setDevices(devicesResponse.data);
    })().catch(() => setMessage("Unable to load policies/devices."));
  }, []);

  async function submit() {
    setMessage("");
    try {
      if (scope === "organization") {
        await apiClient.put("/image-filter-settings/organization", state);
      } else if (scope === "policy") {
        if (!selectedPolicyId) return;
        await apiClient.put(`/image-filter-settings/policy/${selectedPolicyId}`, state);
      } else {
        if (!selectedDeviceId) return;
        await apiClient.put(`/image-filter-settings/device/${selectedDeviceId}`, state);
      }
      setMessage("Settings saved.");
    } catch {
      setMessage("Failed to save settings.");
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Image Filter Settings</h2>
      <p className="text-slate-300">Configure image filtering at organization, policy, or device scope.</p>

      <div className="grid gap-3 rounded-lg border border-slate-800 bg-slate-900 p-4 md:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm text-slate-300">Scope</span>
          <select className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2" value={scope} onChange={(e) => setScope(e.target.value as typeof scope)}>
            <option value="organization">Organization</option>
            <option value="policy">Policy</option>
            <option value="device">Device</option>
          </select>
        </label>

        {scope === "policy" ? (
          <label className="space-y-1">
            <span className="text-sm text-slate-300">Policy</span>
            <select className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2" value={selectedPolicyId} onChange={(e) => setSelectedPolicyId(e.target.value)}>
              <option value="">Select policy</option>
              {policies.map((policy) => (
                <option key={policy.id} value={policy.id}>
                  {policy.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {scope === "device" ? (
          <label className="space-y-1">
            <span className="text-sm text-slate-300">Device</span>
            <select className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2" value={selectedDeviceId} onChange={(e) => setSelectedDeviceId(e.target.value)}>
              <option value="">Select device</option>
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.deviceName}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <label className="space-y-1">
          <span className="text-sm text-slate-300">Mode</span>
          <select className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2" value={state.mode} onChange={(e) => setState((s) => ({ ...s, mode: Number(e.target.value) }))}>
            <option value={0}>Off</option>
            <option value={1}>Skin Blur</option>
            <option value={2}>Offensive Blur</option>
            <option value={3}>Human Removal</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-sm text-slate-300">NSFW Threshold</span>
          <input type="number" min={0} max={1} step={0.01} className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2" value={state.nsfwThreshold} onChange={(e) => setState((s) => ({ ...s, nsfwThreshold: Number(e.target.value) }))} />
        </label>

        <label className="space-y-1">
          <span className="text-sm text-slate-300">Skin Sensitivity</span>
          <input type="number" min={0} max={1} step={0.01} className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2" value={state.skinSensitivity} onChange={(e) => setState((s) => ({ ...s, skinSensitivity: Number(e.target.value) }))} />
        </label>

        <label className="space-y-1">
          <span className="text-sm text-slate-300">Person Confidence</span>
          <input type="number" min={0} max={1} step={0.01} className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2" value={state.personConfidence} onChange={(e) => setState((s) => ({ ...s, personConfidence: Number(e.target.value) }))} />
        </label>

        <label className="space-y-1">
          <span className="text-sm text-slate-300">Blur Strength</span>
          <input type="number" min={1} max={64} className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2" value={state.blurStrength} onChange={(e) => setState((s) => ({ ...s, blurStrength: Number(e.target.value) }))} />
        </label>

        <label className="mt-6 flex items-center gap-2">
          <input type="checkbox" checked={state.enabled} onChange={(e) => setState((s) => ({ ...s, enabled: e.target.checked }))} />
          <span className="text-sm text-slate-200">Enabled</span>
        </label>
      </div>

      <div className="flex items-center gap-3">
        <button className="rounded bg-indigo-600 px-4 py-2 font-medium" onClick={submit}>
          Save Settings
        </button>
        {message ? <span className="text-sm text-slate-300">{message}</span> : null}
      </div>
    </section>
  );
}
