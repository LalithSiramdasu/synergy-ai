export const Loader = ({ label = 'Loading...' }: { label?: string }) => {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-200">
      <div className="loader-orb" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <span className="tracking-wide text-slate-300">{label}</span>
    </div>
  );
};
