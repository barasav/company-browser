import { parseObchodniJmeno } from "@/lib/utils/format";

export function ObchodniJmenoDisplay({ raw }: { raw: string | undefined }) {
  const { name, suffix } = parseObchodniJmeno(raw ?? "—");
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <span className="border-l-2 border-zinc-500 pl-2 font-semibold text-zinc-100">
        {name}
      </span>
      {suffix && (
        <span className="text-sm italic text-zinc-500">{suffix}</span>
      )}
    </span>
  );
}
