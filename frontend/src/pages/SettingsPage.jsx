import { useEffect, useState } from "react";

import { fetchSettings, saveSettings } from "../lib/api.js";

export function SettingsPage() {
  const [formState, setFormState] = useState({
    repoOwner: "",
    repoName: "",
    githubTokenConfigured: false,
    geminiConfigured: false
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSettings().then(setFormState);
  }, []);

  function updateField(event) {
    const { name, value, type, checked } = event.target;

    setFormState((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const response = await saveSettings(formState);
    setFormState(response);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <section className="panel panel-spacious">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Settings</p>
          <h2>Local project configuration</h2>
          <p>Store the repo details and mark which credentials are ready for local testing.</p>
        </div>
      </div>

      <form className="settings-form" onSubmit={handleSubmit}>
        <label>
          Repo owner
          <input name="repoOwner" onChange={updateField} value={formState.repoOwner} />
        </label>

        <label>
          Repo name
          <input name="repoName" onChange={updateField} value={formState.repoName} />
        </label>

        <label className="checkbox-row">
          <input
            checked={formState.githubTokenConfigured}
            name="githubTokenConfigured"
            onChange={updateField}
            type="checkbox"
          />
          GitHub token configured
        </label>

        <label className="checkbox-row">
          <input
            checked={formState.geminiConfigured}
            name="geminiConfigured"
            onChange={updateField}
            type="checkbox"
          />
          Gemini API key configured
        </label>

        <button className="primary-button" type="submit">
          Save settings
        </button>

        {saved ? <p className="save-note">Settings saved.</p> : null}
      </form>
    </section>
  );
}