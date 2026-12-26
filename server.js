require("dotenv").config();

const express = require("express");
const path = require("path");
const OpenAI = require("openai");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const ai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.get("/api/status", (req, res) => {
  res.json({
    name: "KONPULSE AI",
    status: "ONLINE",
    ai: ai ? "CONNECTED" : "NOT_CONFIGURED"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: "Xabar bo‘sh bo‘lmasligi kerak."
      });
    }

    if (!ai) {
      return res.status(503).json({
        error: "AI API kaliti hali sozlanmagan."
      });
    }

    const response = await ai.responses.create({
      model: "gpt-4.1-mini",
      instructions:
        "Sen KONPULSE AI yordamchisisan. Konchilik, elektrotexnika, sanoat va ta'lim mavzularida o'zbek tilida aniq va tushunarli javob ber.",
      input: message
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error("AI xatosi:", error.message);

    res.status(500).json({
      error: "AI bilan bog‘lanishda xatolik yuz berdi."
    });
  }
});

app.listen(PORT, () => {
  console.log("KONPULSE AI server ishga tushdi!");
  console.log("Manzil: http://localhost:" + PORT);
});