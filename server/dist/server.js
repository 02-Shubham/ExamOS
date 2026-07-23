"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables before any other module imports
dotenv_1.default.config();
const auth_1 = __importDefault(require("./routes/auth"));
const subjects_1 = __importDefault(require("./routes/subjects"));
const chapters_1 = __importDefault(require("./routes/chapters"));
const sprints_1 = __importDefault(require("./routes/sprints"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Enable CORS
app.use((0, cors_1.default)({
    origin: "*", // Adjust for specific production domains
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
// Body parser
app.use(express_1.default.json());
// Base Route
app.get("/health", (req, res) => {
    res.status(200).json({ status: "healthy", timestamp: new Date() });
});
// API Routes
app.use("/api/auth", auth_1.default);
app.use("/api/subjects", subjects_1.default);
app.use("/api/chapters", chapters_1.default);
app.use("/api/sprints", sprints_1.default);
app.use("/api/dashboard", dashboard_1.default);
// Global Error Handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
});
app.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(` AntiGravity OS server listening on port ${PORT}`);
    console.log(`=========================================`);
});
