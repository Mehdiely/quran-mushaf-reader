export const THEME_STORAGE_KEY = "quran-mushaf-reader:theme";

// Appliqué avant le premier affichage pour éviter un éclair clair au rechargement.
export const themeInitScript = `
  try {
    if (localStorage.getItem("${THEME_STORAGE_KEY}") === "dark") {
      document.documentElement.dataset.theme = "dark";
    }
  } catch {}
`;
