"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  GenerationMode,
  SourcePreference,
} from "../domain/types";

const occasions = [
  { id: "everyday", label: "Everyday" },
  { id: "office", label: "Office" },
  { id: "smart_casual", label: "Smart Casual" },
  { id: "date_night", label: "Date Night" },
  { id: "wedding", label: "Wedding" },
  { id: "festival", label: "Festival" },
  { id: "travel", label: "Travel" },
];

const styles = [
  { id: "classic", label: "Classic" },
  { id: "minimal", label: "Minimal" },
  { id: "modern", label: "Modern" },
  { id: "elegant", label: "Elegant" },
  { id: "casual", label: "Casual" },
  { id: "streetwear", label: "Streetwear" },
  { id: "quiet_luxury", label: "Quiet Luxury" },
];

const colors = [
  { id: "black", label: "Black" },
  { id: "white", label: "White" },
  { id: "navy", label: "Navy" },
  { id: "grey", label: "Grey" },
  { id: "beige", label: "Beige" },
  { id: "brown", label: "Brown" },
  { id: "olive", label: "Olive" },
  { id: "burgundy", label: "Burgundy" },
  { id: "sand", label: "Sand" },
];

type CandidateResponse = {
  id: string;
  items: { name: string }[];
};

type CategoryOption = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
};

type CategoriesApiResponse = {
  success: boolean;
  data: CategoryOption[];
};

function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
        selected
          ? "border-[#292A27] bg-[#E9E2D8] text-[#292A27]"
          : "border-[#C9BBA9]/60 bg-[#F7F4EF] text-[#575852] hover:bg-[#E9E2D8]"
      }`}
    >
      {selected ? "✓ " : ""}
      {label}
    </button>
  );
}

function toggle<T,>(
  list: T[],
  value: T,
  setter: (next: T[]) => void
) {
  setter(
    list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value]
  );
}

function isCandidateResponse(value: unknown): value is {
  data: { candidates: CandidateResponse[] };
} {
  if (!value || typeof value !== "object") return false;

  const data = (value as { data?: unknown }).data;

  if (!data || typeof data !== "object") return false;

  const candidates = (data as { candidates?: unknown }).candidates;

  return (
    Array.isArray(candidates) &&
    candidates.every(
      (candidate) =>
        candidate &&
        typeof candidate.id === "string" &&
        Array.isArray(candidate.items) &&
        candidate.items.every(
          (item: unknown) =>
            item &&
            typeof item === "object" &&
            typeof (item as { name?: unknown }).name === "string"
        )
    )
  );
}

export function OutfitStudio() {
  const [mode, setMode] =
    useState<GenerationMode>("occasion_first");

  const [source, setSource] =
    useState<SourcePreference>("both");

  const [occasion, setOccasion] = useState("smart_casual");

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");

  // Category IDs are MongoDB document IDs because the generation API
  // accepts categoryIds, not the display slugs.
  const [selectedAnchors, setSelectedAnchors] = useState<string[]>([]);

  const [selectedStyles, setSelectedStyles] =
    useState<string[]>(["classic", "quiet_luxury"]);

  const [selectedColors, setSelectedColors] =
    useState<string[]>(["black", "white", "navy", "beige"]);

  const [advanced, setAdvanced] = useState(false);
  const [busy, setBusy] = useState(false);

  const [notice, setNotice] = useState(
    "Choose your direction and create a coordinated look."
  );

  const [result, setResult] = useState<string[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        setCategoriesLoading(true);
        setCategoriesError("");

        const response = await fetch("/api/v1/categories", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load categories.");
        }

        const payload: unknown = await response.json();

        if (
          !payload ||
          typeof payload !== "object" ||
          !(payload as CategoriesApiResponse).success ||
          !Array.isArray((payload as CategoriesApiResponse).data)
        ) {
          throw new Error("The categories API returned an invalid response.");
        }

        const loadedCategories = (payload as CategoriesApiResponse).data
          .filter(
            (category) =>
              typeof category.id === "string" &&
              typeof category.name === "string" &&
              typeof category.slug === "string" &&
              (category.parentId === null ||
                typeof category.parentId === "string")
          )
          .sort((a, b) => a.sortOrder - b.sortOrder);

        setCategories(loadedCategories);

        // Resolve the default categories to their real database IDs.
        const defaultIds = loadedCategories
          .filter((category) =>
            ["shirts", "trousers"].includes(category.slug)
          )
          .map((category) => category.id);

        setSelectedAnchors((current) =>
          current.length > 0 ? current : defaultIds
        );
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setCategoriesError(
          error instanceof Error
            ? error.message
            : "Unable to load categories."
        );
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false);
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, []);

  const modeLabel = useMemo(() => {
    if (mode === "occasion_first") {
      return occasions.find((item) => item.id === occasion)?.label ?? occasion;
    }

    return selectedAnchors
      .map(
        (id) =>
          categories.find((item) => item.id === id)?.name ?? id
      )
      .join(" + ");
  }, [mode, occasion, selectedAnchors, categories]);

  async function generate() {
    if (busy) return;

    if (mode === "category_first") {
      if (categoriesLoading) {
        setNotice("Please wait while categories load.");
        return;
      }

      if (categoriesError) {
        setNotice("Categories could not be loaded. Please refresh and try again.");
        return;
      }

      if (selectedAnchors.length === 0) {
        setNotice("Please select at least one anchor category.");
        return;
      }
    }

    setBusy(true);
    setResult([]);
    setNotice("Creating your coordinated looks...");

    try {
      const requestBody = {
        generationMode: mode,
        criteria: {
          occasionIds:
            mode === "occasion_first" ? [occasion] : [],
          styleIds: selectedStyles,
          colorIds: selectedColors,
          fitIds: [],
          seasonIds: [],
          brandIds: [],
          categoryIds:
            mode === "category_first" ? selectedAnchors : [],
          fabricIds: [],
        },
        sourcePreference: source,
        resultCount: 4,
      };

      const response = await fetch(
        "/api/v1/outfit-generation/sessions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? "The generation API route has not been implemented yet."
            : "Could not create an outfit generation session."
        );
      }

      const sessionPayload: unknown = await response.json();

      if (
        !sessionPayload ||
        typeof sessionPayload !== "object" ||
        typeof (sessionPayload as { data?: { sessionId?: unknown } })
          .data?.sessionId !== "string"
      ) {
        throw new Error("Invalid generation session response.");
      }

      const sessionId = (
        sessionPayload as { data: { sessionId: string } }
      ).data.sessionId;

      const generated = await fetch(
        `/api/v1/outfit-generation/sessions/${encodeURIComponent(sessionId)}/generate`,
        { method: "POST" }
      );

      if (!generated.ok) {
        throw new Error("Could not generate outfit candidates.");
      }

      const generatedPayload: unknown = await generated.json();

      if (!isCandidateResponse(generatedPayload)) {
        throw new Error("Invalid outfit generation response.");
      }

      const candidates = generatedPayload.data.candidates;

      setResult(
        candidates.map((candidate) =>
          `${candidate.id}: ${candidate.items
            .map((item) => item.name)
            .join(" · ")}`
        )
      );

      setNotice(
        candidates.length
          ? "Your coordinated looks are ready."
          : "No complete match found. Adjust your preferences and try again."
      );
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F4EF] px-4 pb-12 pt-24 text-[#292A27] md:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b border-[#C9BBA9]/50 pb-5">
          <div>
            <p className="mb-2 text-[10px] uppercase tracking-[.2em] text-[#737A69]">
              Dresswell / Personal Styling
            </p>
            <h1 className="font-serif text-4xl md:text-5xl">
              Outfit Studio
            </h1>
          </div>

          <p className="text-sm text-[#737A69]">
            A considered look, built around you.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)]">
          <section className="space-y-4">
            <div className="rounded-2xl border border-[#C9BBA9]/50 bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#737A69]">
                  Curation mode
                </p>

                <div className="flex rounded-lg bg-[#F7F4EF] p-1">
                  <button
                    type="button"
                    onClick={() => setMode("occasion_first")}
                    className={`rounded-md px-3 py-2 text-xs ${
                      mode === "occasion_first"
                        ? "bg-[#292A27] text-white"
                        : "text-[#575852]"
                    }`}
                  >
                    Occasion First
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode("category_first")}
                    className={`rounded-md px-3 py-2 text-xs ${
                      mode === "category_first"
                        ? "bg-[#292A27] text-white"
                        : "text-[#575852]"
                    }`}
                  >
                    Category First
                  </button>
                </div>
              </div>

              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.16em] text-[#737A69]">
                Item source
              </p>

              <div className="flex flex-wrap gap-2">
                {([
                  { id: "both", label: "Both" },
                  { id: "catalogue", label: "Dresswell Catalogue" },
                  { id: "wardrobe", label: "My Wardrobe" },
                ] as const).map((item) => (
                  <Chip
                    key={item.id}
                    label={item.label}
                    selected={source === item.id}
                    onClick={() => setSource(item.id)}
                  />
                ))}
              </div>

              <p className="mt-3 text-xs text-[#737A69]">
                Both sources are included by default. You can exclude either
                source for this request.
              </p>
            </div>

            {mode === "occasion_first" ? (
              <div className="rounded-2xl border border-[#C9BBA9]/50 bg-white p-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.16em] text-[#737A69]">
                  01 · Choose an occasion
                </p>

                <div className="flex flex-wrap gap-2">
                  {occasions.map((item) => (
                    <Chip
                      key={item.id}
                      label={item.label}
                      selected={occasion === item.id}
                      onClick={() => setOccasion(item.id)}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#C9BBA9]/50 bg-white p-5">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.16em] text-[#737A69]">
                  01 · Anchor categories
                </p>

                <p className="mb-3 text-xs text-[#737A69]">
                  Choose the pieces you want Dresswell to build around.
                  The styling engine can add complementary garments.
                </p>

                {categoriesLoading ? (
                  <p className="text-xs text-[#737A69]" role="status">
                    Loading categories…
                  </p>
                ) : categoriesError ? (
                  <p className="text-xs text-red-700" role="alert">
                    {categoriesError}
                  </p>
                ) : categories.filter((item) => item.parentId !== null).length ===
                  0 ? (
                  <p className="text-xs text-[#737A69]">
                    No clothing categories are available yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {categories
                      .filter((item) => item.parentId !== null)
                      .map((item) => (
                        <Chip
                          key={item.id}
                          label={item.name}
                          selected={selectedAnchors.includes(item.id)}
                          onClick={() =>
                            toggle(
                              selectedAnchors,
                              item.id,
                              setSelectedAnchors
                            )
                          }
                        />
                      ))}
                  </div>
                )}
              </div>
            )}

            <div className="rounded-2xl border border-[#C9BBA9]/50 bg-white p-5">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.16em] text-[#737A69]">
                02 · Style direction
              </p>

              <div className="flex flex-wrap gap-2">
                {styles.map((item) => (
                  <Chip
                    key={item.id}
                    label={item.label}
                    selected={selectedStyles.includes(item.id)}
                    onClick={() =>
                      toggle(
                        selectedStyles,
                        item.id,
                        setSelectedStyles
                      )
                    }
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#C9BBA9]/50 bg-white p-5">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.16em] text-[#737A69]">
                03 · Colour palette
              </p>

              <div className="flex flex-wrap gap-2">
                {colors.map((item) => (
                  <Chip
                    key={item.id}
                    label={item.label}
                    selected={selectedColors.includes(item.id)}
                    onClick={() =>
                      toggle(
                        selectedColors,
                        item.id,
                        setSelectedColors
                      )
                    }
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#C9BBA9]/50 bg-white p-5">
              <button
                type="button"
                className="flex w-full justify-between text-left text-sm"
                onClick={() => setAdvanced(!advanced)}
                aria-expanded={advanced}
              >
                <span className="font-medium">Advanced filters</span>
                <span>{advanced ? "−" : "+"}</span>
              </button>

              {advanced && (
                <p className="mt-3 text-xs leading-6 text-[#737A69]">
                  Fabric, fit, season, brand and category-aware size controls
                  will be populated from Dresswell taxonomy APIs. They are
                  deliberately not hard-coded as production taxonomy values.
                </p>
              )}
            </div>
          </section>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-2xl border border-[#C9BBA9]/50 bg-white">
              <div className="flex items-center justify-between border-b border-[#C9BBA9]/40 px-5 py-4">
                <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#737A69]">
                  Avatar preview
                </p>

                <span className="text-[10px] text-[#737A69]">
                  3D viewer integration point
                </span>
              </div>

              <div className="flex min-h-[420px] items-center justify-center bg-[#E9E2D8]/60 p-8 text-center">
                <div>
                  <div className="mx-auto mb-4 flex h-64 w-44 items-center justify-center rounded-[48%] border border-[#C9BBA9]/60 bg-gradient-to-b from-[#F7F4EF] to-[#D9CCBB] text-5xl text-[#737A69]">
                    DW
                  </div>

                  <p className="font-serif text-2xl">
                    Your look, in perspective
                  </p>

                  <p className="mt-2 max-w-xs text-xs leading-5 text-[#737A69]">
                    The standard male GLB avatar and compatible garment assets
                    will render here. Unsupported garments use a 2D fallback.
                  </p>
                </div>
              </div>

              <div className="border-t border-[#C9BBA9]/40 px-5 py-4">
                <p className="text-[10px] uppercase tracking-[.16em] text-[#737A69]">
                  Current direction
                </p>

                <p className="mt-1 text-sm">
                  {modeLabel}
                  <span className="text-[#A58B68]"> · </span>
                  {selectedStyles
                    .map(
                      (id) =>
                        styles.find((item) => item.id === id)?.label ?? id
                    )
                    .join(", ") || "Curated style"}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#C9BBA9]/50 bg-white p-5">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.16em] text-[#737A69]">
                Generation
              </p>

              <button
                type="button"
                disabled={
                  busy ||
                  (mode === "category_first" &&
                    (categoriesLoading ||
                      Boolean(categoriesError) ||
                      selectedAnchors.length === 0))
                }
                onClick={generate}
                className="w-full rounded-lg bg-[#292A27] px-5 py-3 text-xs font-semibold uppercase tracking-[.14em] text-white transition hover:bg-[#737A69] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? "Creating your look…" : "Generate coordinated looks"}
              </button>

              <p role="status" aria-live="polite" className="mt-3 text-xs text-[#737A69]">
                {notice}
              </p>

              {result.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-[#C9BBA9]/40 pt-4">
                  <p className="text-[10px] uppercase tracking-[.16em] text-[#737A69]">
                    Generated candidates
                  </p>

                  {result.map((line) => (
                    <div
                      key={line}
                      className="rounded-lg bg-[#F7F4EF] p-3 text-xs leading-5"
                    >
                      {line}
                    </div>
                  ))}

                  <p className="text-[10px] text-[#737A69]">
                    Candidates are temporary until the user explicitly saves
                    a selected look.
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}