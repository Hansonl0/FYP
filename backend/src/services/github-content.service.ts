import { Octokit } from '@octokit/rest';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface FileContentResult {
  content: string;
  fileName: string;
  sha: string;
  size: number;
}

class GitHubContentService {
  /**
   * Get file content from a GitHub repository
   * @param repoUrl - GitHub repository URL (e.g., https://github.com/user/repo)
   * @param filePath - Path to file in repo (e.g., "src/main.py" or "index.js")
   * @param userId - User ID to get their GitHub access token
   * @param branch - Branch name (default: "main")
   */
  async getFileContent(
    repoUrl: string,
    filePath: string,
    userId: string,
    branch: string = 'main'
  ): Promise<FileContentResult> {
    try {
      // Get user's GitHub access token
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { githubAccessToken: true },
      });

      if (!user?.githubAccessToken) {
        throw new Error('GitHub access token not found');
      }

      // Initialize Octokit with user's token
      const octokit = new Octokit({
        auth: user.githubAccessToken,
      });

      // Parse repository URL to get owner and repo
      const { owner, repo } = this.parseRepoUrl(repoUrl);

      // Fetch file content from GitHub
      const response = await octokit.repos.getContent({
        owner,
        repo,
        path: filePath,
        ref: branch,
      });

      // GitHub API returns base64 encoded content
      if ('content' in response.data && response.data.type === 'file') {
        const content = Buffer.from(response.data.content, 'base64').toString('utf-8');
        
        return {
          content,
          fileName: response.data.name,
          sha: response.data.sha,
          size: response.data.size,
        };
      } else {
        throw new Error('Path is not a file or content not found');
      }
    } catch (error: any) {
      console.error('[GitHub Content Service] Error fetching file:', error);
      
      if (error.status === 404) {
        throw new Error(`File not found: ${filePath}`);
      } else if (error.status === 403) {
        throw new Error('GitHub API rate limit exceeded or access denied');
      } else {
        throw new Error(`Failed to fetch file from GitHub: ${error.message}`);
      }
    }
  }

  /**
   * Parse GitHub repository URL to extract owner and repo name
   * Supports formats:
   * - https://github.com/owner/repo
   * - https://github.com/owner/repo.git
   * - git@github.com:owner/repo.git
   */
  private parseRepoUrl(repoUrl: string): { owner: string; repo: string } {
    try {
      // Remove .git suffix if present
      const cleanUrl = repoUrl.replace(/\.git$/, '');
      
      // Handle HTTPS URLs
      if (cleanUrl.includes('github.com/')) {
        const parts = cleanUrl.split('github.com/')[1].split('/');
        return {
          owner: parts[0],
          repo: parts[1],
        };
      }
      
      // Handle SSH URLs (git@github.com:owner/repo)
      if (cleanUrl.includes('git@github.com:')) {
        const parts = cleanUrl.split('git@github.com:')[1].split('/');
        return {
          owner: parts[0],
          repo: parts[1],
        };
      }
      
      throw new Error('Invalid GitHub URL format');
    } catch (error) {
      throw new Error(`Failed to parse GitHub URL: ${repoUrl}`);
    }
  }

  /**
   * Get latest commit SHA from a branch
   * Useful to verify the repo is accessible
   */
  async getLatestCommit(
    repoUrl: string,
    userId: string,
    branch: string = 'main'
  ): Promise<string> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { githubAccessToken: true },
      });

      if (!user?.githubAccessToken) {
        throw new Error('GitHub access token not found');
      }

      const octokit = new Octokit({
        auth: user.githubAccessToken,
      });

      const { owner, repo } = this.parseRepoUrl(repoUrl);

      const response = await octokit.repos.getBranch({
        owner,
        repo,
        branch,
      });

      return response.data.commit.sha;
    } catch (error: any) {
      console.error('[GitHub Content Service] Error getting commit:', error);
      throw new Error(`Failed to access repository: ${error.message}`);
    }
  }

  /**
   * List files in a directory
   * Useful to detect what files are available
   */
  async listFiles(
    repoUrl: string,
    userId: string,
    path: string = '',
    branch: string = 'main'
  ): Promise<string[]> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { githubAccessToken: true },
      });

      if (!user?.githubAccessToken) {
        throw new Error('GitHub access token not found');
      }

      const octokit = new Octokit({
        auth: user.githubAccessToken,
      });

      const { owner, repo } = this.parseRepoUrl(repoUrl);

      const response = await octokit.repos.getContent({
        owner,
        repo,
        path,
        ref: branch,
      });

      if (Array.isArray(response.data)) {
        return response.data
          .filter(item => item.type === 'file')
          .map(item => item.name);
      }

      return [];
    } catch (error: any) {
      console.error('[GitHub Content Service] Error listing files:', error);
      return [];
    }
  }
}

export default new GitHubContentService();
