import { QuranReader } from "@/components/QuranReader";
import { readLocalNavigationData } from "@/lib/quran-local";
import { getNormalizedPage } from "@/lib/quran";
import { READER_DEFAULT_PAGE } from "@/lib/reader-config";

export default async function HomePage() {
  let initialPageData = null;
  let navigationData = null;

  try {
    initialPageData = await getNormalizedPage(READER_DEFAULT_PAGE);
  } catch {
    initialPageData = null;
  }

  try {
    navigationData = await readLocalNavigationData();
  } catch {
    navigationData = null;
  }

  return (
    <QuranReader
      initialPageData={initialPageData}
      navigationData={navigationData}
    />
  );
}
