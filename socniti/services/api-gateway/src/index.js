const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const morgan = require("morgan");
const { createProxyMiddleware } = require("http-proxy-middleware");
const notFound = require("./middleware/notFound");

dotenv.config();

const app = express();
const port = Number(process.env.GATEWAY_PORT || 8080);

const authServiceUrl = process.env.AUTH_SERVICE_URL || "http://localhost:4001";
const eventServiceUrl = process.env.EVENT_SERVICE_URL || "http://localhost:4002";

app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
    credentials: true
  })
);
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({
    service: "api-gateway",
    status: "ok",
    targets: {
      authServiceUrl,
      eventServiceUrl
    }
  });
});

app.use(
  "/api/auth",
  createProxyMiddleware({
    target: authServiceUrl,
    changeOrigin: true
  })
);

app.use(
  "/api/events",
  createProxyMiddleware({
    target: eventServiceUrl,
    changeOrigin: true
  })
);

app.use(notFound);

app.listen(port, () => {
  console.log(`API gateway running on port ${port}`);
});
