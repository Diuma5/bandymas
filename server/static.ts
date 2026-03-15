import express, { type Express } from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function serveStatic(app: Express) {
  // Vercel sudeda viską į /var/task/dist/public
  const distPath = path.resolve(__dirname, "..", "dist", "public");

  app.use(express.static(distPath));

  app.use((req, res, next) => {
    if (req.path.startsWith("/api")) return next();

    // Jei niekas nerasta, siunčiam index.html
    res.sendFile(path.join(distPath, "index.html"), (err) => {
      if (err) {
        // Paskutinis šiaudas: bandom tiesiog iš dist
        res.sendFile(path.resolve(process.cwd(), "dist", "public", "index.html"), (err2) => {
          if (err2) next();
        });
      }
    });
  });
}