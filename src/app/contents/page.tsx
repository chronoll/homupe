import { getContents } from "@/lib/notion";
import { enrichContentEntries } from "@/lib/contentEntries";
import { selectContentPage } from "@/lib/contentPagination";
import { PageLayout, ContentFrame } from "@/components/PageLayout";
import ContentsView from "@/components/ContentsView";

export const revalidate = 3600;

export default async function ContentsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const rawContents = await getContents();
  const contentPage = selectContentPage(rawContents, params.page);
  const contents = await enrichContentEntries(contentPage.entries);

  return (
    <PageLayout title="コンテンツ" maxWidth={9999} className="contents-page-root" innerClassName="contents-page-inner">
      <div className="contents-page-wrapper" style={{ margin: "0 clamp(8px, 4vw, 44px)" }}>
        <ContentFrame className="contents-frame">
          <ContentsView
            entries={contents}
            currentPage={contentPage.currentPage}
            totalPages={contentPage.totalPages}
          />
        </ContentFrame>
      </div>
    </PageLayout>
  );
}
