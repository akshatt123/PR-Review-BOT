function getRequiredToken() {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    throw new Error("Missing GITHUB_TOKEN. Add it to backend/.env before processing real PR webhooks.");
  }

  return token;
}

async function githubFetch(path, options = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${getRequiredToken()}`,
      "User-Agent": "ai-pr-review-bot",
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub API ${response.status}: ${body}`);
  }

  return response;
}

export async function fetchPullRequestContext({ owner, repo, pullNumber }) {
  const [pullResponse, filesResponse] = await Promise.all([
    githubFetch(`/repos/${owner}/${repo}/pulls/${pullNumber}`),
    githubFetch(`/repos/${owner}/${repo}/pulls/${pullNumber}/files?per_page=100`)
  ]);

  const pull = await pullResponse.json();
  const files = await filesResponse.json();

  return {
    owner,
    repo,
    number: pull.number,
    title: pull.title,
    body: pull.body || "",
    author: pull.user?.login || "unknown",
    htmlUrl: pull.html_url,
    changedFiles: files.map((file) => ({
      path: file.filename,
      status: file.status,
      additions: file.additions,
      deletions: file.deletions,
      patch: file.patch || ""
    }))
  };
}

export async function upsertPullRequestComment({ owner, repo, pullNumber, body }) {
  const marker = "<!-- ai-pr-review-bot-comment -->";
  const finalBody = `${marker}\n${body}`;
  const commentsResponse = await githubFetch(
    `/repos/${owner}/${repo}/issues/${pullNumber}/comments?per_page=100`
  );
  const comments = await commentsResponse.json();
  const existing = comments.find((comment) => comment.body?.includes(marker));

  if (existing) {
    const updateResponse = await githubFetch(
      `/repos/${owner}/${repo}/issues/comments/${existing.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ body: finalBody })
      }
    );

    return updateResponse.json();
  }

  const createResponse = await githubFetch(
    `/repos/${owner}/${repo}/issues/${pullNumber}/comments`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ body: finalBody })
    }
  );

  return createResponse.json();
}
