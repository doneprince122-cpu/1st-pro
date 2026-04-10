import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Mock Stripe Checkout Session
  app.post("/api/create-checkout-session", async (req, res) => {
    const { courseId, userId, amount } = req.body;
    
    // In a real app, you'd use the stripe SDK here:
    // const session = await stripe.checkout.sessions.create({...});
    
    // For this production-ready demo, we'll simulate a successful session creation
    // and return a mock URL that the frontend can "redirect" to.
    const mockSessionId = `mock_session_${Date.now()}`;
    
    res.json({ 
      id: mockSessionId,
      url: `/checkout/success?session_id=${mockSessionId}&course_id=${courseId}&user_id=${userId}&amount=${amount}`
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
