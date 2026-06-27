import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY;
const client = apiKey ? new OpenAI({ apiKey }) : null;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const fallbackAnswers = [
  {
    keywords: ["what is", "about", "greengram", "company"],
    answer:
      "GreenGram Recycling is a Mandya-based waste management and recycling startup focused on collecting, sorting, and converting plastic waste into useful recycled products like flakes, tiles, paver blocks, and boards."
  },
  {
    keywords: ["epr", "brand", "plastic waste management"],
    answer:
      "EPR means Extended Producer Responsibility. GreenGram Recycling aims to support brands by collecting, processing, and documenting plastic waste recovery as part of responsible waste management."
  },
  {
    keywords: ["product", "products", "tile", "paver", "flakes", "board"],
    answer:
      "Our planned recycled products include plastic flakes, plastic tiles, paver blocks, plastic boards, and other recycled material products after proper sorting, washing, shredding, and testing."
  },
  {
    keywords: ["contact", "phone", "email", "location", "mandya"],
    answer:
      "You can contact GreenGram Recycling at greengramrecycling@gmail.com or +91 9187355866. We are based in Mandya, Karnataka."
  },
  {
    keywords: ["collaborate", "partner", "partnership", "work together"],
    answer:
      "Thank you for your interest. GreenGram Recycling is open to future collaboration with waste management experts, brands, institutions, recyclers, and sustainability partners."
  }
];

function simpleFallback(message) {
  const text = message.toLowerCase();
  const match = fallbackAnswers.find((item) =>
    item.keywords.some((keyword) => text.includes(keyword))
  );
  return (
    match?.answer ||
    "Thanks for reaching out to GreenGram Recycling. We work on waste collection, segregation, recycling, EPR support, and recycled product development. Please share your requirement, and our team will respond."
  );
}

app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = String(req.body?.message || "").trim();
    if (!userMessage) {
      return res.status(400).json({ reply: "Please type your question." });
    }

    if (!client) {
      return res.json({ reply: simpleFallback(userMessage), mode: "fallback" });
    }

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You are the website chatbot for GreenGram Recycling. Reply simply, professionally, and in short paragraphs. GreenGram Recycling is a Mandya, Karnataka waste management and recycling startup. It focuses on plastic waste collection, sorting, washing, shredding, and manufacturing recycled products such as flakes, tiles, paver blocks, and boards. It also explores wet waste composting, EPR support for brands, CSR projects, and rural circular economy work. Contact: greengramrecycling@gmail.com, +91 9187355866. Founder: Nagaraj R G. Co-founder: Syed Asip. Never invent legal registration or certifications."
        },
        { role: "user", content: userMessage }
      ]
    });

    res.json({ reply: response.output_text || simpleFallback(userMessage), mode: "openai" });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      reply:
        "Sorry, the chatbot is facing a temporary issue. Please contact us at greengramrecycling@gmail.com."
    });
  }
});

app.listen(port, () => {
  console.log(`GreenGram Recycling website running at http://localhost:${port}`);
});
