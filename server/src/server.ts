import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables before any other module imports
dotenv.config();

import authRoutes from "./routes/auth";
import subjectRoutes from "./routes/subjects";
import chapterRoutes from "./routes/chapters";
import sprintRoutes from "./routes/sprints";
import dashboardRoutes from "./routes/dashboard";

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors({
  origin: "*", // Adjust for specific production domains
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Body parser
app.use(express.json());

// Base Route
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", timestamp: new Date() });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/chapters", chapterRoutes);
app.use("/api/sprints", sprintRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Server Error:", err);
  res.status(500).json({ error: err.message || "Internal Server Error" });
});

app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(` AntiGravity OS server listening on port ${PORT}`);
  console.log(`=========================================`);
});
