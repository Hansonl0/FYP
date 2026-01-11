import { Octokit } from 'octokit';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CodespaceService {
  private getOctokit(accessToken: string): Octokit {
    return new Octokit({ auth: accessToken });
  }

  async listUserCodespaces(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    const { data } = await octokit.rest.codespaces.listForAuthenticatedUser();
    
    return data.codespaces;
  }

  async createCodespace(userId: string, repoOwner: string, repoName: string, branch?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    
    const { data } = await octokit.rest.codespaces.createForAuthenticatedUser({
      repository_id: await this.getRepoId(octokit, repoOwner, repoName),
      ref: branch || 'main',
    });

    // Store codespace info in database
    await prisma.codespace.create({
      data: {
        userId,
        name: data.name,
        repoUrl: `https://github.com/${repoOwner}/${repoName}`,
        codespaceUrl: data.web_url,
        status: data.state,
      },
    });

    return data;
  }

  async deleteCodespace(userId: string, codespaceName: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    await octokit.rest.codespaces.deleteForAuthenticatedUser({
      codespace_name: codespaceName,
    });

    // Remove from database
    await prisma.codespace.deleteMany({
      where: { userId, name: codespaceName },
    });
  }

  async startCodespace(userId: string, codespaceName: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    const { data } = await octokit.rest.codespaces.startForAuthenticatedUser({
      codespace_name: codespaceName,
    });

    return data;
  }

  async stopCodespace(userId: string, codespaceName: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    const { data } = await octokit.rest.codespaces.stopForAuthenticatedUser({
      codespace_name: codespaceName,
    });

    return data;
  }

  private async getRepoId(octokit: Octokit, owner: string, repo: string): Promise<number> {
    const { data } = await octokit.rest.repos.get({ owner, repo });
    return data.id;
  }

  /**
   * Create codespace from assignment template repository
   */
  async createCodespaceForAssignment(
    userId: string,
    assignmentId: string,
    repoUrl: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    // Parse repo URL to get owner and name
    const urlParts = repoUrl.replace('https://github.com/', '').split('/');
    if (urlParts.length < 2) {
      throw new Error('Invalid repository URL');
    }

    const [repoOwner, repoName] = urlParts;
    const octokit = this.getOctokit(user.githubAccessToken);

    try {
      const { data } = await octokit.rest.codespaces.createForAuthenticatedUser({
        repository_id: await this.getRepoId(octokit, repoOwner, repoName),
        ref: 'main',
      });

      // Store codespace info in database
      await prisma.codespace.create({
        data: {
          userId,
          name: data.name,
          repoUrl,
          codespaceUrl: data.web_url,
          status: data.state,
        },
      });

      return {
        codespace: data,
        assignmentId,
      };
    } catch (error: any) {
      throw new Error(`Failed to create codespace: ${error.message}`);
    }
  }

  /**
   * Get codespace for a specific assignment
   */
  async getCodespaceForAssignment(userId: string, assignmentId: string) {
    // Find student's repository submission for this assignment
    const submission = await prisma.assignmentSubmission.findFirst({
      where: {
        assignmentId,
        studentId: userId,
      },
      select: {
        repoUrl: true,
      },
    });

    if (!submission?.repoUrl) {
      return null;
    }

    // Find codespace for this repo
    const codespace = await prisma.codespace.findFirst({
      where: {
        userId,
        repoUrl: submission.repoUrl,
      },
      orderBy: { createdAt: 'desc' },
    });

    return codespace;
  }

  /**
   * Create a codespace for a student to work on an assignment
   * Creates/forks repository from template or skeleton code
   */
  async createStudentCodespace(userId: string, assignmentId: string) {
    console.log('[Student] Starting student codespace creation', { userId, assignmentId });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found. Please reconnect your GitHub account.');
    }

    // Get assignment details
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        module: {
          include: {
            course: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    if (!assignment) {
      throw new Error('Assignment not found');
    }

    console.log('[Student] Assignment details', {
      id: assignment.id,
      title: assignment.title,
      hasSkeletonCode: !!assignment.skeletonCode,
      hasRepoTemplate: !!assignment.repoTemplate,
    });

    // Check if student already has a codespace for this assignment
    const existingCodespace = await prisma.codespace.findFirst({
      where: {
        userId,
        repoUrl: {
          contains: assignment.title.toLowerCase().replace(/\s+/g, '-'),
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (existingCodespace) {
      console.log('[Student] Existing codespace found', existingCodespace.codespaceUrl);
      return {
        codespace: {
          name: existingCodespace.name,
          web_url: existingCodespace.codespaceUrl,
          state: existingCodespace.status,
        },
        repoUrl: existingCodespace.repoUrl,
        assignmentId,
        isExisting: true,
      };
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    let repoUrl: string;
    let repoOwner: string;
    let repoName: string;

    try {
      const githubService = require('./github.service').default;
      
      // If assignment has skeleton code, create student repo with the code
      if (assignment.skeletonCode && assignment.fileName) {
        console.log('[Student] Creating student repo with skeleton code');
        const studentRepoName = `${assignment.title.toLowerCase().replace(/\s+/g, '-')}-${user.username}-${Date.now()}`;
        
        const repo = await githubService.createRepoWithSkeletonCode(
          userId,
          studentRepoName,
          assignment.fileName,
          assignment.skeletonCode,
          `Assignment: ${assignment.title}`
        );

        repoUrl = repo.html_url;
        repoOwner = repo.owner.login;
        repoName = repo.name;
        console.log('[Student] Student repo created', { repoUrl });
      }
      // If assignment has a GitHub repo template, fork it
      else if (assignment.repoTemplate) {
        console.log('[Student] Forking template repository', assignment.repoTemplate);
        
        const forkedRepo = await githubService.forkAssignmentTemplate(
          userId,
          assignment.repoTemplate,
          `${assignment.title.toLowerCase().replace(/\s+/g, '-')}-${user.username}`
        );

        repoUrl = forkedRepo.html_url;
        repoOwner = forkedRepo.owner.login;
        repoName = forkedRepo.name;
        console.log('[Student] Repository forked', { repoUrl });
      }
      // If assignment has neither skeleton code nor template, create an empty repository
      else {
        console.log('[Student] Creating empty student repository');
        const studentRepoName = `${assignment.title.toLowerCase().replace(/\s+/g, '-')}-${user.username}-${Date.now()}`;
        
        // Create README content with assignment details
        const readmeContent = `# ${assignment.title}\n\n${assignment.description || 'Complete this assignment.'}\n`;
        
        const repo = await githubService.createEmptyRepository(
          userId,
          studentRepoName,
          `Assignment: ${assignment.title}`,
          readmeContent
        );

        repoUrl = repo.html_url;
        repoOwner = repo.owner.login;
        repoName = repo.name;
        console.log('[Student] Empty student repo created', { repoUrl });
      }

      // Wait for repo to be fully available
      console.log('[Student] Waiting for repository to be ready...');
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Get repo ID with retry
      let repoId: number;
      let retries = 0;
      const maxRetries = 5;
      
      while (retries < maxRetries) {
        try {
          repoId = await this.getRepoId(octokit, repoOwner, repoName);
          console.log('[Student] Repository ID:', repoId);
          break;
        } catch (error: any) {
          retries++;
          if (retries === maxRetries) {
            throw new Error('Repository not ready. Please try again in a moment.');
          }
          console.log(`[Student] Retry ${retries}/${maxRetries}...`);
          await new Promise(resolve => setTimeout(resolve, 1000 * retries));
        }
      }

      // Create codespace
      console.log('[Student] Creating codespace...');
      const { data } = await octokit.rest.codespaces.createForAuthenticatedUser({
        repository_id: repoId!,
        ref: 'main',
      });

      console.log('[Student] Codespace created', { name: data.name, url: data.web_url });

      // Store codespace info
      await prisma.codespace.create({
        data: {
          userId,
          name: data.name,
          repoUrl,
          codespaceUrl: data.web_url,
          status: data.state,
        },
      });

      // Create initial submission record
      await prisma.assignmentSubmission.upsert({
        where: {
          assignmentId_studentId: {
            assignmentId,
            studentId: userId,
          },
        },
        update: {
          repoUrl,
        },
        create: {
          assignmentId,
          studentId: userId,
          repoUrl,
          status: 'PENDING',
        },
      });

      console.log('[Student] Student codespace successfully created');

      return {
        codespace: data,
        repoUrl,
        assignmentId,
        isExisting: false,
      };
    } catch (error: any) {
      console.error('[Student] Error creating student codespace:', error);
      
      if (error.message.includes('too many codespaces')) {
        throw new Error('You have too many codespaces running. Please stop some of your codespaces on GitHub and try again.');
      } else if (error.message.includes('rate limit')) {
        throw new Error('GitHub API rate limit exceeded. Please try again later.');
      }
      
      throw new Error(`Failed to create codespace: ${error.message}`);
    }
  }

  /**
   * Clean up old preview codespaces for a user
   */
  async cleanupOldPreviewCodespaces(userId: string, octokit: any) {
    try {
      console.log('[Preview] Checking for old preview codespaces to clean up...');
      
      // Get all user's codespaces
      const { data } = await octokit.rest.codespaces.listForAuthenticatedUser();
      
      // Find preview codespaces (repos starting with 'preview-')
      const previewCodespaces = data.codespaces.filter((cs: any) => 
        cs.repository?.name?.startsWith('preview-')
      );
      
      console.log(`[Preview] Found ${previewCodespaces.length} preview codespace(s)`);
      
      // Stop or delete old preview codespaces
      for (const codespace of previewCodespaces) {
        try {
          if (codespace.state === 'Available') {
            // Stop running codespaces
            console.log(`[Preview] Stopping codespace: ${codespace.name}`);
            await octokit.rest.codespaces.stopForAuthenticatedUser({
              codespace_name: codespace.name,
            });
          } else if (codespace.state === 'Shutdown') {
            // Delete stopped codespaces
            console.log(`[Preview] Deleting stopped codespace: ${codespace.name}`);
            await octokit.rest.codespaces.deleteForAuthenticatedUser({
              codespace_name: codespace.name,
            });
          }
        } catch (error: any) {
          console.warn(`[Preview] Failed to cleanup codespace ${codespace.name}:`, error.message);
          // Continue with other codespaces even if one fails
        }
      }
      
      console.log('[Preview] Cleanup complete');
    } catch (error: any) {
      console.warn('[Preview] Failed to cleanup old codespaces:', error.message);
      // Don't fail the preview creation if cleanup fails
    }
  }

  /**
   * Create a preview codespace for tutors to see what students will see
   * Handles both GitHub repo and skeleton code assignments
   */
  async createPreviewCodespace(userId: string, assignmentId: string) {
    console.log('[Preview] Starting preview codespace creation', { userId, assignmentId });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.githubAccessToken) {
      console.error('[Preview] GitHub access token not found for user', userId);
      throw new Error('GitHub access token not found. Please reconnect your GitHub account.');
    }

    const octokit = this.getOctokit(user.githubAccessToken);
    
    // Clean up old preview codespaces first
    await this.cleanupOldPreviewCodespaces(userId, octokit);

    // Get assignment details
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        module: {
          include: {
            course: {
              select: {
                instructorId: true,
                title: true,
              },
            },
          },
        },
      },
    });

    if (!assignment) {
      console.error('[Preview] Assignment not found', assignmentId);
      throw new Error('Assignment not found');
    }

    console.log('[Preview] Assignment details', {
      id: assignment.id,
      title: assignment.title,
      hasSkeletonCode: !!assignment.skeletonCode,
      hasRepoTemplate: !!assignment.repoTemplate,
      fileName: assignment.fileName,
    });

    // Verify user is the instructor or admin
    if (assignment.module.course.instructorId !== userId && user.role !== 'ADMIN') {
      console.error('[Preview] Permission denied', { userId, instructorId: assignment.module.course.instructorId });
      throw new Error('Only the course instructor can preview assignments');
    }

    let repoUrl: string;
    let repoOwner: string;
    let repoName: string;

    try {
      // If assignment has skeleton code, create a temporary repo
      if (assignment.skeletonCode && assignment.fileName) {
        console.log('[Preview] Creating temporary repo with skeleton code');
        const githubService = require('./github.service').default;
        const previewRepoName = `preview-${assignment.title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
        
        console.log('[Preview] Repository name:', previewRepoName);
        
        try {
          const repo = await githubService.createRepoWithSkeletonCode(
            userId,
            previewRepoName,
            assignment.fileName,
            assignment.skeletonCode,
            `Preview of assignment: ${assignment.title}`
          );

          repoUrl = repo.html_url;
          repoOwner = repo.owner.login;
          repoName = repo.name;
          console.log('[Preview] Temporary repo created', { repoUrl, repoOwner, repoName });
        } catch (repoError: any) {
          console.error('[Preview] Failed to create repository:', repoError);
          throw new Error(`Failed to create preview repository: ${repoError.message}`);
        }
      }
      // If assignment has a GitHub repo template, use that
      else if (assignment.repoTemplate) {
        console.log('[Preview] Using GitHub template repository', assignment.repoTemplate);
        const urlParts = assignment.repoTemplate.replace('https://github.com/', '').split('/');
        if (urlParts.length < 2) {
          throw new Error(`Invalid repository URL: ${assignment.repoTemplate}`);
        }
        repoOwner = urlParts[0];
        repoName = urlParts[1];
        repoUrl = assignment.repoTemplate;
        console.log('[Preview] Repository details', { repoOwner, repoName });
      }
      // If assignment has neither skeleton code nor template, create an empty repository
      else {
        console.log('[Preview] Creating empty preview repository');
        const githubService = require('./github.service').default;
        const previewRepoName = `preview-${assignment.title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
        
        // Create README content with assignment details
        const readmeContent = `# ${assignment.title}\n\n${assignment.description || 'Complete this assignment.'}\n`;
        
        try {
          const repo = await githubService.createEmptyRepository(
            userId,
            previewRepoName,
            `Preview of assignment: ${assignment.title}`,
            readmeContent
          );

          repoUrl = repo.html_url;
          repoOwner = repo.owner.login;
          repoName = repo.name;
          console.log('[Preview] Empty preview repo created', { repoUrl, repoOwner, repoName });
        } catch (repoError: any) {
          console.error('[Preview] Failed to create empty repository:', repoError);
          throw new Error(`Failed to create preview repository: ${repoError.message}`);
        }
      }

      // Create codespace
      console.log('[Preview] Getting repository ID', { repoOwner, repoName });
      
      // Wait a bit more for GitHub to fully index the repository
      if (assignment.skeletonCode && assignment.fileName) {
        console.log('[Preview] Waiting for repository to be fully available...');
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
      
      // Retry getting repo ID with exponential backoff
      let repoId: number;
      let retries = 0;
      const maxRetries = 5;
      
      while (retries < maxRetries) {
        try {
          repoId = await this.getRepoId(octokit, repoOwner, repoName);
          console.log('[Preview] Repository ID:', repoId);
          break;
        } catch (error: any) {
          retries++;
          if (retries === maxRetries) {
            console.error('[Preview] Failed to get repository ID after', maxRetries, 'retries');
            throw new Error(`Repository not found after creation. This may be a temporary GitHub issue. Please try again in a moment.`);
          }
          console.log(`[Preview] Retry ${retries}/${maxRetries} - waiting...`);
          await new Promise(resolve => setTimeout(resolve, 1000 * retries));
        }
      }

      console.log('[Preview] Creating codespace...');
      const { data } = await octokit.rest.codespaces.createForAuthenticatedUser({
        repository_id: repoId!,
        ref: 'main',
      });

      console.log('[Preview] Codespace created', { name: data.name, url: data.web_url });

      // Store codespace info
      await prisma.codespace.create({
        data: {
          userId,
          name: data.name,
          repoUrl,
          codespaceUrl: data.web_url,
          status: data.state,
        },
      });

      console.log('[Preview] Preview codespace successfully created');

      return {
        codespace: data,
        assignmentId,
        isPreview: true,
        repoUrl,
      };
    } catch (error: any) {
      console.error('[Preview] Error creating preview codespace:', error);
      
      // Provide more specific error messages
      if (error.message.includes('Not Found')) {
        throw new Error('Repository not found. Please verify the repository exists and you have access to it.');
      } else if (error.message.includes('rate limit')) {
        throw new Error('GitHub API rate limit exceeded. Please try again later.');
      } else if (error.message.includes('Bad credentials')) {
        throw new Error('GitHub authentication failed. Please reconnect your GitHub account.');
      } else if (error.message.includes('Repository access blocked')) {
        throw new Error('Access to the repository is blocked. Please check repository permissions.');
      }
      
      throw new Error(`Failed to create preview codespace: ${error.message}`);
    }
  }
}

export default new CodespaceService();
