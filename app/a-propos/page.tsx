import type { Metadata } from "next";
import Link from "next/link";

import {
  SITE_CREATION_YEAR,
  SITE_LINKEDIN_URL,
  SITE_NAME,
  SITE_SOURCES,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Crédits, sources de données, informations de contact et notes d’usage de la web app Mushaf mot à mot.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen px-3 pb-8 pt-5 sm:px-4">
      <div className="mx-auto flex w-full max-w-[46rem] flex-col gap-4">
        <section className="reader-surface about-hero rounded-[1.4rem] px-5 py-5 sm:px-6">
          <p className="about-hero__eyebrow text-[0.72rem] uppercase tracking-[0.28em] text-ink-soft/75">
            À propos
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-foreground sm:text-[3.1rem]">
            {SITE_NAME}
          </h1>
          <p className="mt-3 max-w-[42rem] text-sm leading-7 text-foreground/85 sm:text-[0.98rem]">
            Cette web app propose une lecture du Coran en style mushaf, avec
            pagination, tajweed, navigation directe et aide mot à mot en
            français. Elle a été conçue comme un outil de lecture et d’appui à
            la compréhension, avec une interface volontairement discrète.
          </p>

          <div className="mt-5 flex flex-wrap gap-2 text-[0.8rem]">
            <Link
              href="/"
              className="about-pill about-pill--primary rounded-full border border-[rgba(166,132,76,0.18)] bg-[rgba(255,251,242,0.82)] px-3.5 py-2 font-medium text-foreground transition hover:border-accent/50 hover:text-accent"
            >
              Retour au lecteur
            </Link>
            <a
              href="#sources"
              className="about-pill rounded-full border border-[rgba(166,132,76,0.14)] bg-[rgba(255,251,242,0.7)] px-3.5 py-2 font-medium text-ink-soft transition hover:border-accent/45 hover:text-accent"
            >
              Voir les sources
            </a>
          </div>
        </section>

        <section
          id="sources"
          className="reader-surface about-section-card rounded-[1.4rem] px-5 py-5 sm:px-6"
        >
          <h2 className="font-display text-3xl font-semibold text-foreground">
            Crédits et sources
          </h2>
          <p className="mt-3 text-sm leading-7 text-foreground/82">
            Les contenus religieux, la structure des pages et les traductions
            ne sont pas produits par cette web app. Cette interface les
            réorganise pour proposer une lecture mobile plus naturelle.
          </p>

          <div className="mt-5 grid gap-3">
            {SITE_SOURCES.map((source) => (
              <article
                key={source.href}
                className="about-source-card rounded-[1rem] border border-[rgba(166,132,76,0.14)] bg-[rgba(255,251,242,0.72)] px-4 py-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-semibold text-foreground">
                    {source.title}
                  </h3>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-accent transition hover:text-accent-strong"
                  >
                    Ouvrir la source
                  </a>
                </div>
                <p className="mt-2 text-sm leading-7 text-foreground/82">
                  {source.description}
                </p>
              </article>
            ))}
          </div>

          <div className="about-note-card mt-5 rounded-[1rem] border border-[rgba(166,132,76,0.14)] bg-[rgba(255,251,242,0.66)] px-4 py-4 text-sm leading-7 text-foreground/82">
            <p>
              Traduction française complète par défaut :{" "}
              <strong>Muhammad Hamidullah</strong> via la ressource 31 de
              Quran.com.
            </p>
            <p className="mt-2">
              Le texte arabe, la pagination mushaf, les numéros de ligne, les
              versets et le balisage tajweed proviennent de la source principale
              Quran.com / Quran Foundation.
            </p>
            <p className="mt-2">
              Le mot-à-mot français peut utiliser un adapter de secours isolé
              quand ce champ n’est pas disponible de manière fiable dans la
              source principale.
            </p>
          </div>
        </section>

        <section className="reader-surface about-section-card rounded-[1.4rem] px-5 py-5 sm:px-6">
          <h2 className="font-display text-3xl font-semibold text-foreground">
            Informations d’usage
          </h2>
          <div className="mt-4 grid gap-3 text-sm leading-7 text-foreground/82">
            <p>
              Création initiale : <strong>{SITE_CREATION_YEAR}</strong>.
            </p>
            <p>
              Cette interface n’est pas affiliée officiellement à Quran
              Foundation, Quran.com, Qurano ni aux auteurs des traductions.
            </p>
            <p>
              Aucune création de compte n’est requise. La page de lecture et le
              niveau de zoom sont conservés localement dans le navigateur pour
              améliorer la reprise de lecture.
            </p>
            <p>
              L’objectif est pédagogique et ergonomique : offrir une lecture
              mobile plus fluide, sans remplacer les éditions imprimées de
              référence ni les sites sources.
            </p>
          </div>
        </section>

        <section
          id="contact"
          className="reader-surface about-section-card rounded-[1.4rem] px-5 py-5 sm:px-6"
        >
          <h2 className="font-display text-3xl font-semibold text-foreground">
            Contact
          </h2>
          <p className="mt-3 max-w-[40rem] text-sm leading-7 text-foreground/82">
            Si tu veux signaler un problème, proposer une amélioration ou
            discuter d’un projet proche, tu peux contacter le créateur via
            LinkedIn.
          </p>

          <a
            href={SITE_LINKEDIN_URL}
            target="_blank"
            rel="noreferrer"
            className="about-pill about-pill--primary mt-5 inline-flex rounded-full border border-[rgba(166,132,76,0.18)] bg-[rgba(255,251,242,0.82)] px-4 py-2.5 text-sm font-medium text-foreground transition hover:border-accent/50 hover:text-accent"
          >
            Contacter sur LinkedIn
          </a>
        </section>
      </div>
    </main>
  );
}
