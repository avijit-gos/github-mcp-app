/** @format */
import { z } from "zod";
import { GithubRepoPRType } from "../types/github_repo_pr.type.js";
import {
  GithubRepoPrsResponseSchema,
  GithubRepoPRSchema,
} from "../schemas/github_repo_pr.schema.js";

export const fetchRepoPrLists = async (
  owner: string,
  repo: string
): Promise<GithubRepoPRType[]> => {
  try {
    if (!owner) throw new Error("Invalid repository owner name");
    if (!repo) throw new Error("Invalid github repository name");

    const trimmedOwner = owner.trim();
    const trimmedRepo = repo.trim();
    if (!trimmedOwner) throw new Error(`Repository owner name cannot be empty`);
    if (!trimmedRepo) throw new Error(`Rpository name cannot be empty`);

    const response = await fetch(
      `https://api.github.com/repos/${encodeURI(owner)}/${encodeURI(
        repo
      )}/pulls`,
      {
        headers: {
          Accept: "application/vnd.github.v3+json",
          "User-Agent": "fetch-github-repo-info",
        },
      }
    );
    if (response.status === 404)
      throw new Error(`Owner: ${owner}, Repo: ${repo} not found`);
    if (response.status === 403)
      throw new Error("API limit exceeded. Please try again.");
    if (!response.ok) throw new Error("Opps! something went");

    const json = await response.json(); // <-- this was missing
    return z.array(GithubRepoPRSchema).parse(json);

    // return data.map((pr) => ({
    //   id: pr.id,
    //   number: pr.number,
    //   title: pr.title,
    //   body: pr.body,
    //   state: pr.state,
    //   html_url: pr.html_url,
    //   draft: pr.draft,
    //   user: pr.user,
    //   head: {
    //     ref: pr.head.ref,
    //   },
    //   base: {
    //     ref: pr.base.ref,
    //   },
    //   created_at: pr.created_at,
    //   closed_at: pr.closed_at,
    //   updated_at: pr.updated_at,
    //   merged_at: pr.merged_at,
    //   comments: pr.comments,
    //   review_comments: pr.review_comments,
    //   commits: pr.commits,
    //   additions: pr.additions,
    //   deletions: pr.deletions,
    //   changed_files: pr.changed_files,
    // }));
  } catch (error: any) {
    throw new Error(`Message: ${error.message} and Stack: ${error.stack}`);
  }
};
