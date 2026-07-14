import Link from "next/link";
import { Activity, BarChart3, Home } from "lucide-react";

export function Header() {
  return (
    <header className="border-b border-white/70 bg-white/70 backdrop-blur">
      <div className="page-shell flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-3 font-semibold">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mintsoft text-ink">
            <Activity aria-hidden="true" />
          </span>
          <span>
            <span className="block text-lg">anelyamedtest</span>
            <span className="block text-xs font-normal text-slate-500">медицинские тесты</span>
          </span>
        </Link>
        <nav className="flex flex-wrap gap-2 text-sm">
          <Link className="secondary-button" href="/">
            <Home size={17} aria-hidden="true" />
            Главная
          </Link>
          <Link className="secondary-button" href="/analytics">
            <BarChart3 size={17} aria-hidden="true" />
            Аналитика
          </Link>
        </nav>
      </div>
    </header>
  );
}
