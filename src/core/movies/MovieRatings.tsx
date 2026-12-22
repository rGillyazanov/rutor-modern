import type { useMovie } from "@/core/movies/use-movie";
export function MovieRatings({
  scores,
}: Pick<ReturnType<typeof useMovie>, "scores">) {
  return scores.length ? (
    <div className="movie-ratings">
      {scores.map(({ label, value, href }) => (
        <a
          href={href}
          key={label}
          data-rm-movie=""
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>{label}</span>
          <strong>{value.toFixed(1)}</strong>
        </a>
      ))}
    </div>
  ) : null;
}
