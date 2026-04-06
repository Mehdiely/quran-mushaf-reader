import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { NormalizedPage, QuranNavigationData } from "./quran-types.ts";

const configuredDataDir = process.env.QURAN_LOCAL_DATA_DIR?.trim();
const configuredSourceDataDir =
  process.env.QURAN_LOCAL_SOURCE_DATA_DIR?.trim();
const defaultLocalDataDir = path.join(process.cwd(), "data", "pages");
const defaultLocalSourceDataDir = path.join(
  process.cwd(),
  "data",
  "mushaf-pages",
);

const LOCAL_DATA_DIR = configuredDataDir
  ? path.isAbsolute(configuredDataDir)
    ? configuredDataDir
    : path.join(/* turbopackIgnore: true */ process.cwd(), configuredDataDir)
  : defaultLocalDataDir;
const LOCAL_SOURCE_DATA_DIR = configuredSourceDataDir
  ? path.isAbsolute(configuredSourceDataDir)
    ? configuredSourceDataDir
    : path.join(
        /* turbopackIgnore: true */ process.cwd(),
        configuredSourceDataDir,
      )
  : defaultLocalSourceDataDir;
const LOCAL_DATA_ROOT = path.dirname(LOCAL_DATA_DIR);
const LOCAL_NAVIGATION_PATH = path.join(LOCAL_DATA_ROOT, "navigation.json");
const LOCAL_MANIFEST_PATH = path.join(LOCAL_DATA_DIR, "manifest.json");

const getPageFilename = (page: number) =>
  `page-${page.toString().padStart(3, "0")}.json`;

export const getLocalPagesDirectory = () => LOCAL_DATA_DIR;
export const getLocalNavigationPath = () => LOCAL_NAVIGATION_PATH;
export const getLocalSourcePagesDirectory = () => LOCAL_SOURCE_DATA_DIR;

export const getLocalPagePath = (page: number) =>
  path.join(LOCAL_DATA_DIR, getPageFilename(page));
export const getLocalSourcePagePath = (page: number) =>
  path.join(LOCAL_SOURCE_DATA_DIR, getPageFilename(page));

export async function readLocalNormalizedPage(page: number) {
  try {
    const rawValue = await readFile(getLocalPagePath(page), "utf8");
    return JSON.parse(rawValue) as NormalizedPage;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

export async function readLocalSourcePage(page: number) {
  try {
    const rawValue = await readFile(getLocalSourcePagePath(page), "utf8");
    return JSON.parse(rawValue) as NormalizedPage;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

export async function writeLocalNormalizedPage(
  page: number,
  normalizedPage: NormalizedPage,
) {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(getLocalPagePath(page), JSON.stringify(normalizedPage));
}

export async function writeLocalSourcePage(
  page: number,
  normalizedPage: NormalizedPage,
) {
  await mkdir(LOCAL_SOURCE_DATA_DIR, { recursive: true });
  await writeFile(getLocalSourcePagePath(page), JSON.stringify(normalizedPage));
}

export async function readLocalPagesManifest() {
  try {
    const rawValue = await readFile(LOCAL_MANIFEST_PATH, "utf8");
    return JSON.parse(rawValue) as {
      minPage: number;
      maxPage: number;
      totalPages: number;
      generatedAt: string;
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

export async function writeLocalPagesManifest(payload: {
  minPage: number;
  maxPage: number;
  totalPages: number;
}) {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(
    LOCAL_MANIFEST_PATH,
    JSON.stringify({
      ...payload,
      generatedAt: new Date().toISOString(),
    }),
  );
}

export async function readLocalNavigationData() {
  try {
    const rawValue = await readFile(LOCAL_NAVIGATION_PATH, "utf8");
    return JSON.parse(rawValue) as QuranNavigationData;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

export async function writeLocalNavigationData(
  navigationData: QuranNavigationData,
) {
  await mkdir(LOCAL_DATA_ROOT, { recursive: true });
  await writeFile(LOCAL_NAVIGATION_PATH, JSON.stringify(navigationData));
}
