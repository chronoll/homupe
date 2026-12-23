/** @jest-environment node */
import { getBooks } from "@/lib/notion";

const mockQuery = jest.fn();
jest.mock("@notionhq/client", () => ({
  Client: jest.fn(() => ({ databases: { query: (...args: unknown[]) => mockQuery(...args) } })),
}));

const originalEnv = process.env;
afterEach(() => { process.env = originalEnv; mockQuery.mockReset(); });

test("books include older read years after the first 100 Notion results", async () => {
  process.env = { ...originalEnv, FACTORY_FIXTURES: "0", VERCEL_ENV: "development", NOTION_BOOKS_DATABASE_ID: "books-test" };
  const page = (id: string, finishDate: string) => ({
    id, cover: null, properties: {
      タイトル: { title: [{ plain_text: id }] }, ステータス: { status: { name: "読了" } },
      読了日: { date: { start: finishDate } }, 購入日: { date: { start: finishDate } },
    },
  });
  mockQuery.mockResolvedValueOnce({
    results: Array.from({ length: 100 }, (_, index) => page(`new-${index}`, "2027-01-01")),
    has_more: true, next_cursor: "older-books",
  }).mockResolvedValueOnce({ results: [page("older-book", "2026-01-01")], has_more: false, next_cursor: null });

  const books = await getBooks();

  expect(books).toHaveLength(101);
  expect(books[100]).toMatchObject({ id: "older-book", finishDate: "2026-01-01" });
  expect(mockQuery).toHaveBeenNthCalledWith(1, {
    database_id: "books-test", sorts: [{ property: "購入日", direction: "descending" }], page_size: 100, start_cursor: undefined,
  });
  expect(mockQuery).toHaveBeenNthCalledWith(2, expect.objectContaining({ start_cursor: "older-books", page_size: 100 }));
  expect(mockQuery).toHaveBeenCalledTimes(2);
});
