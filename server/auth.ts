import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import type { Express, Request, Response, NextFunction } from "express";
import { pool } from "./db";

const PgStore = connectPgSimple(session);

export function setupAuth(app: Express) {
  app.use(
    session({
      store: new PgStore({
        pool: pool as any,
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET || "fallback-secret-change-me",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy((username, password, done) => {
      const adminUser = process.env.ADMIN_USER;
      const adminPass = process.env.ADMIN_PASS;

      if (!adminUser || !adminPass) {
        return done(new Error("ADMIN_USER ir ADMIN_PASS nenustatyti serveryje"));
      }

      if (username === adminUser && password === adminPass) {
        return done(null, { id: 1, username });
      }

      return done(null, false, { message: "Neteisingas vartotojas arba slaptažodis" });
    })
  );

  passport.serializeUser((user: any, done) => done(null, user.id));

  passport.deserializeUser((id: number, done) => {
    if (id === 1) {
      done(null, { id: 1, username: process.env.ADMIN_USER });
    } else {
      done(null, false);
    }
  });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ message: "Neprisijungta" });
}
