require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const compression = require("compression");

const Dbconfigration = require("./Src/Config/db.cofing");
const notfoundMiddleware = require("./Src/Middleware/notFound.middleware");
const errorHandlerMiddleware = require("./Src/Middleware/errorHandler.middleware");
const userRoutes = require("./Src/Routes/User.routes");
const monitorRoutes = require("./Src/Routes/Monitor.routes");
const incidentRoutes = require("./Src/Routes/Incident.routes");
const statusPageRoutes = require("./Src/Routes/StatusPage.routes");
const publicStatusRoutes = require("./Src/Routes/PublicStatus.routes");
const { startPingWorker } = require("./Src/Workers/ping.Worker");

const app = express();

// Connect to Database (ensures DB connects on Vercel serverless functions)
Dbconfigration().catch((err) =>
  console.error("DB connection error:", err.message),
);

// Middlewares
app.use(helmet());
app.use(compression());

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  process.env.FRONTEND_URL, // Add this in Vercel Environment Variables after deploying client
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());
app.use(cookieParser());

// Routes
app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use("/api", userRoutes);
app.use("/api/monitors", monitorRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/status-pages", statusPageRoutes);
app.use("/api/public", publicStatusRoutes);

// Error handling
app.use(notfoundMiddleware);
app.use(errorHandlerMiddleware);

// Only run app.listen() and the background worker locally (NOT on Vercel)
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    startPingWorker();
  });
}

// Export the app for Vercel
module.exports = app;
