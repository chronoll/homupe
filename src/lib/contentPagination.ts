import { getContentWeekStart } from "@/lib/contentDates";
import type { ContentEntry } from "@/lib/notion";

export const CONTENT_WEEKS_PER_PAGE = 4;

export interface ContentPage {
  currentPage: number;
  totalPages: number;
  entries: ContentEntry[];
  weeks: string[];
}

function parsePage(value?: string): number {
  const parsed = Number.parseInt(value || "1", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export function selectContentPage(
  contents: ContentEntry[],
  page?: string
): ContentPage {
  const grouped = new Map<string, ContentEntry[]>();
  for (const entry of contents) {
    if (entry.pickup) continue;

    const week = getContentWeekStart(entry.date);
    const entries = grouped.get(week) || [];
    entries.push(entry);
    grouped.set(week, entries);
  }

  const allWeeks = [...grouped.keys()].sort((a, b) => {
    if (a === "undated") return 1;
    if (b === "undated") return -1;
    return b.localeCompare(a);
  });
  const totalPages = Math.max(
    1,
    Math.ceil(allWeeks.length / CONTENT_WEEKS_PER_PAGE)
  );
  const currentPage = Math.min(parsePage(page), totalPages);
  const start = (currentPage - 1) * CONTENT_WEEKS_PER_PAGE;
  const weeks = allWeeks.slice(start, start + CONTENT_WEEKS_PER_PAGE);
  const entries = weeks.flatMap((week) => grouped.get(week) || []);

  if (currentPage === 1) {
    entries.unshift(...contents.filter((entry) => entry.pickup));
  }

  return { currentPage, totalPages, entries, weeks };
}
