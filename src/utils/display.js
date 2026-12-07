/** Human-readable dynasty label from ruler record fields */
export function formatDynastyLabel(ruler) {
  const raw = ruler?.dynasty || ruler?.dynasty_name || ruler?.dynasty_id;
  if (!raw) return "";
  return String(raw)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function rulerLinkLabel(ruler) {
  const dynasty = formatDynastyLabel(ruler);
  return dynasty ? `${ruler.name} (${dynasty})` : ruler.name;
}

/** Safely format a review timestamp (created_at / createdAt), returning "" if missing or invalid. */
export function formatReviewDate(review) {
  const raw = review?.created_at || review?.createdAt;
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
