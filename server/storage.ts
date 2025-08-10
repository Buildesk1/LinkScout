import { type Link, type LinkMetadata } from "@shared/schema";

export interface IStorage {
  // Link metadata methods
  getLinkMetadata(url: string): Promise<LinkMetadata | undefined>;
  extractLinksFromUrl(url: string): Promise<string[]>;
}

export class MemStorage implements IStorage {
  constructor() {}

  async getLinkMetadata(url: string): Promise<LinkMetadata | undefined> {
    try {
      const response = await fetch(url);
      const html = await response.text();
      
      // Extract title
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const title = titleMatch ? titleMatch[1].trim() : undefined;
      
      // Simple niche detection based on domain and keywords
      const domain = new URL(url).hostname;
      let niche = "General";
      
      if (domain.includes('shop') || domain.includes('store') || html.includes('cart') || html.includes('buy')) {
        niche = "E-commerce";
      } else if (domain.includes('tech') || domain.includes('dev') || html.includes('developer') || html.includes('programming')) {
        niche = "Technology";
      } else if (domain.includes('blog') || domain.includes('medium') || html.includes('article')) {
        niche = "Content/Blog";
      } else if (domain.includes('social') || domain.includes('facebook') || domain.includes('twitter') || domain.includes('instagram')) {
        niche = "Social Media";
      } else if (html.includes('education') || html.includes('course') || html.includes('learn')) {
        niche = "Education";
      }
      
      return {
        url,
        title,
        niche,
      };
    } catch (error) {
      console.error('Error fetching metadata:', error);
      return {
        url,
        title: undefined,
        niche: "Unknown",
      };
    }
  }

  async extractLinksFromUrl(url: string): Promise<string[]> {
    try {
      const response = await fetch(url);
      const html = await response.text();
      
      // Extract all links using regex
      const linkRegex = /https?:\/\/[^\s<>"']+/gi;
      const matches = html.match(linkRegex) || [];
      
      // Filter and clean links
      const cleanLinks = matches
        .filter((link, index, self) => self.indexOf(link) === index) // Remove duplicates
        .filter(link => {
          try {
            new URL(link);
            return true;
          } catch {
            return false;
          }
        })
        .slice(0, 100); // Limit to 100 links
      
      return cleanLinks;
    } catch (error) {
      console.error('Error extracting links:', error);
      return [];
    }
  }
}

export const storage = new MemStorage();
