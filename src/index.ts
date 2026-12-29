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
  // PR comments use the "issues" API because every PR is also an issue
  await octokit.rest.issues.createComment({
    ...context.repo,
    issue_number: pr.number,
    body: "hello",
  });
  core.info(`Commented on PR #${pr.number}`);
}

run().catch((error) => core.setFailed(String(error)));