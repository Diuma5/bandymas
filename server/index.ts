import express from "express";
import { registerRoutes } from "./routes.js";
import { createServer } from "http";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// --- APSAUGOS BLOKAS (Basic Auth) ---
app.use((req, res, next) => {
  // Praleidžiame statinius assets, kad jie užsikrautų (stiliai, logo ir t.t.)
  if (req.path.startsWith('/assets')) return next();

  const adminPass = process.env.ADMIN_PASS || "laikinas123";
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.set('WWW-Authenticate', 'Basic realm="Saskaitos"');
    return res.status(401).send('Prisijunkite prie sistemos');
  }

  const auth = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');
  const user = auth[0];
  const pass = auth[1];

  if (user === 'Vadimas' && pass === adminPass) {
    return next();
  } else {
    res.set('WWW-Authenticate', 'Basic realm="Saskaitos"');
    return res.status(401).send('Neteisingas vartotojas arba slaptažodis');
  }
});
// -------------------------------------

const httpServer = createServer(app);

(async () => {
  await registerRoutes(httpServer, app);

  if (process.env.NODE_ENV === "development") {
    const { setupVite } = await import("./vite.js");
    await setupVite(httpServer, app);

    // Tik development aplinkoje klausomės porto
    const port = Number(process.env.PORT) || 5000;
    httpServer.listen(port, "0.0.0.0", () => {
      console.log(`Server running on port ${port}`);
    });
  } else {
    // Vercel gamybinė aplinka – BE listen()
    const { serveStatic } = await import("./static.js");
    serveStatic(app);
  }
})().catch(err => {
  console.error("Critical Server Error:", err);
  process.exit(1);
});

export default app;
