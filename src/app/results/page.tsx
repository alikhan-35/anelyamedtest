import { Suspense } from "react";
import { ResultPageClient } from "@/components/ResultPageClient";

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="page-shell">Загрузка результата...</div>}>
      <ResultPageClient />
    </Suspense>
  );
}
