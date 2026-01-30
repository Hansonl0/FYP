import { Octokit } from '@octokit/rest';

interface TestCase {
  name: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

interface ExecutionResult {
  workflowRunId: number;
  status: string;
}

class GitHubActionsExecutor {
  private octokit: Octokit;

  constructor() {
    // Use GitHub App or Personal Access Token
    this.octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    });
  }

  /**
   * Parse GitHub repo URL to extract owner and repo name
   */
  private parseRepoUrl(repoUrl: string): { owner: string; repo: string } | null {
    // Handle various GitHub URL formats
    const patterns = [
      /github\.com\/([^\/]+)\/([^\/\.]+)/,
      /github\.com\/([^\/]+)\/([^\/]+)\.git/,
    ];

    for (const pattern of patterns) {
      const match = repoUrl.match(pattern);
      if (match) {
        return {
          owner: match[1],
          repo: match[2],
        };
      }
    }

    return null;
  }

  /**
   * Trigger auto-grading workflow on student's repository
   */
  async executeCode(
    submissionId: string,
    repoUrl: string,
    testCases: TestCase[],
    language: string = 'javascript'
  ): Promise<ExecutionResult> {
    try {
      const repoInfo = this.parseRepoUrl(repoUrl);
      if (!repoInfo) {
        throw new Error(`Invalid GitHub repository URL: ${repoUrl}`);
      }

      console.log(`[GitHub Actions] Triggering workflow for ${repoInfo.owner}/${repoInfo.repo}`);

      // Check if workflow file exists
      try {
        await this.octokit.repos.getContent({
          owner: repoInfo.owner,
          repo: repoInfo.repo,
          path: '.github/workflows/auto-grade.yml',
        });
      } catch (error: any) {
        if (error.status === 404) {
          console.warn(`[GitHub Actions] Workflow file not found in ${repoInfo.owner}/${repoInfo.repo}`);
          throw new Error(
            'Auto-grading workflow not found in repository. Please ensure .github/workflows/auto-grade.yml exists.'
          );
        }
        throw error;
      }

      // Prepare webhook URL for results callback
      const webhookUrl = `${process.env.BACKEND_URL}/api/webhooks/grading-results`;

      // Trigger workflow_dispatch event
      await this.octokit.actions.createWorkflowDispatch({
        owner: repoInfo.owner,
        repo: repoInfo.repo,
        workflow_id: 'auto-grade.yml',
        ref: 'main', // or 'master' - you might want to detect the default branch
        inputs: {
          submission_id: submissionId,
          test_cases: JSON.stringify(testCases),
          language: language,
          webhook_url: webhookUrl,
          webhook_token: process.env.WEBHOOK_SECRET || '',
        },
      });

      console.log(`[GitHub Actions] Workflow dispatch triggered successfully`);

      // Get the most recent workflow run (it should be ours)
      // Note: There's a slight delay, so we might need to wait
      await this.sleep(2000); // Wait 2 seconds for GitHub to register the run

      const runs = await this.octokit.actions.listWorkflowRuns({
        owner: repoInfo.owner,
        repo: repoInfo.repo,
        workflow_id: 'auto-grade.yml',
        per_page: 1,
      });

      if (runs.data.workflow_runs.length === 0) {
        throw new Error('Failed to find workflow run after triggering');
      }

      const workflowRun = runs.data.workflow_runs[0];

      return {
        workflowRunId: workflowRun.id,
        status: workflowRun.status || 'queued',
      };
    } catch (error: any) {
      console.error('[GitHub Actions] Failed to trigger workflow:', error);
      throw new Error(`Failed to trigger auto-grading: ${error.message}`);
    }
  }

  /**
   * Check workflow run status
   */
  async getWorkflowRunStatus(
    repoUrl: string,
    runId: number
  ): Promise<{
    status: string;
    conclusion: string | null;
    htmlUrl: string;
  }> {
    const repoInfo = this.parseRepoUrl(repoUrl);
    if (!repoInfo) {
      throw new Error('Invalid repository URL');
    }

    const run = await this.octokit.actions.getWorkflowRun({
      owner: repoInfo.owner,
      repo: repoInfo.repo,
      run_id: runId,
    });

    return {
      status: run.data.status, // 'queued', 'in_progress', 'completed'
      conclusion: run.data.conclusion, // 'success', 'failure', 'cancelled', 'timed_out', etc.
      htmlUrl: run.data.html_url,
    };
  }

  /**
   * Get workflow run logs (for debugging)
   */
  async getWorkflowLogs(repoUrl: string, runId: number): Promise<ArrayBuffer> {
    const repoInfo = this.parseRepoUrl(repoUrl);
    if (!repoInfo) {
      throw new Error('Invalid repository URL');
    }

    const logs = await this.octokit.actions.downloadWorkflowRunLogs({
      owner: repoInfo.owner,
      repo: repoInfo.repo,
      run_id: runId,
    });

    return logs.data as ArrayBuffer;
  }

  /**
   * Helper: Sleep for ms milliseconds
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export default new GitHubActionsExecutor();
