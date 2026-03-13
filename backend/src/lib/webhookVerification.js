import crypto from "node:crypto";

function secureCompare(left, right) {
  const leftBuffer = Buffer.from(left, "utf8");
  const rightBuffer = Buffer.from(right, "utf8");

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export function verifyGitHubWebhookSignature(rawBody, signatureHeader) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;

  if (!secret) {
    return { valid: true, enforced: false };
  }

  if (!rawBody || !signatureHeader) {
    return { valid: false, enforced: true };
  }

  const digest = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  const expectedSignature = `sha256=${digest}`;

  return {
    valid: secureCompare(expectedSignature, signatureHeader),
    enforced: true
  };
}
