interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
}

export function LoadingSpinner({ size = "md" }: LoadingSpinnerProps) {
  const sizes = { sm: "h-4 w-4", md: "h-8 w-8", lg: "h-12 w-12" };
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`relative ${sizes[size]}`}>
        <div className={`absolute inset-0 rounded-full border-2 border-blue-200 dark:border-blue-900`} />
        <div className={`absolute inset-0 rounded-full border-2 border-transparent border-t-blue-600 animate-spin`} />
      </div>
      {size === "lg" && (
        <p className="text-sm text-gray-500 dark:text-gray-400 animate-pulse">Loading...</p>
      )}
    </div>
  );
}

export function StationCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="h-1.5 skeleton" />
      <div className="p-5 space-y-3">
        <div className="skeleton h-5 w-3/4 rounded-lg" />
        <div className="skeleton h-3 w-1/2 rounded-lg" />
        <div className="skeleton h-14 rounded-xl" />
        <div className="grid grid-cols-2 gap-2">
          <div className="skeleton h-14 rounded-xl" />
          <div className="skeleton h-14 rounded-xl" />
        </div>
        <div className="flex gap-2">
          <div className="skeleton h-6 w-16 rounded-full" />
          <div className="skeleton h-6 w-16 rounded-full" />
        </div>
        <div className="skeleton h-10 rounded-xl" />
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="skeleton h-10 w-64 rounded-xl" />
        <div className="skeleton h-4 w-48 rounded-lg" />
        <div className="grid md:grid-cols-3 gap-6">
          <StationCardSkeleton />
          <StationCardSkeleton />
          <StationCardSkeleton />
        </div>
      </div>
    </div>
  );
}
