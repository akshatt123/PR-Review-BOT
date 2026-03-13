export function renderReviewComment(review, context) {
  const findingsSection = review.findings.length
    ? review.findings
        .map(
          (finding) =>
            `- **[${finding.severity.toUpperCase()}] ${finding.title}**${finding.file ? ` (${finding.file})` : ""}\n  ${finding.detail}`
        )
        .join("\n")
    : "- No critical findings were identified in this review run.";

  const testsSection = review.suggestedTests.length
    ? review.suggestedTests.map((test) => `- ${test}`).join("\n")
    : "- Add focused regression tests around the changed code paths.";

  return [
    `## AI PR Review for #${context.number}`,
    "",
    `**Overall risk:** ${review.risk}`,
    "",
    review.summary,
    "",
    "### Findings",
    findingsSection,
    "",
    "### Suggested Tests",
    testsSection
  ].join("\n");
}
