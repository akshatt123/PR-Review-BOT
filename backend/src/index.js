import cors from "cors";
import dotenv from "dotenv";
import express from "express";

import { initializeDatabase } from "./lib/db.js";
import { apiRouter } from "./routes/api.js";
import { webhookRouter } from "./routes/webhook.js";

dotenv.config();
initializeDatabase();

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173"
  })
);
app.use(
  express.json({
    limit: "1mb",
    verify: (req, _res, buffer) => {
      req.rawBody = buffer.toString("utf8");
    }
  })
);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", apiRouter);
app.use("/webhook", webhookRouter);

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
