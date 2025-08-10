import { z } from "zod";

export const linkSchema = z.object({
  id: z.string(),
  url: z.string().url(),
  domain: z.string(),
  title: z.string().optional(),
  niche: z.string().optional(),
  isClicked: z.boolean().default(false),
  note: z.string().optional(),
  dateAdded: z.string(),
  lastActivity: z.string().optional(),
});

export const linkStatsSchema = z.object({
  totalLinks: z.number(),
  clickedLinks: z.number(),
  unclickedLinks: z.number(),
  dateAdded: z.string(),
  lastActivity: z.string().optional(),
});

export const extractLinksRequestSchema = z.object({
  url: z.string().url(),
});

export const extractLinksResponseSchema = z.object({
  links: z.array(z.string()),
  count: z.number(),
});

export const linkMetadataSchema = z.object({
  url: z.string(),
  title: z.string().optional(),
  niche: z.string().optional(),
});

export type Link = z.infer<typeof linkSchema>;
export type LinkStats = z.infer<typeof linkStatsSchema>;
export type ExtractLinksRequest = z.infer<typeof extractLinksRequestSchema>;
export type ExtractLinksResponse = z.infer<typeof extractLinksResponseSchema>;
export type LinkMetadata = z.infer<typeof linkMetadataSchema>;
