import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { StatusPill } from "../components/StatusPill.jsx";
import { fetchPullRequests } from "../lib/api.js";

export function DashboardPage() {
  const [pullRequests, setPullRequests] = useState([]);

  useEffect(() => {
    fetchPullRequests().then(setPullRequests);
  }, []);

  const reviewedCount = pullRequests.filter((item) => item.status === "reviewed").length;

  return (
    <div className="page-stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Workspace</p>
          <h2>Track AI PR reviews without extra noise.</h2>
          <p className="hero-copy">
            A compact control center for incoming pull requests, findings, and suggested tests.
          </p>
        </div>

        <div className="metric-grid">
          <article className="metric-card">
            <span>Total PRs</span>
            <strong>{pullRequests.length}</strong>
          </article>
          <article className="metric-card">
            <span>Reviewed</span>
            <strong>{reviewedCount}</strong>
          </article>
          <article className="metric-card">
            <span>Queued</span>
            <strong>{pullRequests.length - reviewedCount}</strong>
          </article>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Recent pull requests</p>
            <h3>Latest activity</h3>
          </div>
        </div>

        <div className="card-list">
          {pullRequests.map((pullRequest) => (
            <Link className="pr-card" key={pullRequest.id} to={`/pull-requests/${pullRequest.id}`}>
              <div className="pr-card-row">
                <div>
                  <h4>{pullRequest.title}</h4>
                  <p>
                    #{pullRequest.number} by {pullRequest.author}
                  </p>
                </div>
                <StatusPill tone={pullRequest.status === "reviewed" ? "success" : "warning"}>
                  {pullRequest.status}
                </StatusPill>
              </div>

              <p className="summary-text">{pullRequest.summary}</p>

              <div className="pr-card-row">
                <span>{pullRequest.changedFiles} changed files</span>
                <StatusPill tone={pullRequest.risk === "high" ? "danger" : "neutral"}>
                  {pullRequest.risk} risk
                </StatusPill>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}