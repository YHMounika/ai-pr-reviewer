import * as core from "@actions/core";
import { context, getOctokit } from "@actions/github";

async function run(): Promise<void> {
  const pr = context.payload.pull_request;
  if (!pr) {
    core.setFailed("This action only works on pull requests.");
    return;
  }

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    core.setFailed("GITHUB_TOKEN is missing.");
    return;
  }

  const octokit = getOctokit(token);

  // Ask GitHub for the PR as a plain-text diff instead of JSON
  const response = await octokit.rest.pulls.get({
    ...context.repo,
    pull_number: pr.number,
    mediaType: { format: "diff" },
  });
  const diff = response.data as unknown as string;

  const fileCount = (diff.match(/^diff --git /gm) ?? []).length;
  const lineCount = diff.split("\n").length;

  // Show the diff in the Actions log
  core.info(diff);

  await octokit.rest.issues.createComment({
    ...context.repo,
    issue_number: pr.number,
    body: `Fetched the diff: ${fileCount} file(s), ${lineCount} line(s).`,
  });
}

run().catch((error) => core.setFailed(String(error)));