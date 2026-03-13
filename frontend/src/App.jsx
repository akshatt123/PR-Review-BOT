import { NavLink, Route, Routes } from "react-router-dom";

import { DashboardPage } from "./pages/DashboardPage.jsx";
import { PullRequestPage } from "./pages/PullRequestPage.jsx";
import { SettingsPage } from "./pages/SettingsPage.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">AI Engineering</p>
          <h1>PR Review Bot</h1>
          <p className="sidebar-copy">
            Review pull requests with Gemini and track findings in one place.
          </p>
        </div>

        <nav className="nav-list">
          <NavLink className="nav-link" to="/">
            Dashboard
          </NavLink>
          <NavLink className="nav-link" to="/settings">
            Settings
          </NavLink>
        </nav>
      </aside>

      <main className="content-panel">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/pull-requests/:id" element={<PullRequestPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
}