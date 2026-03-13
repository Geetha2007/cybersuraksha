import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "CyberSuraksha Backend Active" });
  });

  // Simulated threat detection endpoint
  app.post("/api/analyze-link", (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });

    // Simple simulation logic
    const isPhishing = url.includes("login-secure") || url.includes("update-account") || url.includes("bit.ly");
    const isFakeBank = url.includes("bank") && !url.includes(".com") && !url.includes(".org");

    res.json({
      safe: !isPhishing && !isFakeBank,
      threatType: isPhishing ? "Phishing" : isFakeBank ? "Fake Banking" : null,
      riskLevel: isPhishing || isFakeBank ? "High" : "Low"
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CyberSuraksha running on http://localhost:${PORT}`);
  });
}

startServer();
