import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { apiClient } from "../lib/api";

type Policy = {
  id: string;
  name: string;
  strictMode: boolean;
};

export function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [name, setName] = useState("");
  const [strictMode, setStrictMode] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const response = await apiClient.get<Policy[]>("/policies");
    setPolicies(response.data);
  }

  useEffect(() => {
    load().catch(() => setMessage("Unable to load policies."));
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    try {
      await apiClient.post("/policies", { name, strictMode, isLocked });
      setName("");
      await load();
      setMessage("Policy created.");
    } catch {
      setMessage("Failed to create policy.");
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Policies</h2>
      <p className="text-slate-300">Create and manage policies directly from UI.</p>

      <form onSubmit={onCreate} className="grid gap-3 rounded-lg border border-slate-800 bg-slate-900 p-4 md:grid-cols-2">
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm text-slate-300">Policy Name</span>
          <input
            className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={strictMode} onChange={(e) => setStrictMode(e.target.checked)} />
          <span className="text-sm text-slate-200">Strict Mode (block by default)</span>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={isLocked} onChange={(e) => setIsLocked(e.target.checked)} />
          <span className="text-sm text-slate-200">Locked Policy</span>
        </label>
        <button className="rounded bg-indigo-600 px-4 py-2 font-medium md:col-span-2">Create Policy</button>
      </form>

      {message ? <div className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200">{message}</div> : null}

      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-900 text-slate-300">
            <tr>
              <th className="px-3 py-2 text-left">Name</th>
              <th className="px-3 py-2 text-left">Strict</th>
            </tr>
          </thead>
          <tbody>
            {policies.map((policy) => (
              <tr key={policy.id} className="border-t border-slate-800">
                <td className="px-3 py-2">{policy.name}</td>
                <td className="px-3 py-2">{policy.strictMode ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
