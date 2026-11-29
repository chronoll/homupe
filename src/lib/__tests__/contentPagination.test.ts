import { selectContentPage } from "@/lib/contentPagination";
import type { ContentEntry } from "@/lib/notion";

function entry(id: string, date: string, pickup = false): ContentEntry {
  return {
    id,
    title: id,
    url: `https://example.com/${id}`,
    imageUrl: null,
    media: "記事",
    date,
    body: "",
    pickup,
  };
}

describe("selectContentPage", () => {
  const contents = [
    entry("pickup", "2026-11-29", true),
    entry("week-6", "2026-11-24"),
    entry("week-5", "2026-11-17"),
    entry("week-4-a", "2026-11-10"),
    entry("week-4-b", "2026-11-12"),
    entry("week-3", "2026-11-03"),
    entry("week-2", "2026-10-27"),
    entry("week-1", "2026-10-20"),
  ];

  it("selects four whole weeks for page 2 without first-page entries or pickups", () => {
    const result = selectContentPage(contents, "2");

    expect(result.currentPage).toBe(2);
    expect(result.totalPages).toBe(2);
    expect(result.weeks).toEqual(["2026-10-26", "2026-10-19"]);
    expect(result.entries.map(({ id }) => id)).toEqual(["week-2", "week-1"]);
  });

  it.each([undefined, "0", "invalid", "-3"])(
    "normalizes %p to the first page and includes pickups",
    (page) => {
      const result = selectContentPage(contents, page);

      expect(result.currentPage).toBe(1);
      expect(result.entries.map(({ id }) => id)).toEqual([
        "pickup",
        "week-6",
        "week-5",
        "week-4-a",
        "week-4-b",
        "week-3",
      ]);
    }
  );

  it("clamps an excessive page to the last available page", () => {
    const result = selectContentPage(contents, "99");

    expect(result.currentPage).toBe(2);
    expect(result.entries.map(({ id }) => id)).toEqual(["week-2", "week-1"]);
  });

  it("includes pickups when an excessive page clamps to the only page", () => {
    const result = selectContentPage(contents.slice(0, 3), "99");

    expect(result.currentPage).toBe(1);
    expect(result.entries.map(({ id }) => id)).toEqual([
      "pickup",
      "week-6",
      "week-5",
    ]);
  });
});
