function formatDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function ArticleCard({ article }) {
  const dateLabel = formatDate(article.publishedAt);
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-full flex-col rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
    >
      <h3 className="text-base font-semibold leading-snug text-slate-900">
        {article.title}
      </h3>
      {article.summary ? (
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {article.summary}
        </p>
      ) : null}
      <div className="mt-auto pt-3 text-xs text-slate-400">
        {article.source ? <span>{article.source}</span> : <span>Unknown source</span>}
        {dateLabel ? <span> · {dateLabel}</span> : null}
      </div>
    </a>
  );
}
