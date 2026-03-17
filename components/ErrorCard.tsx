interface ErrorCardProps {
  variant: "error" | "not-found";
  statusCode?: string;
  title: string;
  description: string;
  actions: React.ReactNode;
  /** Optional. Default: max-w-md. Use max-w-none for full-width within container. */
  className?: string;
}

export function ErrorCard({
  variant,
  statusCode,
  title,
  description,
  actions,
  className = "",
}: ErrorCardProps) {
  const isError = variant === "error";
  const cardClasses = isError
    ? "rounded-lg border border-red-900/50 bg-red-950/30 p-6"
    : "rounded-lg border border-zinc-800 bg-zinc-900/50 p-8 text-center";
  const titleClasses = isError
    ? "text-lg font-semibold text-red-200"
    : "text-xl font-semibold text-zinc-100";
  const titleMargin = statusCode ? "mt-4" : "";
  const descClasses = isError
    ? "mt-2 text-sm text-red-300/90"
    : "mt-2 text-sm text-zinc-500";
  const actionsClasses = isError ? "mt-6 flex flex-wrap gap-3" : "mt-8 flex flex-wrap justify-center gap-3";

  return (
    <div className={`w-full max-w-md ${cardClasses} ${className}`.trim()}>
      {statusCode && (
        <p className="text-6xl font-semibold tabular-nums text-zinc-500">
          {statusCode}
        </p>
      )}
      <h1 className={`${titleClasses} ${titleMargin}`.trim()}>
        {title}
      </h1>
      <p className={descClasses}>{description}</p>
      <div className={actionsClasses}>{actions}</div>
    </div>
  );
}
