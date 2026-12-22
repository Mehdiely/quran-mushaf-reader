export type TajweedLegendItem = {
  id: string;
  label: string;
  description: string;
};

export const TAJWEED_LEGEND_ITEMS: TajweedLegendItem[] = [
  {
    id: "madd",
    label: "Madd",
    description: "allongement",
  },
  {
    id: "ghunnah",
    label: "Ghunnah",
    description: "nasalisation",
  },
  {
    id: "ikhfa",
    label: "Ikhfa",
    description: "dissimulation",
  },
  {
    id: "idgham",
    label: "Idgham",
    description: "fusion",
  },
  {
    id: "iqlab",
    label: "Iqlab",
    description: "bascule en mim",
  },
  {
    id: "qalqalah",
    label: "Qalqalah",
    description: "rebond sonore",
  },
  {
    id: "laam-shamsiyah",
    label: "Lam solaire",
    description: "assimilation",
  },
  {
    id: "ham-wasl",
    label: "Hamzat wasl",
    description: "liaison douce",
  },
  {
    id: "silent",
    label: "Silence",
    description: "lettre muette",
  },
];
