export default function Loading() {
  return (
    <div className="flex flex-col gap-4 animate-pulse">
      <div className="h-8 w-48 rounded-[12px] bg-light-surface-container dark:bg-dark-surface-container" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-[18px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border p-4"
          >
            <div className="h-3 w-20 rounded bg-light-surface-container dark:bg-dark-surface-container mb-4" />
            <div className="h-6 w-28 rounded bg-light-surface-container dark:bg-dark-surface-container" />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-[20px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border" />
    </div>
  );
}
