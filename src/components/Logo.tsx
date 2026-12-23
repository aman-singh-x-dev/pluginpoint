interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Logo({ size = "md", className = "" }: LogoProps) {
  const sizeClasses = {
    sm: "w-7 h-7 rounded-lg",
    md: "w-9 h-9 rounded-xl",
    lg: "w-14 h-14 rounded-2xl",
  };

  return (
    <span
      className={`inline-flex items-center justify-center bg-slate-900 border border-emerald-500/30 text-emerald-400 shadow-sm flex-shrink-0 ${sizeClasses[size]} ${className}`}
      aria-label="PlugInPoint"
    >
      <svg className="w-3/5 h-3/5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="currentColor" fillOpacity="0.16" />
      </svg>
    </span>
  );
}
