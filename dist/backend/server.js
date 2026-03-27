import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import routes from "./routes.js";
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", routes);
const PORT = 4000;
app.listen(PORT, () => {
    console.log(`✅ SafeRoute backend running on ${PORT}`);
    console.log("Gemini Key Loaded:", process.env.GEMINI_API_KEY);
});
