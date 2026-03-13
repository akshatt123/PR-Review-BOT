import { generateReview } from "./geminiService.js";
import { renderReviewComment } from "./commentService.js";
import {
  fetchPullRequestContext,
  upsertPullRequestComment
} from "./githubService.js";
import { getSettings, upsertPullRequest } from "./store.js";

function getRepositoryFromPayload(payload) {
  const repo = payload.repository;
  const settings = getSettings();

  return {
    owner:
      repo?.owner?.login ||
      settings.repoOwner ||
      process.env.GITHUB_REPOSITORY_OWNER ||
      "",
    repo:
      repo?.name ||
      settings.repoName ||
      process.env.GITHUB_REPOSITORY_NAME ||
      ""
  };
}

export async function runReviewFromWebhook(payload) {
  const pullRequest = payload.pull_request;

  if (!pullRequest) {
    return {
      accepted: false,
      message: "No pull_request payload detected."
    };
  }

  const { owner, repo } = getRepositoryFromPayload(payload);

  if (!owner || !repo) {
    throw new Error("Repository owner/name could not be resolved from the webhook payload, saved settings, or environment.");
  }

  const context = await fetchPullRequestContext({
    owner,
    repo,
    pullNumber: pullRequest.number
  });

  const review = await generateReview(context);
  const commentBody = renderReviewComment(review, context);
  const comment = await upsertPullRequestComment({
    owner,
    repo,
    pullNumber: pullRequest.number,
    body: commentBody
  });

  const saved = upsertPullRequest({
    id: `pr-${pullRequest.number}`,
    number: context.number,
    title: context.title,
    author: context.author,
    status: "reviewed",
    updatedAt: new Date().toISOString(),
    changedFiles: context.changedFiles.length,
    repoOwner: owner,
    repoName: repo,
    commentUrl: comment.html_url || "",
    ...review
  });

  return {
    accepted: true,
    message: "Webhook processed and review generated.",
    pullRequest: saved
  };
}
