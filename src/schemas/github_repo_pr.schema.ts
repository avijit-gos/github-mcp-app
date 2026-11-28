/** @format */

import { z } from "zod";

export const GithubRepoPRSchema = z.object({
  id: z.number(),
  number: z.number(),
  title: z.string(),
  body: z.string().nullable(),
  state: z.string(),
  html_url: z.string(),
  draft: z.boolean(),

  user: z.object({
    login: z.string(),
    avatar_url: z.string(),
  }),

  head: z.object({
    ref: z.string(),
  }),

  base: z.object({
    ref: z.string(),
  }),

  created_at: z.string(),
  closed_at: z.string().nullable(),
  updated_at: z.string(),
  merged_at: z.string().nullable(),

  comments: z.number().nullable().optional(),
  review_comments: z.number().nullable().optional(),
  commits: z.number().nullable().optional(),
  additions: z.number().nullable().optional(),
  deletions: z.number().nullable().optional(),
  changed_files: z.number().nullable().optional(),
});

export const GithubRepoPrsResponseSchema = z.object({
  pull_requests: z.array(GithubRepoPRSchema),
});
