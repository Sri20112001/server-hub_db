import { Link, useLocation } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";

export function NotFoundPage() {
  useDocumentTitle("Page Not Found");
  const location = useLocation();

  return (
    <div className="flex flex-col w-full min-h-screen items-center justify-center py-12 px-4 bg-paper dark:bg-abyss text-ink dark:text-bone font-body">
      <div className="w-full max-w-md bg-white dark:bg-panel rounded-card shadow-chrome border border-line dark:border-edge p-6 md:p-8 flex flex-col gap-4">
        <div className="font-mono text-xs text-muted dark:text-fog uppercase tracking-wider">
          404 · Not Found
        </div>
        <h1 className="font-head text-2xl font-bold tracking-tight">
          Page not found
        </h1>
        <p className="text-sm text-muted dark:text-fog leading-relaxed">
          No route matches{" "}
          <code className="font-mono text-xs bg-tint dark:bg-emboss border border-line dark:border-edge rounded px-1.5 py-0.5 text-ink dark:text-bone">
            {location.pathname}
          </code>
          .
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover dark:bg-ember dark:hover:bg-ember-hover dark:text-ink text-white font-medium text-sm px-4 py-2 rounded-input shadow-sm transition-colors no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
