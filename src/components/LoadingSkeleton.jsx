export default function LoadingSkeleton() {
  return (
    <div className="animate-fadeUp">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-panel h-32 overflow-hidden p-5">
            <div className="shimmer-bg h-4 w-24 rounded" />
            <div className="shimmer-bg mt-6 h-8 w-20 rounded" />
          </div>
        ))}
      </div>
      <div className="glass-panel mt-6 h-80 overflow-hidden p-6">
        <div className="shimmer-bg h-5 w-40 rounded" />
        <div className="shimmer-bg mt-8 h-52 w-full rounded" />
      </div>
    </div>
  );
}
