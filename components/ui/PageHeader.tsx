export default function PageHeader({
  label,
  title,
  action,
}: {
  label: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-[0.2em] text-accent uppercase">{label}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-text">{title}</h1>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
