import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { apiClient } from "../lib/api";

type Policy = {
  id: string;
  name: string;
};

type Rule = {
  id: string;
  policyId: string;
  ruleType: number;
  value: string;
  includeSubdomains: boolean;
  expiresAtUtc?: string | null;
};

const ruleTypeLabel: Record<number, string> = {
  0: "ExactDomain",
  1: "WildcardDomain",
  2: "FullUrl",
};

export function WhitelistPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [policyId, setPolicyId] = useState("");
  const [ruleType, setRuleType] = useState(0);
  const [value, setValue] = useState("");
  const [includeSubdomains, setIncludeSubdomains] = useState(true);
  const [message, setMessage] = useState("");

  async function load() {
    const [policiesResponse, rulesResponse] = await Promise.all([
      apiClient.get<Policy[]>("/policies"),
      apiClient.get<Rule[]>("/whitelist"),
    ]);
    setPolicies(policiesResponse.data);
    setRules(rulesResponse.data);
    if (!policyId && policiesResponse.data.length > 0) {
      setPolicyId(policiesResponse.data[0].id);
    }
  }

  useEffect(() => {
    load().catch(() => setMessage("Unable to load whitelist data."));
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    try {
      await apiClient.post("/whitelist", {
        policyId,
        ruleType,
        value,
        includeSubdomains,
        expiresAtUtc: null,
      });
      setValue("");
      await load();
      setMessage("Whitelist rule added.");
    } catch {
      setMessage("Failed to add whitelist rule.");
    }
  }

  async function removeRule(id: string) {
    try {
      await apiClient.delete(`/whitelist/${id}`);
      await load();
    } catch {
      setMessage("Failed to delete rule.");
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Whitelist</h2>
      <p className="text-slate-300">Add allowed domains/URLs and bind them to a specific policy.</p>

      <form onSubmit={onCreate} className="grid gap-3 rounded-lg border border-slate-800 bg-slate-900 p-4 md:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm text-slate-300">Policy</span>
          <select className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2" value={policyId} onChange={(e) => setPolicyId(e.target.value)}>
            <option value="">Select policy</option>
            {policies.map((policy) => (
              <option key={policy.id} value={policy.id}>
                {policy.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-sm text-slate-300">Rule Type</span>
          <select className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2" value={ruleType} onChange={(e) => setRuleType(Number(e.target.value))}>
            <option value={0}>ExactDomain</option>
            <option value={1}>WildcardDomain</option>
            <option value={2}>FullUrl</option>
          </select>
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm text-slate-300">Value</span>
          <input
            className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
            placeholder="example.com or *.example.com or https://example.com/path"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
          />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={includeSubdomains} onChange={(e) => setIncludeSubdomains(e.target.checked)} />
          <span className="text-sm text-slate-200">Include Subdomains</span>
        </label>
        <button className="rounded bg-indigo-600 px-4 py-2 font-medium">Add Rule</button>
      </form>

      {message ? <div className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200">{message}</div> : null}

      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-900 text-slate-300">
            <tr>
              <th className="px-3 py-2 text-left">Type</th>
              <th className="px-3 py-2 text-left">Value</th>
              <th className="px-3 py-2 text-left">Subdomains</th>
              <th className="px-3 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule) => (
              <tr key={rule.id} className="border-t border-slate-800">
                <td className="px-3 py-2">{ruleTypeLabel[rule.ruleType] ?? rule.ruleType}</td>
                <td className="px-3 py-2">{rule.value}</td>
                <td className="px-3 py-2">{rule.includeSubdomains ? "Yes" : "No"}</td>
                <td className="px-3 py-2">
                  <button className="rounded border border-slate-700 px-2 py-1 text-xs hover:bg-slate-800" onClick={() => removeRule(rule.id)}>
                    Delete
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
