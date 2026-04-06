const TRANSLATION_ACCENTS = [
  {
    color: "#bf311d",
    tint: "rgba(191,49,29,0.18)",
  },
  {
    color: "#a57600",
    tint: "rgba(165,118,0,0.2)",
  },
  {
    color: "#1d7a3f",
    tint: "rgba(29,122,63,0.18)",
  },
  {
    color: "#1f56b5",
    tint: "rgba(31,86,181,0.18)",
  },
] as const;

export const getTranslationAccent = (index: number) =>
  TRANSLATION_ACCENTS[index % TRANSLATION_ACCENTS.length];
