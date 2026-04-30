type Props = {
  title: string;
  description: string;
};

export function PageTemplate({ title, description }: Props) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="text-slate-300">{description}</p>
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">
        Phase 1 scaffold: data tables, actions, and charts for this page connect to backend endpoints in next incremental commits.
      </div>
    </section>
  );
}
