type Props = { page: number; hasMore: boolean; setPage: (page: number) => void };

export function Pager({ page, hasMore, setPage }: Props) {
  if (page === 1 && !hasMore) return null;
  return (
    <nav className="pager" aria-label="الصفحات">
      <button type="button" className="button second" disabled={page === 1} onClick={() => setPage(page - 1)}>
        الأجدد
      </button>
      <span>صفحة {page}</span>
      <button type="button" className="button second" disabled={!hasMore} onClick={() => setPage(page + 1)}>
        الأقدم
      </button>
    </nav>
  );
}
