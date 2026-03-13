const API_BASE_URL = "http://localhost:4000/api";

export async function fetchPullRequests() {
  const response = await fetch(`${API_BASE_URL}/pull-requests`);
  return response.json();
}

export async function fetchPullRequest(id) {
  const response = await fetch(`${API_BASE_URL}/pull-requests/${id}`);
  return response.json();
}

export async function fetchSettings() {
  const response = await fetch(`${API_BASE_URL}/settings`);
  return response.json();
}

export async function saveSettings(payload) {
  const response = await fetch(`${API_BASE_URL}/settings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return response.json();
}