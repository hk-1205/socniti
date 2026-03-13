const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const connectDb = require("./config/db");
const authRoutes = require("./routes/authRoutes");

dotenv.config();

const app = express();
const port = Number(process.env.AUTH_SERVICE_PORT || 4001);

app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
    credentials: true
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ service: "auth-service", status: "ok" });
});

app.use("/api/auth", authRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: error.message || "Unexpected server error" });
});

connectDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`Auth service running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("Auth service failed to start", error);
    process.exit(1);
  });
