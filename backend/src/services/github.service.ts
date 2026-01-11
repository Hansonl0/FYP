import { Octokit } from 'octokit';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class GitHubService {
  private getOctokit(accessToken: string): Octokit {
    return new Octokit({ auth: accessToken });
  }

  async getUserRepos(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
      sort: 'updated',
      per_page: 100,
    });

    return data;
  }

  async createRepoFromTemplate(
    userId: string,
    templateOwner: string,
    templateRepo: string,
    newRepoName: string,
    description?: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    const { data } = await octokit.rest.repos.createUsingTemplate({
      template_owner: templateOwner,
      template_repo: templateRepo,
      name: newRepoName,
      description,
      private: false,
    });

    return data;
  }

  async forkRepo(userId: string, owner: string, repo: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    const { data } = await octokit.rest.repos.createFork({
      owner,
      repo,
    });

    return data;
  }

  async getRepoContent(userId: string, owner: string, repo: string, path: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path,
    });

    return data;
  }

  async getUserProfile(accessToken: string) {
    const octokit = this.getOctokit(accessToken);
    const { data } = await octokit.rest.users.getAuthenticated();
    return data;
  }

  /**
   * Fork assignment template repository for a student
   */
  async forkAssignmentTemplate(
    userId: string,
    templateRepoUrl: string,
    newRepoName?: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    // Parse template repo URL
    const urlParts = templateRepoUrl.replace('https://github.com/', '').split('/');
    if (urlParts.length < 2) {
      throw new Error('Invalid repository URL');
    }

    const [owner, repo] = urlParts;
    const octokit = this.getOctokit(user.githubAccessToken);

    try {
      // Fork the repository
      const { data: forkedRepo } = await octokit.rest.repos.createFork({
        owner,
        repo,
      });

      // If a new name is provided, rename the forked repo
      if (newRepoName && newRepoName !== forkedRepo.name) {
        const { data: renamedRepo } = await octokit.rest.repos.update({
          owner: forkedRepo.owner.login,
          repo: forkedRepo.name,
          name: newRepoName,
        });
        return renamedRepo;
      }

      return forkedRepo;
    } catch (error: any) {
      throw new Error(`Failed to fork repository: ${error.message}`);
    }
  }

  /**
   * Parse GitHub repository URL to extract owner and repo name
   */
  parseRepoUrl(url: string): { owner: string; repo: string } {
    const urlParts = url.replace('https://github.com/', '').replace('.git', '').split('/');
    if (urlParts.length < 2) {
      throw new Error('Invalid repository URL');
    }
    return {
      owner: urlParts[0],
      repo: urlParts[1],
    };
  }

  /**
   * Create an empty repository with optional README file
   * Used for assignments that don't have skeleton code or template
   */
  async createEmptyRepository(
    userId: string,
    repoName: string,
    description?: string,
    readmeContent?: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);

    try {
      console.log('[GitHub] Attempting to create empty repository:', repoName);
      
      // Verify authentication
      try {
        const { data: authUser } = await octokit.rest.users.getAuthenticated();
        console.log('[GitHub] Authenticated as:', authUser.login);
      } catch (authError: any) {
        console.error('[GitHub] Authentication check failed:', authError.message);
        throw new Error('GitHub authentication failed. Please reconnect your GitHub account in the platform settings.');
      }
      
      // Create a new repository
      const { data: repo } = await octokit.rest.repos.createForAuthenticatedUser({
        name: repoName,
        description: description || 'Assignment repository',
        private: false,
        auto_init: true, // Initialize with README
      });

      console.log('[GitHub] Repository created:', repo.html_url);
      console.log('[GitHub] Waiting for repository initialization...');
      // Wait for repo initialization
      await new Promise(resolve => setTimeout(resolve, 5000));

      // If custom README content is provided, update it
      if (readmeContent) {
        try {
          // Get the existing README to get its SHA
          const { data: existingReadme } = await octokit.rest.repos.getContent({
            owner: repo.owner.login,
            repo: repo.name,
            path: 'README.md',
          });

          // Update the README with custom content
          await octokit.rest.repos.createOrUpdateFileContents({
            owner: repo.owner.login,
            repo: repo.name,
            path: 'README.md',
            message: 'Update README with assignment details',
            content: Buffer.from(readmeContent).toString('base64'),
            sha: (existingReadme as any).sha,
          });

          console.log('[GitHub] README updated with assignment details');
        } catch (readmeError: any) {
          console.warn('[GitHub] Could not update README:', readmeError.message);
          // Don't fail the entire operation if README update fails
        }
      }

      return repo;
    } catch (error: any) {
      console.error('[GitHub] Error creating empty repository:', error);
      
      // Provide specific error messages
      if (error.status === 401 || error.status === 403) {
        throw new Error('GitHub authentication failed or insufficient permissions. Please log out and log back in to refresh your GitHub connection.');
      } else if (error.status === 422) {
        throw new Error(`Repository name "${repoName}" already exists or is invalid. Please try again.`);
      } else if (error.message.includes('Not Found')) {
        throw new Error('GitHub API access denied. Your GitHub token may need the "repo" scope. Please reconnect your GitHub account.');
      }
      
      throw new Error(`Failed to create repository: ${error.message}`);
    }
  }

  /**
   * Create a new repository with skeleton code content
   * Used for creating preview repos or student repos from inline code
   */
  async createRepoWithSkeletonCode(
    userId: string,
    repoName: string,
    fileName: string,
    code: string,
    description?: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);

    try {
      console.log('[GitHub] Attempting to create repository:', repoName);
      
      // First, verify the token has correct permissions
      try {
        const { data: authUser } = await octokit.rest.users.getAuthenticated();
        console.log('[GitHub] Authenticated as:', authUser.login);
      } catch (authError: any) {
        console.error('[GitHub] Authentication check failed:', authError.message);
        throw new Error('GitHub authentication failed. Please reconnect your GitHub account in the platform settings.');
      }
      
      // Create a new repository
      const { data: repo } = await octokit.rest.repos.createForAuthenticatedUser({
        name: repoName,
        description: description || 'Assignment skeleton code',
        private: false,
        auto_init: true, // Initialize with README
      });

      console.log('[GitHub] Repository created:', repo.html_url);
      console.log('[GitHub] Waiting for repository initialization...');
      // Wait longer for repo initialization
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Get the default branch SHA
      const { data: refData } = await octokit.rest.git.getRef({
        owner: repo.owner.login,
        repo: repo.name,
        ref: 'heads/main',
      });

      const latestCommitSha = refData.object.sha;

      // Get the tree for the latest commit
      const { data: commitData } = await octokit.rest.git.getCommit({
        owner: repo.owner.login,
        repo: repo.name,
        commit_sha: latestCommitSha,
      });

      // Create a blob for the skeleton code file
      const { data: blobData } = await octokit.rest.git.createBlob({
        owner: repo.owner.login,
        repo: repo.name,
        content: Buffer.from(code).toString('base64'),
        encoding: 'base64',
      });

      // Create a new tree with the skeleton code file
      const { data: treeData } = await octokit.rest.git.createTree({
        owner: repo.owner.login,
        repo: repo.name,
        base_tree: commitData.tree.sha,
        tree: [
          {
            path: fileName,
            mode: '100644',
            type: 'blob',
            sha: blobData.sha,
          },
        ],
      });

      // Create a new commit
      const { data: newCommit } = await octokit.rest.git.createCommit({
        owner: repo.owner.login,
        repo: repo.name,
        message: `Add skeleton code: ${fileName}`,
        tree: treeData.sha,
        parents: [latestCommitSha],
      });

      // Update the reference to point to the new commit
      await octokit.rest.git.updateRef({
        owner: repo.owner.login,
        repo: repo.name,
        ref: 'heads/main',
        sha: newCommit.sha,
      });

      return repo;
    } catch (error: any) {
      console.error('[GitHub] Error creating repository:', error);
      
      // Provide specific error messages
      if (error.status === 401 || error.status === 403) {
        throw new Error('GitHub authentication failed or insufficient permissions. Please log out and log back in to refresh your GitHub connection.');
      } else if (error.status === 422) {
        throw new Error(`Repository name "${repoName}" already exists or is invalid. Please try again.`);
      } else if (error.message.includes('Not Found')) {
        throw new Error('GitHub API access denied. Your GitHub token may need the "repo" scope. Please reconnect your GitHub account.');
      }
      
      throw new Error(`Failed to create repository with skeleton code: ${error.message}`);
    }
  }
}

export default new GitHubService();
