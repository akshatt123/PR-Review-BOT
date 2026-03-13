import { Router } from "express";

import { verifyGitHubWebhookSignature } from "../lib/webhookVerification.js";
import { runReviewFromWebhook } from "../services/reviewService.js";

export const webhookRouter = Router();

webhookRouter.post("/github", async (req, res) => {
  try {
    const signatureHeader = req.get("x-hub-signature-256");
    const verification = verifyGitHubWebhookSignature(req.rawBody || "", signatureHeader || "");

    if (!verification.valid) {
      res.status(401).json({
        message: "Invalid GitHub webhook signature."
      });
      return;
    }

    const result = await runReviewFromWebhook(req.body || {});
    res.status(202).json({
      ...result,
      signatureVerified: verification.enforced
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to process webhook.",
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
});
