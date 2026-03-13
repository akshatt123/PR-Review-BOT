function buildPrompt(context) {
  const fileSection = context.changedFiles
    .map((file) => {
      const patch = file.patch ? file.patch.slice(0, 6000) : "No patch available.";
      return [
        `File: ${file.path}`,
        `Status: ${file.status}`,
        `Additions: ${file.additions}, Deletions: ${file.deletions}`,
        "Patch:",
        patch
      ].join("\n");
    })
    .join("\n\n---\n\n");

  return [
    "You are an expert AI pull request reviewer.",
    "Review the pull request and return strict JSON only.",
    "Focus on correctness, regressions, security, maintainability risks, and missing tests.",
    "Avoid style-only nitpicks.",
    "Return JSON with this exact shape:",
    '{"summary":"string","risk":"low|medium|high","findings":[{"title":"string","severity":"low|medium|high","file":"string","detail":"string"}],"suggestedTests":["string"]}',
    "If there are no findings, return an empty findings array and still provide useful suggestedTests.",
    "",
    `Repository: ${context.owner}/${context.repo}`,
    `Pull Request: #${context.number} ${context.title}`,
    `Author: ${context.author}`,
    `Description: ${context.body || "No PR description provided."}`,
    "",
    "Changed files and diffs:",
    fileSection
  ].join("\n");
}

function normalizeReview(payload, fallbackContext) {
  const risk = ["low", "medium", "high"].includes(payload?.risk) ? payload.risk : "medium";
  const findings = Array.isArray(payload?.findings)
    ? payload.findings.map((finding, index) => ({
        id: `finding-${fallbackContext.number}-${index + 1}`,
        title: finding?.title || `Finding ${index + 1}`,
        severity: ["low", "medium", "high"].includes(finding?.severity)
          ? finding.severity
          : "medium",
        file: finding?.file || "",
        detail: finding?.detail || "No detail provided."
      }))
    : [];

  const suggestedTests = Array.isArray(payload?.suggestedTests)
    ? payload.suggestedTests.filter((item) => typeof item === "string" && item.trim())
    : [];

  return {
    summary:
      payload?.summary ||
      `Reviewed PR #${fallbackContext.number} with ${fallbackContext.changedFiles.length} changed file(s).`,
    risk,
    findings,
    suggestedTests
  };
}

function resolveModelName() {
  const rawModel = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  return rawModel.startsWith("models/") ? rawModel : `models/${rawModel}`;
}

export async function generateReview(context) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY. Add it to backend/.env before running AI reviews.");
  }

  const model = resolveModelName();
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: buildPrompt(context) }]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2
        }
      })
    }
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Gemini API ${response.status}: ${body}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error("Gemini returned an empty response.");
  }

  let parsed;

  try {
    parsed = JSON.parse(rawText);
  } catch (error) {
    throw new Error(`Gemini returned invalid JSON: ${error instanceof Error ? error.message : "parse failure"}`);
  }

  return normalizeReview(parsed, context);
}
