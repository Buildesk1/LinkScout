import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { extractLinksRequestSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get link metadata
  app.get("/api/metadata", async (req, res) => {
    try {
      const { url } = req.query;
      
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: "URL parameter is required" });
      }

      const metadata = await storage.getLinkMetadata(url);
      res.json(metadata);
    } catch (error) {
      console.error('Error getting metadata:', error);
      res.status(500).json({ error: "Failed to fetch metadata" });
    }
  });

  // Extract links from URL
  app.post("/api/extract-links", async (req, res) => {
    try {
      const validatedData = extractLinksRequestSchema.parse(req.body);
      const links = await storage.extractLinksFromUrl(validatedData.url);
      
      res.json({
        links,
        count: links.length,
      });
    } catch (error) {
      console.error('Error extracting links:', error);
      res.status(500).json({ error: "Failed to extract links" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
