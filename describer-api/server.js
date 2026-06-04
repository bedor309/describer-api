import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/generate", async (req, res) => {
  const { productName, category, keywords, tone } = req.body;

  if (!productName) {
    return res.status(400).json({ error: "Product name required" });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1000,
        system: "You are a professional ecommerce copywriter. Always respond with valid JSON only. No markdown, no explanation.",
        messages: [{
          role: "user",
          content: `Write a product description for a Shopify store.
Product: ${productName}
Category: ${category || "general"}
Keywords: ${keywords || "none"}
Tone: ${tone || "professional"}

Return only this JSON:
{
  "headline": "punchy opening line",
  "body": "3-4 benefit sentences",
  "bullets": ["feature 1", "feature 2", "feature 3", "feature 4"],
  "cta": "closing call to action",
  "seo_title": "SEO title max 60 chars",
  "meta_description": "meta description max 155 chars"
}`
        }]
      })
    });

    const data = await response.json();
    if (data.error) return res.status(500).json({ error: data.error.message });

    const text = data.content?.[0]?.text || "{}";
    try {
      const result = JSON.parse(text.replace(/```json|```/g, "").trim());
      res.json(result);
    } catch {
      res.json({ _raw: text });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/", (req, res) => res.json({ status: "ok", service: "Describer API" }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));
