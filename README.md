# AI PR Review Bot

An end-to-end AI code review system that connects GitHub pull requests, Gemini-powered analysis, persistent review history, and a polished React dashboard into one practical developer workflow.

## Overview

AI PR Review Bot is a full-stack developer tool that automatically reviews GitHub pull requests using Gemini, posts review feedback back to the pull request, stores the results in SQLite, and visualizes the review history in a clean dashboard.

Instead of being a mock AI demo, this project runs a real workflow:
- GitHub sends PR webhook events to the backend
- the backend fetches the latest PR metadata, changed files, and diffs from GitHub
- Gemini analyzes the code changes and returns structured review output
- the backend stores the review history locally in SQLite
- the bot posts or updates a PR review comment on GitHub
- the frontend dashboard shows the same review results for browsing and inspection

This makes the project strong for both portfolio/demo use and as a foundation for an internal engineering tool.

## Screenshots

### Frontend Dashboard

![Frontend Dashboard](./docs/images/frontend-dashboard.png)

### GitHub PR Review Flow

![GitHub PR Overview](./docs/images/github-pr-overview.png)

![GitHub Inline Context](./docs/images/github-inline-context.png)

![GitHub Findings And Tests](./docs/images/github-findings-and-tests.png)

Note: place your screenshots in `docs/images/` using the file names above so they render properly on GitHub.

## What The Bot Currently Does

- Automatically reviews pull requests when GitHub sends PR webhook events
- Fetches live PR details, changed files, and patch diffs from GitHub
- Sends PR context to Gemini for AI-based review analysis
- Generates structured output with:
  - summary
  - risk level
  - findings
  - suggested tests
- Stores review history in SQLite so previous PR reviews remain available after restart
- Posts one PR review comment back to GitHub and updates the same comment on reruns
- Shows recent PRs, summaries, findings, and status inside a React dashboard
- Saves repo configuration in the app settings screen
- Verifies webhook signatures when `GITHUB_WEBHOOK_SECRET` is configured

## Core Features

- Full-stack architecture with React frontend and Express backend
- Live Gemini integration
- GitHub webhook-driven automation
- GitHub REST API integration for PR context and comment updates
- Persistent SQLite storage
- Review history dashboard
- Single-comment upsert logic to avoid comment spam
- Local-first setup for easy side-project demos

## Tech Stack

- Frontend: React, Vite, custom CSS
- Backend: Node.js, Express
- Database: SQLite via `better-sqlite3`
- AI: Gemini API
- Integrations: GitHub REST API and GitHub Webhooks
- Tunnel for local testing: ngrok

## Project Structure

```text
backend/
  data/                     SQLite database file
  src/
    lib/                    DB setup and webhook verification
    routes/                 API routes and webhook routes
    services/               GitHub, Gemini, review, comment, store logic
frontend/
  src/
    components/             Reusable UI pieces
    lib/                    API helpers
    pages/                  Dashboard, PR detail, settings
    styles/                 Global styling
docs/
  images/                   README screenshots
```

For a deeper walkthrough of the architecture and internal logic, see [PROJECT_GUIDE.md](./PROJECT_GUIDE.md).

## Complete Setup And Run Guide

These are the full 7 steps someone can follow after cloning the repository.

### 1. Clone the repository and install dependencies

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
npm install
```

### 2. Create a GitHub test repository for webhook testing

Create a separate sample repo on GitHub, for example `pr-bot-demo`.

This repo is where you will:
- create branches
- open pull requests
- trigger live AI reviews

A small repo with files like `index.js`, `utils.js`, and `README.md` is enough.

### 3. Create your backend environment file

Create `backend/.env` from `backend/.env.example`.

Example:

```env
PORT=4000
FRONTEND_ORIGIN=http://localhost:5173
GITHUB_TOKEN=your_fine_grained_github_token
GITHUB_WEBHOOK_SECRET=your_random_secret_string
GITHUB_REPOSITORY_OWNER=your_github_username
GITHUB_REPOSITORY_NAME=pr-bot-demo
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

What these fields mean:
- `GITHUB_TOKEN`: used by the backend to fetch PR data and post/update comments
- `GITHUB_WEBHOOK_SECRET`: shared secret used to verify webhook requests from GitHub
- `GITHUB_REPOSITORY_OWNER`: fallback repo owner value
- `GITHUB_REPOSITORY_NAME`: fallback repo name value
- `GEMINI_API_KEY`: used to call Gemini for review generation

Recommended GitHub token:
- use a fine-grained personal access token
- scope it to your sample repo
- grant `Pull requests: Write`

### 4. Start the backend and frontend locally

Backend:

```bash
npm run dev:backend
```

Frontend:

```bash
npm run dev:frontend
```

Open the app in the browser:
- Frontend: `http://localhost:5173`
- Backend health check: `http://localhost:4000/health`

### 5. Configure the repo inside the frontend settings page

Open the app and go to `Settings`.

Fill in:
- `Repo owner` = your GitHub username or org
- `Repo name` = your test repo name

Then save settings.

This is useful because the backend can use the webhook payload first, and then fall back to the saved repo values if needed.

### 6. Expose the local backend with ngrok and add the GitHub webhook

Start ngrok:

```bash
ngrok http 4000
```

It will give you a public HTTPS URL such as:

```text
https://your-ngrok-url.ngrok-free.app
```

Now go to your sample repo on GitHub:
- `Settings`
- `Webhooks`
- `Add webhook`

Use these values:
- Payload URL: `https://your-ngrok-url/webhook/github`
- Content type: `application/json`
- Secret: use the same value as `GITHUB_WEBHOOK_SECRET`
- Events: select `Pull requests`

Important:
- if you restart ngrok on the free plan, the public URL usually changes
- when that happens, update the GitHub webhook payload URL

### 7. Create a branch, open a PR, and test the live review flow

In your sample repo:

```bash
git checkout -b test-pr-review
```

Make a small code change, then commit and push:

```bash
git add .
git commit -m "Add test change for AI review"
git push -u origin test-pr-review
```

Then open a pull request from `test-pr-review` into `main`.

What should happen next:
- GitHub sends a webhook to your backend
- the backend verifies the webhook signature
- the backend fetches PR details and diff data from GitHub
- Gemini reviews the PR
- the bot posts or updates a review comment on GitHub
- the review is stored in SQLite
- the frontend dashboard shows the reviewed PR

## How To Use The Project After Setup

Once configured, the normal usage cycle is simple:

1. Keep the backend running
2. Keep the frontend running
3. Keep ngrok running
4. Open or update pull requests in your sample repo
5. Watch the bot review PRs automatically
6. Inspect results both in GitHub and in the dashboard

You can also test reruns by pushing new commits to the same PR. The bot should update its previous comment instead of creating a new one each time.

## How It Works Internally

1. GitHub sends a PR webhook event
2. Express receives it at `POST /webhook/github`
3. The backend validates the webhook signature if a secret is configured
4. The backend fetches live PR details and file patches from GitHub
5. The backend builds a review prompt and sends it to Gemini
6. Gemini returns structured JSON review data
7. The backend stores the review in SQLite
8. The backend posts or updates the PR comment
9. The frontend reads saved review data from backend APIs and displays it

## Current Capabilities

The current version supports:
- local-first end-to-end PR review testing
- multi-PR review history for the same repo
- reviewing PRs from any contributor on the connected repository
- GitHub comment updates on repeated PR changes
- frontend dashboard for browsing prior reviews
- live Gemini analysis instead of mock review data

## Current Limitations

- Designed for local/demo use, not production hosting
- Uses a personal access token, not GitHub App authentication
- Review history is stored locally in SQLite, not in a shared production database
- No team auth, RBAC, or multi-tenant support
- No automated test suite yet for routes/services/UI
- No inline GitHub review comments yet; the main output is a consolidated PR comment
- Free ngrok URLs typically change between sessions
- Best suited to one user or one locally hosted demo environment at a time

## How This Can Be Used In Organisations

As an internal engineering productivity tool, this project can be used as a first-pass AI reviewer before human review begins.

Benefits for organizations:
- reduces reviewer load on routine pull requests
- highlights likely regressions and missing tests early
- gives junior developers faster feedback loops
- creates a searchable history of PR-level AI reviews
- standardizes baseline review quality across repositories

## Common Organisational Use Cases

- First-pass automated review before assigning human reviewers
- Risk highlighting on large or fast-moving pull requests
- Test coverage suggestions for changed business logic
- Internal engineering dashboards for recent review activity
- Team-specific review automation for shared repositories

## Recommended Future Improvements

- GitHub App authentication instead of personal access tokens
- deployment to a public host instead of local ngrok
- inline file-level PR comments in addition to summary comments
- severity filters and quality gates
- repository-specific review policies and prompt rules
- PostgreSQL or another shared DB for multi-user environments
- automated tests for backend services and frontend UI
- manual rerun action from the dashboard

## Useful Commands

```bash
npm install
npm run dev:backend
npm run dev:frontend
npm run build --workspace backend
npm run build --workspace frontend
ngrok http 4000
```

## Security Notes

- Never commit your real `.env` file
- Never commit your GitHub token or Gemini API key
- If any key was shared publicly during development, rotate it before publishing the project

## Docs

- [PROJECT_GUIDE.md](./PROJECT_GUIDE.md)
- [GitHub Personal Access Tokens](https://docs.github.com/en/github/authenticating-to-github/creating-a-personal-access-token)
- [Fine-grained Token Permissions](https://docs.github.com/en/rest/overview/permissions-required-for-fine-grained-personal-access-tokens)
- [GitHub Pull Requests REST API](https://docs.github.com/en/rest/pulls/pulls)
- [GitHub Issue Comments REST API](https://docs.github.com/en/rest/issues/comments)
