
import express from "express";
import cors from "cors";

import rezervariRouter from "./routes/rezervari.js";
import wishlistRouter from "./routes/wishlist.js";

const app = express();

const allowedOrigins = (
  process.env.CORS_ORIGIN ?? ""
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Permitem cererile fara Origin, de exemplu cele din curl.
      // In dezvoltare permitem localhost si 127.0.0.1 pe orice port.
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(
        new Error("Originea nu este permisa de politica CORS.")
      );
    },
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    mesaj: "API Sistem de rezervari turistice",
  });
});

app.use("/rezervari", rezervariRouter);
app.use("/wishlist", wishlistRouter);

// Ruta pentru adrese inexistente.
app.use((req, res) => {
  res.status(404).json({
    error: "Ruta solicitata nu exista.",
  });
});

// Gestionarea centralizata a erorilor.
app.use((err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Corpul cererii nu contine JSON valid.",
    });
  }

  if (err.message?.includes("politica CORS")) {
    return res.status(403).json({
      error: err.message,
    });
  }

  res.status(err.status || 500).json({
    error: err.message || "A aparut o eroare interna a serverului.",
  });
});

export default app;
