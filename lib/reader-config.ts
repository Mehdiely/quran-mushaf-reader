const parsePublicInt = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseInt(value ?? "", 10);

  return Number.isFinite(parsed) ? parsed : fallback;
};

export const READER_STORAGE_KEY = "quran-mushaf-reader:v1";
export const READER_MIN_PAGE = parsePublicInt(
  process.env.NEXT_PUBLIC_READER_MIN_PAGE,
  1,
);
export const READER_MAX_PAGE = parsePublicInt(
  process.env.NEXT_PUBLIC_READER_MAX_PAGE,
  604,
);
export const READER_DEFAULT_PAGE = READER_MIN_PAGE;
export const DEFAULT_ZOOM_INDEX = 2;
