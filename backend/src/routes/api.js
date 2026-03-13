import { Router } from "express";

import {
  getPullRequestById,
  getPullRequests,
  getSettings,
  saveSettings
} from "../services/store.js";

export const apiRouter = Router();

apiRouter.get("/pull-requests", (_req, res) => {
  res.json(getPullRequests());
});

apiRouter.get("/pull-requests/:id", (req, res) => {
  const pullRequest = getPullRequestById(req.params.id);

  if (!pullRequest) {
    res.status(404).json({ message: "Pull request not found." });
    return;
  }

  res.json(pullRequest);
});

apiRouter.get("/settings", (_req, res) => {
  res.json(getSettings());
});

apiRouter.post("/settings", (req, res) => {
  const settings = saveSettings(req.body || {});
  res.json(settings);
});