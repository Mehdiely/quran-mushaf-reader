export const SITE_NAME = "Mushaf mot à mot";
export const SITE_SHORT_NAME = "Mushaf";
export const SITE_DESCRIPTION =
  "Web app de lecture du Coran inspirée du mushaf, avec navigation par page, tajweed et traduction mot à mot en français.";
export const SITE_CREATION_YEAR = 2026;
export const SITE_LINKEDIN_URL =
  "https://www.linkedin.com/in/mehdi-el-yousfi-07b59019b/";

export const SITE_SOURCES = [
  {
    title: "Quran.com",
    href: "https://quran.com/",
    description:
      "Source principale du texte coranique, des versets, de la pagination mushaf, des lignes et des métadonnées générales.",
  },
  {
    title: "Quran Foundation API Docs",
    href: "https://api-docs.quran.com/docs/category/content-apis-4.0.0/",
    description:
      "Documentation officielle de l’API utilisée pour la structure par page, les mots et le balisage tajweed.",
  },
  {
    title: "Ressources de traduction Quran.com",
    href: "https://api.quran.com/api/v4/resources/translations",
    description:
      "Référence des traductions disponibles. Cette app utilise par défaut la ressource française 31 : Muhammad Hamidullah.",
  },
  {
    title: "Qurano",
    href: "https://qurano.com/",
    description:
      "Source de secours isolée pour le mot-à-mot français lorsque ce champ n’est pas fourni de manière exploitable par la source principale.",
  },
] as const;
