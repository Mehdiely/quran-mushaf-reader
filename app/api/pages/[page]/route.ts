import { NextResponse } from "next/server";

import { getNormalizedPage } from "@/lib/quran";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ page: string }> },
) {
  const { page: rawPage } = await context.params;
  const page = Number.parseInt(rawPage, 10);

  if (!Number.isInteger(page)) {
    return NextResponse.json(
      { error: "Le numéro de page est invalide." },
      { status: 400 },
    );
  }

  try {
    const normalizedPage = await getNormalizedPage(page);

    return NextResponse.json(normalizedPage, {
      headers: {
        "Cache-Control": "s-maxage=86400, stale-while-revalidate=43200",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Le chargement de la page a échoué.";
    const status = message.includes("comprise entre") ? 400 : 502;

    return NextResponse.json(
      {
        error:
          status === 502
            ? "La source distante n’a pas répondu correctement. Réessaie dans un instant."
            : message,
      },
      { status },
    );
  }
}
