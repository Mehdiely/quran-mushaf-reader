export type TajweedLegendItem = {
  id: string;
  color: string;
  label: string;
  description: string;
};

export const TAJWEED_LEGEND_ITEMS: TajweedLegendItem[] = [
  {
    id: "madd",
    color: "#2857c5",
    label: "Madd",
    description: "allongement",
  },
  {
    id: "ghunnah",
    color: "#2f8a45",
    label: "Ghunnah",
    description: "nasalisation",
  },
  {
    id: "ikhfa",
    color: "#bf3a2c",
    label: "Ikhfa",
    description: "dissimulation",
  },
  {
    id: "idgham",
    color: "#0f7f6c",
    label: "Idgham",
    description: "fusion",
  },
  {
    id: "iqlab",
    color: "#8f4db5",
    label: "Iqlab",
    description: "bascule en mim",
  },
  {
    id: "qalqalah",
    color: "#c35616",
    label: "Qalqalah",
    description: "rebond sonore",
  },
  {
    id: "laam-shamsiyah",
    color: "#b06d12",
    label: "Lam solaire",
    description: "assimilation",
  },
  {
    id: "ham-wasl",
    color: "#8f8f8f",
    label: "Hamzat wasl",
    description: "liaison douce",
  },
  {
    id: "silent",
    color: "#6f6f6f",
    label: "Silence",
    description: "lettre muette",
  },
];
