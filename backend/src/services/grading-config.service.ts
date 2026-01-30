import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import os from 'os';

const prisma = new PrismaClient();

export interface GradingConfig {
  assignmentId: string;
  autoGradingEnabled: boolean;
  language?: string;
  referenceCode?: string;
  referenceRepo?: string;
  testCases?: TestCase[];
  gradingRubrics?: GradingRubricConfig[];
  timeoutMs?: number;
  generateBoundaryTests?: boolean;
  generateCounterexamples?: boolean;
}

export interface TestCase {
  name: string;
  input: any;
  expectedOutput?: any;
  description?: string;
  timeout?: number;
  weight?: number;
  isHidden?: boolean;
}

export interface GradingRubricConfig {
  name: string;
  type: 'TEST_SUITE' | 'OUTPUT_MATCH' | 'CODE_ANALYSIS' | 'MANUAL';
  description?: string;
  weight: number;
  maxScore: number;
  testCases: TestCase[];
}

export class GradingConfigService {
  /**
   * Get auto-grading configuration for an assignment
   */
  async getGradingConfig(assignmentId: string): Promise<GradingConfig | null> {
    try {
      const assignment = await prisma.assignment.findUnique({
        where: { id: assignmentId },
        include: {
          gradingRubrics: {
            include: {
              testCases: true
            }
          }
        }
      });

      if (!assignment) {
        return null;
      }

      return {
        assignmentId,
        autoGradingEnabled: assignment.autoGradingEnabled,
        language: assignment.language || undefined,
        referenceCode: assignment.skeletonCode || undefined,
        referenceRepo: assignment.repoTemplate || undefined,
        testCases: this.extractTestCases(assignment.gradingRubrics),
        gradingRubrics: assignment.gradingRubrics.map((rubric) => ({
          name: rubric.name,
          type: rubric.type as any,
          description: rubric.description || undefined,
          weight: rubric.weight,
          maxScore: rubric.maxScore,
          testCases: rubric.testCases.map((tc) => ({
            name: tc.name,
            input: tc.input,
            expectedOutput: tc.expectedOutput || undefined,
            description: tc.description || undefined,
            timeout: tc.timeout,
            weight: tc.weight,
            isHidden: tc.isHidden
          }))
        }))
      };
    } catch (error) {
      console.error(`Error fetching grading config for assignment ${assignmentId}:`, error);
      throw error;
    }
  }

  /**
   * Update auto-grading configuration for an assignment
   */
  async updateGradingConfig(config: GradingConfig): Promise<GradingConfig> {
    try {
      // Update assignment with basic grading config
      await prisma.assignment.update({
        where: { id: config.assignmentId },
        data: {
          autoGradingEnabled: config.autoGradingEnabled,
          language: config.language || null,
          skeletonCode: config.referenceCode || null,
          repoTemplate: config.referenceRepo || null
        }
      });

      // Update grading rubrics if provided
      if (config.gradingRubrics && config.gradingRubrics.length > 0) {
        // Delete existing rubrics
        await prisma.gradingRubric.deleteMany({
          where: { assignmentId: config.assignmentId }
        });

        // Create new rubrics with test cases
        for (const rubric of config.gradingRubrics) {
          const createdRubric = await prisma.gradingRubric.create({
            data: {
              assignmentId: config.assignmentId,
              name: rubric.name,
              type: rubric.type,
              description: rubric.description,
              weight: rubric.weight,
              maxScore: rubric.maxScore,
              configuration: {
                generateBoundaryTests: config.generateBoundaryTests ?? true,
                generateCounterexamples: config.generateCounterexamples ?? true,
                timeoutMs: config.timeoutMs ?? 60000
              }
            }
          });

          // Create test cases
          if (rubric.testCases && rubric.testCases.length > 0) {
            for (const testCase of rubric.testCases) {
              await prisma.testCase.create({
                data: {
                  rubricId: createdRubric.id,
                  name: testCase.name,
                  description: testCase.description,
                  input: testCase.input,
                  expectedOutput: testCase.expectedOutput,
                  timeout: testCase.timeout ?? 5000,
                  weight: testCase.weight ?? 1.0,
                  isHidden: testCase.isHidden ?? false
                }
              });
            }
          }
        }
      }

      // Fetch and return updated config
      const updated = await this.getGradingConfig(config.assignmentId);
      if (!updated) {
        throw new Error('Failed to fetch updated grading config');
      }
      return updated;
    } catch (error) {
      console.error(`Error updating grading config for assignment ${config.assignmentId}:`, error);
      throw error;
    }
  }

  /**
   * Enable/disable auto-grading for an assignment
   */
  async toggleAutoGrading(assignmentId: string, enabled: boolean): Promise<boolean> {
    try {
      await prisma.assignment.update({
        where: { id: assignmentId },
        data: { autoGradingEnabled: enabled }
      });
      return enabled;
    } catch (error) {
      console.error(`Error toggling auto-grading for assignment ${assignmentId}:`, error);
      throw error;
    }
  }

  /**
   * Add test cases to a rubric
   */
  async addTestCases(rubricId: string, testCases: TestCase[]): Promise<TestCase[]> {
    try {
      const created = [];
      for (const testCase of testCases) {
        const created_tc = await prisma.testCase.create({
          data: {
            rubricId,
            name: testCase.name,
            description: testCase.description,
            input: testCase.input,
            expectedOutput: testCase.expectedOutput,
            timeout: testCase.timeout ?? 5000,
            weight: testCase.weight ?? 1.0,
            isHidden: testCase.isHidden ?? false
          }
        });

        created.push({
          name: created_tc.name,
          input: created_tc.input,
          expectedOutput: created_tc.expectedOutput || undefined,
          description: created_tc.description || undefined,
          timeout: created_tc.timeout,
          weight: created_tc.weight,
          isHidden: created_tc.isHidden
        });
      }
      return created;
    } catch (error) {
      console.error(`Error adding test cases to rubric ${rubricId}:`, error);
      throw error;
    }
  }

  /**
   * Delete a test case
   */
  async deleteTestCase(testCaseId: string): Promise<boolean> {
    try {
      await prisma.testCase.delete({
        where: { id: testCaseId }
      });
      return true;
    } catch (error) {
      console.error(`Error deleting test case ${testCaseId}:`, error);
      throw error;
    }
  }

  /**
   * Create a rubric for an assignment
   */
  async createRubric(assignmentId: string, rubric: GradingRubricConfig): Promise<GradingRubricConfig> {
    try {
      const created = await prisma.gradingRubric.create({
        data: {
          assignmentId,
          name: rubric.name,
          type: rubric.type,
          description: rubric.description,
          weight: rubric.weight,
          maxScore: rubric.maxScore,
          configuration: {
            generateBoundaryTests: true,
            generateCounterexamples: true,
            timeoutMs: 60000
          }
        },
        include: {
          testCases: true
        }
      });

      // Add test cases if provided
      if (rubric.testCases && rubric.testCases.length > 0) {
        for (const testCase of rubric.testCases) {
          await prisma.testCase.create({
            data: {
              rubricId: created.id,
              name: testCase.name,
              description: testCase.description,
              input: testCase.input,
              expectedOutput: testCase.expectedOutput,
              timeout: testCase.timeout ?? 5000,
              weight: testCase.weight ?? 1.0,
              isHidden: testCase.isHidden ?? false
            }
          });
        }
      }

      return {
        name: created.name,
        type: created.type as any,
        description: created.description || undefined,
        weight: created.weight,
        maxScore: created.maxScore,
        testCases: []
      };
    } catch (error) {
      console.error(`Error creating rubric for assignment ${assignmentId}:`, error);
      throw error;
    }
  }

  /**
   * Delete a rubric
   */
  async deleteRubric(rubricId: string): Promise<boolean> {
    try {
      // Delete all test cases first
      await prisma.testCase.deleteMany({
        where: { rubricId }
      });

      // Delete rubric
      await prisma.gradingRubric.delete({
        where: { id: rubricId }
      });

      return true;
    } catch (error) {
      console.error(`Error deleting rubric ${rubricId}:`, error);
      throw error;
    }
  }

  /**
   * Validate grading configuration
   */
  validateGradingConfig(config: GradingConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!config.assignmentId) {
      errors.push('Assignment ID is required');
    }

    if (config.autoGradingEnabled) {
      if (!config.language) {
        errors.push('Language is required when auto-grading is enabled');
      }

      if (!config.referenceCode && !config.referenceRepo) {
        errors.push('Reference code or repository is required when auto-grading is enabled');
      }

      if (!config.gradingRubrics || config.gradingRubrics.length === 0) {
        errors.push('At least one grading rubric is required when auto-grading is enabled');
      }

      if (config.gradingRubrics) {
        const totalWeight = config.gradingRubrics.reduce((sum, r) => sum + r.weight, 0);
        if (Math.abs(totalWeight - 1.0) > 0.01) {
          errors.push(`Rubric weights must sum to 1.0 (currently ${totalWeight.toFixed(2)})`);
        }

        for (const rubric of config.gradingRubrics) {
          if (!rubric.testCases || rubric.testCases.length === 0) {
            errors.push(`Rubric "${rubric.name}" must have at least one test case`);
          }
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Extract test cases from rubrics
   */
  private extractTestCases(rubrics: any[]): TestCase[] {
    const testCases: TestCase[] = [];

    for (const rubric of rubrics) {
      if (rubric.testCases) {
        for (const tc of rubric.testCases) {
          testCases.push({
            name: tc.name,
            input: tc.input,
            expectedOutput: tc.expectedOutput || undefined,
            description: tc.description || undefined,
            timeout: tc.timeout,
            weight: tc.weight,
            isHidden: tc.isHidden
          });
        }
      }
    }

    return testCases;
  }

  /**
   * Export configuration as JSON
   */
  async exportConfig(assignmentId: string): Promise<string> {
    try {
      const config = await this.getGradingConfig(assignmentId);
      if (!config) {
        throw new Error('Configuration not found');
      }
      return JSON.stringify(config, null, 2);
    } catch (error) {
      console.error(`Error exporting config for assignment ${assignmentId}:`, error);
      throw error;
    }
  }

  /**
   * Import configuration from JSON
   */
  async importConfig(assignmentId: string, jsonContent: string): Promise<GradingConfig> {
    try {
      const config = JSON.parse(jsonContent);
      config.assignmentId = assignmentId;

      const validation = this.validateGradingConfig(config);
      if (!validation.valid) {
        throw new Error(`Invalid configuration: ${validation.errors.join(', ')}`);
      }

      return this.updateGradingConfig(config);
    } catch (error) {
      console.error(`Error importing config for assignment ${assignmentId}:`, error);
      throw error;
    }
  }
}

export default new GradingConfigService();
