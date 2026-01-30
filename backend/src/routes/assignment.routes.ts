import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { verifyModuleOwnership } from '../middleware/courseOwnership';
import assignmentService from '../services/assignment.service';
import codespaceService from '../services/codespace.service';
import githubService from '../services/github.service';
import githubContentService from '../services/github-content.service';
import { UserRole } from '@prisma/client';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/modules/:moduleId/assignments - Get assignments for a module
 */
router.get('/modules/:moduleId/assignments', async (req, res, next) => {
  try {
    const { moduleId } = req.params;
    const assignments = await assignmentService.getModuleAssignments(moduleId);
    res.json({ assignments });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/modules/:moduleId/assignments - Create assignment
 * Accessible by instructors (own courses) and admins
 */
router.post(
  '/modules/:moduleId/assignments',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  verifyModuleOwnership,
  async (req, res, next) => {
    try {
      const { moduleId } = req.params;
      const { title, description, dueDate, repoTemplate, skeletonCode, fileName, language } = req.body;

      if (!title || !description) {
        return res.status(400).json({
          error: 'Title and description are required',
        });
      }

      const assignment = await assignmentService.createAssignment({
        title,
        description,
        moduleId,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        repoTemplate,
        skeletonCode,
        fileName,
        language,
      });

      res.status(201).json({ assignment });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/assignments/:id - Get assignment details
 */
router.get('/assignments/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const assignment = await assignmentService.getAssignment(id);

    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    res.json({ assignment });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/assignments/:id - Update assignment
 * Accessible by instructors (own courses) and admins
 */
router.put(
  '/assignments/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { title, description, dueDate, repoTemplate, skeletonCode, fileName, language } = req.body;

      const assignment = await assignmentService.updateAssignment(id, {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        repoTemplate,
        skeletonCode,
        fileName,
        language,
      });

      res.json({ assignment });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/assignments/:id - Delete assignment
 * Accessible by instructors (own courses) and admins
 */
router.delete(
  '/assignments/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      await assignmentService.deleteAssignment(id);
      res.json({ success: true, message: 'Assignment deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/assignments/:id/submit - Submit assignment (GitHub repo)
 * Accessible by students
 */
router.post('/assignments/:id/submit', async (req, res, next) => {
  try {
    const { id: assignmentId } = req.params;
    const { repoUrl } = req.body;
    const user = req.user as any;

    if (!repoUrl) {
      return res.status(400).json({ error: 'Repository URL is required' });
    }

    const submission = await assignmentService.submitAssignment(
      assignmentId,
      user.id,
      repoUrl
    );

    res.json({
      success: true,
      submission,
      message: 'Assignment submitted successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/assignments/:id/submit-file - Submit assignment with file content
 * Accessible by students
 * Auto-triggers grading if enabled
 */
router.post('/assignments/:id/submit-file', async (req, res, next) => {
  try {
    const { id: assignmentId } = req.params;
    const { fileContent, fileName, fileLanguage } = req.body;
    const user = req.user as any;

    if (!fileContent) {
      return res.status(400).json({ error: 'File content is required' });
    }

    const submission = await assignmentService.submitAssignmentFile(
      assignmentId,
      user.id,
      fileContent,
      fileName,
      fileLanguage
    );

    res.json({
      success: true,
      submission,
      message: 'Assignment submitted successfully. Auto-grading will begin shortly.',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/assignments/:id/submit-from-codespace - Submit assignment from Codespace
 * Accessible by students
 * Fetches code from student's GitHub repository and submits
 */
router.post('/assignments/:id/submit-from-codespace', async (req, res, next) => {
  try {
    const { id: assignmentId } = req.params;
    const { filePath, branch } = req.body;
    const user = req.user as any;

    if (!filePath) {
      return res.status(400).json({ 
        error: 'File path is required (e.g., "main.py" or "src/index.js")' 
      });
    }

    // Get the student's codespace for this assignment
    const codespace = await codespaceService.getCodespaceForAssignment(
      user.id,
      assignmentId
    );

    if (!codespace || !codespace.repoUrl) {
      return res.status(400).json({ 
        error: 'No Codespace found for this assignment. Please launch a Codespace first.' 
      });
    }

    // Fetch file content from GitHub
    const fileData = await githubContentService.getFileContent(
      codespace.repoUrl,
      filePath,
      user.id,
      branch || 'main'
    );

    // Detect language from file extension
    const ext = fileData.fileName.split('.').pop()?.toLowerCase();
    const langMap: { [key: string]: string } = {
      js: 'javascript',
      ts: 'typescript',
      py: 'python',
      java: 'java',
      cpp: 'cpp',
      c: 'cpp',
      html: 'html',
      css: 'css',
      sql: 'sql',
    };

    const fileLanguage = (ext && langMap[ext]) || 'plaintext';

    // Submit the file
    const submission = await assignmentService.submitAssignmentFile(
      assignmentId,
      user.id,
      fileData.content,
      fileData.fileName,
      fileLanguage,
      'CODESPACE_DIRECT' // Mark as codespace submission
    );

    res.json({
      success: true,
      submission,
      fileInfo: {
        fileName: fileData.fileName,
        size: fileData.size,
        sha: fileData.sha,
      },
      message: 'Code submitted successfully from Codespace! Auto-grading will begin shortly.',
    });
  } catch (error: any) {
    next(error);
  }
});

/**
 * GET /api/assignments/:id/submissions - Get all submissions for an assignment
 * Accessible by instructors (own courses) and admins
 */
router.get(
  '/assignments/:id/submissions',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;
      const submissions = await assignmentService.getAssignmentSubmissions(assignmentId);
      res.json({ submissions });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/submissions/:id - Get a single submission's details
 * Accessible by instructors (own courses) and admins
 */
router.get(
  '/assignments/submissions/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: submissionId } = req.params;
      const submission = await assignmentService.getSubmission(submissionId);
      
      if (!submission) {
        return res.status(404).json({ error: 'Submission not found' });
      }

      res.json({ submission });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/submissions/:id/grade - Grade a submission
 * Accessible by instructors (own courses) and admins
 */
router.put(
  '/assignments/submissions/:id/grade',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: submissionId } = req.params;
      const { grade, feedback } = req.body;

      if (grade === undefined || grade === null) {
        return res.status(400).json({ error: 'Grade is required' });
      }

      const submission = await assignmentService.gradeSubmission(
        submissionId,
        parseFloat(grade),
        feedback
      );

      res.json({
        success: true,
        submission,
        message: 'Submission graded successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/assignments/student/me - Get all submissions for current student
 */
router.get('/assignments/student/me', async (req, res, next) => {
  try {
    const user = req.user as any;
    const submissions = await assignmentService.getStudentSubmissions(user.id);
    res.json({ submissions });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/assignments/:id/fork - Fork assignment template repository
 * Accessible by students
 */
router.post('/assignments/:id/fork', async (req, res, next) => {
  try {
    const { id: assignmentId } = req.params;
    const { newRepoName } = req.body;
    const user = req.user as any;

    // Get assignment details
    const assignment = await assignmentService.getAssignment(assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    if (!assignment.repoTemplate) {
      return res.status(400).json({
        error: 'This assignment does not have a template repository',
      });
    }

    // Fork the template repository
    const forkedRepo = await githubService.forkAssignmentTemplate(
      user.id,
      assignment.repoTemplate,
      newRepoName
    );

    res.json({
      success: true,
      repository: {
        name: forkedRepo.name,
        url: forkedRepo.html_url,
        cloneUrl: forkedRepo.clone_url,
      },
      message: 'Repository forked successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/assignments/:id/codespace - Create codespace for assignment
 * Accessible by students
 */
router.post('/assignments/:id/codespace', async (req, res, next) => {
  try {
    const { id: assignmentId } = req.params;
    const { repoUrl } = req.body;
    const user = req.user as any;

    if (!repoUrl) {
      return res.status(400).json({
        error: 'Repository URL is required',
      });
    }

    // Create codespace
    const result = await codespaceService.createCodespaceForAssignment(
      user.id,
      assignmentId,
      repoUrl
    );

    res.json({
      success: true,
      codespace: {
        name: result.codespace.name,
        url: result.codespace.web_url,
        status: result.codespace.state,
      },
      message: 'Codespace created successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/assignments/:id/codespace - Get codespace for assignment
 * Accessible by students
 */
router.get('/assignments/:id/codespace', async (req, res, next) => {
  try {
    const { id: assignmentId } = req.params;
    const user = req.user as any;

    const codespace = await codespaceService.getCodespaceForAssignment(
      user.id,
      assignmentId
    );

    if (!codespace) {
      return res.json({ codespace: null });
    }

    res.json({ codespace });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/assignments/:id/preview-codespace - Create preview codespace for instructors
 * Accessible by instructors (own courses) and admins
 * Allows tutors to launch a codespace to see what students will see
 */
router.post(
  '/assignments/:id/preview-codespace',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;
      const user = req.user as any;

      // Create preview codespace
      const result = await codespaceService.createPreviewCodespace(
        user.id,
        assignmentId
      );

      res.json({
        success: true,
        codespace: {
          name: result.codespace.name,
          url: result.codespace.web_url,
          status: result.codespace.state,
        },
        repoUrl: result.repoUrl,
        isPreview: true,
        message: 'Preview codespace created successfully. This shows what students will see.',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/assignments/:id/student-codespace - Create/launch codespace for student
 * Accessible by students
 * Creates a personal codespace for the student to work on the assignment
 */
router.post('/assignments/:id/student-codespace', async (req, res, next) => {
  try {
    const { id: assignmentId } = req.params;
    const user = req.user as any;

    // Create student codespace
    const result = await codespaceService.createStudentCodespace(
      user.id,
      assignmentId
    );

    res.json({
      success: true,
      codespace: {
        name: result.codespace.name,
        url: result.codespace.web_url || result.codespace.codespaceUrl,
        status: result.codespace.state,
      },
      repoUrl: result.repoUrl,
      isExisting: result.isExisting,
      message: result.isExisting 
        ? 'Reopening your existing codespace for this assignment.'
        : 'Codespace created successfully! You can now start working on your assignment.',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/submissions/instructor/me - Get submissions for modules owned by instructor
 * Accessible by instructors (their own modules) and admins (optionally filtered)
 */
router.get(
  '/submissions/instructor/me',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const currentUser = req.user as any;
      const { assignmentId, instructorId } = req.query as {
        assignmentId?: string;
        instructorId?: string;
      };

      // For admins, allow optional instructorId query param to filter by owner.
      // For instructors, always use their own user id.
      const effectiveInstructorId =
        currentUser.role === UserRole.ADMIN
          ? instructorId || undefined
          : currentUser.id;

      const submissions = await assignmentService.getInstructorSubmissions(
        effectiveInstructorId,
        assignmentId
      );

      res.json({ submissions });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
