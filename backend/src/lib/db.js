import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "../../data");
const dbPath = path.join(dataDir, "pr-review-bot.db");

fs.mkdirSync(dataDir, { recursive: true });

export const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      repo_owner TEXT DEFAULT '',
      repo_name TEXT DEFAULT '',
      github_token_configured INTEGER DEFAULT 0,
      gemini_configured INTEGER DEFAULT 0,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pull_requests (
      id TEXT PRIMARY KEY,
      number INTEGER NOT NULL,
      title TEXT NOT NULL,
      author TEXT DEFAULT '',
      status TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      summary TEXT DEFAULT '',
      risk TEXT DEFAULT 'low',
      changed_files INTEGER DEFAULT 0,
      repo_owner TEXT DEFAULT '',
      repo_name TEXT DEFAULT '',
      comment_url TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS findings (
      id TEXT PRIMARY KEY,
      pull_request_id TEXT NOT NULL,
      title TEXT NOT NULL,
      severity TEXT NOT NULL,
      file TEXT DEFAULT '',
      detail TEXT NOT NULL,
      FOREIGN KEY (pull_request_id) REFERENCES pull_requests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS suggested_tests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pull_request_id TEXT NOT NULL,
      test_text TEXT NOT NULL,
      FOREIGN KEY (pull_request_id) REFERENCES pull_requests(id) ON DELETE CASCADE
    );
  `);

  const existingSettings = db.prepare("SELECT id FROM settings WHERE id = 1").get();

  if (!existingSettings) {
    db.prepare(`
      INSERT INTO settings (id, repo_owner, repo_name, github_token_configured, gemini_configured)
      VALUES (1, '', '', 0, 0)
    `).run();
  }
}
