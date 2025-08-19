import { VercelRequest, VercelResponse } from '@vercel/node';
import { extractLinksRequestSchema } from '../../shared/schema';
import { storage } from '../storage';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  try {
    const validatedData = extractLinksRequestSchema.parse(req.body);
    const links = await storage.extractLinksFromUrl(validatedData.url);
    res.json({ links, count: links.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to extract links' });
  }
}
