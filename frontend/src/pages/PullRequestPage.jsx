import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { StatusPill } from "../components/StatusPill.jsx";
import { fetchPullRequest } from "../lib/api.js";

export function PullRequestPage() {
  const { id } = useParams();
  const [pullRequest, setPullRequest] = useState(null);

  useEffect(() => {
    fetchPullRequest(id).then(setPullRequest);
  }, [id]);

  if (!pullRequest) {
    return <section className="panel">Loading review details...</section>;
  }

  return (
    <div className="page-stack">
      <section className="panel panel-spacious">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Review details</p>
            <h2>{pullRequest.title}</h2>
            <p>
              PR #{pullRequest.number} by {pullRequest.author}
            </p>
          </div>
          <StatusPill tone={pullRequest.risk === "high" ? "danger" : "neutral"}>
            {pullRequest.risk} risk
          </StatusPill>
        </div>

        <p className="lead-text">{pullRequest.summary}</p>
      </section>

      <section className="grid-two">
        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Findings</p>
              <h3>What needs attention</h3>
            </div>
          </div>

          <div className="finding-list">
            {pullRequest.findings.length === 0 ? (
              <p>No findings were recorded for this pull request.</p>
            ) : (
              pullRequest.findings.map((finding) => (
                <div className="finding-card" key={finding.id}>
                  <div className="pr-card-row">
                    <strong>{finding.title}</strong>
                    <StatusPill
                      tone={
                        finding.severity === "high"
                          ? "danger"
                          : finding.severity === "medium"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {finding.severity}
                    </StatusPill>
                  </div>
                  <p className="mono-label">{finding.file}</p>
                  <p>{finding.detail}</p>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Suggested tests</p>
              <h3>Useful follow-up checks</h3>
            </div>
          </div>

          <ul className="simple-list">
            {pullRequest.suggestedTests.map((test) => (
              <li key={test}>{test}</li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}