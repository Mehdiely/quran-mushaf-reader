import Link from "next/link";

import { SITE_CREATION_YEAR, SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-8 w-full max-w-[34rem] px-3 pb-6 text-[0.75rem] text-ink-soft/80 sm:px-4">
      <div className="reader-surface reader-footer-card rounded-[1.1rem] px-4 py-3 shadow-[0_10px_30px_rgba(92,68,34,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 font-medium text-foreground/80">
            <span className="reader-footer-card__dot" aria-hidden="true" />
            <span>
              {SITE_NAME}{" "}
              <span className="text-ink-soft/70">• créé en {SITE_CREATION_YEAR}</span>
            </span>
          </p>

          <nav className="flex flex-wrap items-center gap-3 text-[0.74rem]">
            <Link
              href="/a-propos"
              className="reader-footer-card__link transition hover:text-accent"
            >
              À propos
            </Link>
            <Link
              href="/a-propos#sources"
              className="reader-footer-card__link transition hover:text-accent"
            >
              Sources
            </Link>
            <Link
              href="/a-propos#contact"
              className="reader-footer-card__link transition hover:text-accent"
            >
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
