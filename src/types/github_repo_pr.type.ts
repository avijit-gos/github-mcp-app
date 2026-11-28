/** @format */

export type UserProfileType = {
  login: string;
  avatar_url: string;
};

export type GithubRepoPRType = {
  id: number;
  number: number;
  title: string;
  body: string | null;
  state: string;
  html_url: string;
  draft: boolean;

  user: UserProfileType;

  head: {
    ref: string;
  };

  base: {
    ref: string;
  };

  created_at: string;
  closed_at: string | null;
  updated_at: string;
  merged_at: string | null;

  comments?: number | null;
  review_comments?: number | null;
  commits?: number | null;
  additions?: number | null;
  deletions?: number | null;
  changed_files?: number | null;
};
