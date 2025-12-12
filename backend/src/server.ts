import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./db"; // MySQL connection file
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// --- Initialize Gemini client ---
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

interface ChatRequestBody{
  message:string;
}
interface ChatResponse{
  reply:string;
}

// ------------------- Chat endpoint -------------------
app.post(
  "/api/chat",
  async (req: Request<{}, {}, ChatRequestBody>, res: Response<ChatResponse>) => {
    const { message } = req.body;

    // Save user message in DB
    db.query(
      "INSERT INTO messages (sender, text) VALUES (?, ?)",
      ["user", message],
      (err) => {
        if (err) console.error("DB Error (user):", err);
      }
    );

    try {
      // ✅ Use latest supported Gemini model
      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash", // or "gemini-2.5-pro"
      });

      const result = await model.generateContent(message);

      const aiReply =
        result.response.text() || "Sorry, I cannot respond right now.";

      // Save AI reply in DB
      db.query(
        "INSERT INTO messages (sender, text) VALUES (?, ?)",
        ["ai", aiReply],
        (err) => {
          if (err) console.error("DB Error (AI):", err);
        }
      );

      res.json({ reply: aiReply });
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({
        reply: "Something went wrong with the AI service.",
        error: error.message || error,
      });
    }
  }
);

// ------------------- Start server -------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
