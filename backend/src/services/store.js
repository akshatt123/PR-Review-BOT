import { db } from "../lib/db.js";

function mapPullRequest(row) {
  if (!row) {
    return null;
  }

  const findings = db
    .prepare(
      `SELECT id, title, severity, file, detail
       FROM findings
       WHERE pull_request_id = ?
       ORDER BY rowid ASC`
    )
    .all(row.id);

  const suggestedTests = db
    .prepare(
      `SELECT test_text
       FROM suggested_tests
       WHERE pull_request_id = ?
       ORDER BY id ASC`
    )
    .all(row.id)
    .map((item) => item.test_text);

  return {
    id: row.id,
    number: row.number,
    title: row.title,
    author: row.author,
    status: row.status,
    updatedAt: row.updated_at,
    summary: row.summary,
    risk: row.risk,
    changedFiles: row.changed_files,
    repoOwner: row.repo_owner,
    repoName: row.repo_name,
    commentUrl: row.comment_url,
    findings,
    suggestedTests
  };
}

export function getPullRequests() {
  const rows = db
    .prepare(
      `SELECT *
       FROM pull_requests
       ORDER BY datetime(updated_at) DESC`
    )
    .all();

  return rows.map(mapPullRequest);
}

export function getPullRequestById(id) {
  const row = db.prepare("SELECT * FROM pull_requests WHERE id = ?").get(id);
  return mapPullRequest(row);
}

export function getSettings() {
  const row = db.prepare("SELECT * FROM settings WHERE id = 1").get();

  return {
    repoOwner: row?.repo_owner || process.env.GITHUB_REPOSITORY_OWNER || "",
    repoName: row?.repo_name || process.env.GITHUB_REPOSITORY_NAME || "",
    githubTokenConfigured: Boolean(process.env.GITHUB_TOKEN) || Boolean(row?.github_token_configured),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY) || Boolean(row?.gemini_configured)
  };
}

export function saveSettings(payload) {
  const current = getSettings();
  const next = {
    repoOwner: payload.repoOwner ?? current.repoOwner,
    repoName: payload.repoName ?? current.repoName,
    githubTokenConfigured:
      payload.githubTokenConfigured ?? current.githubTokenConfigured,
    geminiConfigured: payload.geminiConfigured ?? current.geminiConfigured
  };

  db.prepare(
    `UPDATE settings
     SET repo_owner = ?,
         repo_name = ?,
         github_token_configured = ?,
         gemini_configured = ?,
         updated_at = ?
     WHERE id = 1`
  ).run(
    next.repoOwner,
    next.repoName,
    Number(Boolean(next.githubTokenConfigured)),
    Number(Boolean(next.geminiConfigured)),
    new Date().toISOString()
  );

  return getSettings();
}

export function upsertPullRequest(pullRequest) {
  const transaction = db.transaction((record) => {
    db.prepare(
      `INSERT INTO pull_requests (
        id, number, title, author, status, updated_at, summary, risk, changed_files, repo_owner, repo_name, comment_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        number = excluded.number,
        title = excluded.title,
        author = excluded.author,
        status = excluded.status,
        updated_at = excluded.updated_at,
        summary = excluded.summary,
        risk = excluded.risk,
        changed_files = excluded.changed_files,
        repo_owner = excluded.repo_owner,
        repo_name = excluded.repo_name,
        comment_url = excluded.comment_url`
    ).run(
      record.id,
      record.number,
      record.title,
      record.author,
      record.status,
      record.updatedAt,
      record.summary,
      record.risk,
      record.changedFiles,
      record.repoOwner || "",
      record.repoName || "",
      record.commentUrl || ""
    );

    db.prepare("DELETE FROM findings WHERE pull_request_id = ?").run(record.id);
    db.prepare("DELETE FROM suggested_tests WHERE pull_request_id = ?").run(record.id);

    const insertFinding = db.prepare(
      `INSERT INTO findings (id, pull_request_id, title, severity, file, detail)
       VALUES (?, ?, ?, ?, ?, ?)`
    );

    for (const finding of record.findings || []) {
      insertFinding.run(
        finding.id,
        record.id,
        finding.title,
        finding.severity,
        finding.file || "",
        finding.detail
      );
    }

    const insertTest = db.prepare(
      `INSERT INTO suggested_tests (pull_request_id, test_text)
       VALUES (?, ?)`
    );

    for (const test of record.suggestedTests || []) {
      insertTest.run(record.id, test);
    }
  });

  transaction(pullRequest);
  return getPullRequestById(pullRequest.id);
}
