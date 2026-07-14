import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface ModeCardProps {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  disabled: boolean;
  disabledReason?: string;
}

export function ModeCard({ title, description, href, icon: Icon, disabled, disabledReason }: ModeCardProps) {
  return (
    <section className="panel p-6">
      <div className="mb-5 flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-skysoft text-ink">
          <Icon aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
        </div>
      </div>
      {disabled ? (
        <div className="rounded-xl border border-rose-200 bg-rosesoft p-4 text-sm text-rose-900">
          {disabledReason}
        </div>
      ) : (
        <Link className="primary-button w-full" href={href}>
          Открыть режим
        </Link>
      )}
    </section>
  );
}
