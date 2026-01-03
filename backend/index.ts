import e from "express";
import cors from "cors";
import { z } from "zod";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";

const app = e();

app.use(cors());
app.use(e.json());

/* -------------------- Zod Schema -------------------- */
const chatSchema = z.object({
  message: z.string().min(1, "Message is required"),
  systemPrompt: z.string().optional(),
});

/* -------------------- Chat Route -------------------- */
app.post("/chat", async (req, res) => {
  try {
    const { message, systemPrompt } = chatSchema.parse(req.body);

    const result = await generateText({
      model: google("gemini-2.5-flash"),
      system: systemPrompt ?? "You are a helpful assistant.",
      prompt: message,
    });

    return res.status(200).json({
      success: true,
      text: result.text,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        errors: error.issues,
      });
    }

    console.error("Chat error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});

/* -------------------- Server -------------------- */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
