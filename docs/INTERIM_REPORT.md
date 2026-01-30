# Codespace Learning Platform - Interim Report

**Project**: Codespace Learning Management System  
**Date**: January 27, 2026  
**Version**: 1.0  
**Current Branch**: feature/auto-grading-system

---

## Executive Summary

The Codespace Learning Platform is a modern Learning Management System (LMS) designed specifically for coding education. It integrates GitHub Codespaces and GitHub Actions to provide an interactive, cloud-based coding environment with automated grading capabilities. The platform enables educators to create courses, modules, and assignments while students can submit code through multiple channels and receive instant automated feedback.

### Key Features Implemented
- **Course & Module Management**: Create and organize educational content
- **GitHub OAuth Authentication**: Secure authentication via GitHub
- **Role-Based Access Control**: Three-tier system (Admin, Instructor, Student)
- **Multi-modal Assignment System**: Support for Codespaces, file upload, and code paste
- **Automated Grading System**: GitHub Actions-based code execution and testing
- **Flexible Grading Rubrics**: Support for multiple rubric types with test cases
- **Module Template Library**: Reusable course content templates
- **Multi-language Support**: Internationalization (i18n) with accessibility features
- **Real-time Results Dashboard**: Detailed grading feedback and analytics

---

## 1. System Architecture

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React Frontend (Port 5173)                              │  │
│  │  - Material-UI Components                                │  │
│  │  - React Router (SPA)                                    │  │
│  │  - Zustand State Management                              │  │
│  │  - Axios HTTP Client                                     │  │
│  │  - i18next Internationalization                          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ HTTP/REST
┌─────────────────────────────────────────────────────────────────┐
│                       REVERSE PROXY                              │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Node.js Reverse Proxy (Port 8080)                       │  │
│  │  - Routes /api/* → Backend                               │  │
│  │  - Routes /* → Frontend                                  │  │
│  │  - Single ngrok tunnel entry point                       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Express.js Backend (Port 3000)                          │  │
│  │  - RESTful API Endpoints                                 │  │
│  │  - JWT Authentication Middleware                         │  │
│  │  - Passport.js (GitHub OAuth)                            │  │
│  │  - Express Validator                                     │  │
│  │  - CORS Configuration                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                       SERVICE LAYER                              │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Business Logic Services                                 │  │
│  │  - Course Service                                        │  │
│  │  - Module Service                                        │  │
│  │  - Assignment Service                                    │  │
│  │  - Grading Service (Auto-grading Orchestrator)           │  │
│  │  - GitHub Actions Executor Service                       │  │
│  │  - Codespace Service                                     │  │
│  │  - Enrollment Service                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL Database                                     │  │
│  │  - Prisma ORM                                            │  │
│  │  - 14 Core Tables                                        │  │
│  │  - Relational Integrity                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL INTEGRATIONS                         │
│  ┌─────────────────────┐  ┌──────────────────────────────────┐ │
│  │  GitHub API         │  │  GitHub Actions (Grading)        │ │
│  │  - OAuth            │  │  - Workflow Dispatch             │ │
│  │  - Codespaces API   │  │  - Test Execution                │ │
│  │  - Repository Mgmt  │  │  - Results Webhook               │ │
│  └─────────────────────┘  └──────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Technology Stack

#### Frontend
- **Framework**: React 18.2 (TypeScript)
- **UI Library**: Material-UI v5.15
- **State Management**: Zustand 4.4 (with persistence)
- **Routing**: React Router v6.21
- **HTTP Client**: Axios 1.6
- **Internationalization**: i18next & react-i18next
- **Markdown Rendering**: react-markdown
- **Date Management**: date-fns
- **Build Tool**: Vite 6.4

#### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18
- **Language**: TypeScript 5.3
- **ORM**: Prisma 5.7
- **Database**: PostgreSQL 14+
- **Authentication**: Passport.js (GitHub OAuth, JWT)
- **Validation**: express-validator 7.0
- **GitHub Integration**: Octokit 3.1

#### Infrastructure
- **Database**: PostgreSQL (Relational)
- **Development Server**: tsx watch (hot reload)
- **Reverse Proxy**: Custom Node.js proxy server
- **Tunneling**: ngrok (for remote access)
- **Version Control**: Git

---

## 2. Data Architecture

### 2.1 Database Schema Overview

The system uses PostgreSQL with Prisma ORM, consisting of 14 interconnected tables organized into five logical domains:

1. **User Management** (1 table): User
2. **Course Structure** (4 tables): Course, Module, Lesson, ModuleTemplate
3. **Assignment System** (3 tables): Assignment, AssignmentSubmission, TemplateAssignment
4. **Grading System** (3 tables): GradingRubric, TestCase, GradingResult
5. **Auxiliary** (3 tables): CourseEnrollment, Codespace

### 2.2 Entity Relationship Diagram

```
┌─────────────────────┐
│       User          │
│ PK: id (UUID)       │◄────────────┐
│ - githubId (unique) │             │
│ - email (unique)    │             │ 1:N
│ - username (unique) │             │
│ - role (enum)       │             │
│ - githubAccessToken │             │
└─────────────────────┘             │
         │ 1:N                      │
         │                          │
         ▼                          │
┌─────────────────────┐             │
│      Course         │             │
│ PK: id (UUID)       │             │
│ FK: instructorId───>│─────────────┘
│ - title             │
│ - description       │
│ - published (bool)  │
└─────────────────────┘
         │ 1:N
         │
         ▼
┌─────────────────────┐      ┌──────────────────────┐
│      Module         │      │  ModuleTemplate       │
│ PK: id (UUID)       │◄─────│ PK: id (UUID)         │
│ FK: courseId        │  N:1 │ FK: createdById───────┼──► User
│ FK: templateId      │      │ - title               │
│ - title             │      │ - description         │
│ - order (int)       │      │ - category            │
│ - syncWithTemplate  │      │ - isPublic (bool)     │
└─────────────────────┘      └──────────────────────┘
    │ 1:N    │ 1:N                    │ 1:N
    │        │                        │
    ▼        ▼                        ▼
┌────────┐ ┌──────────────────┐  ┌─────────────────────┐
│ Lesson │ │   Assignment     │  │ TemplateAssignment  │
└────────┘ │ PK: id (UUID)    │  │ PK: id (UUID)       │
           │ FK: moduleId     │  │ FK: templateId      │
           │ - title          │  │ - title             │
           │ - description    │  │ - description       │
           │ - dueDate        │  │ - repoTemplate      │
           │ - repoTemplate   │  │ - skeletonCode      │
           │ - skeletonCode   │  │ - fileName          │
           │ - language       │  │ - language          │
           │ - autoGradeFlag  │  │ - order             │
           └──────────────────┘  └─────────────────────┘
                 │ 1:N
                 │
                 ▼
           ┌────────────────────────┐
           │ AssignmentSubmission   │
           │ PK: id (UUID)          │
           │ FK: assignmentId       │
           │ FK: studentId──────────┼──► User
           │ - repoUrl              │
           │ - fileContent          │
           │ - fileName             │
           │ - submissionType       │
           │ - status (enum)        │
           │ - grade                │
           │ - feedback             │
           │ - autoGradeScore       │
           │ - autoGradeFeedback    │
           │ - manualGradeScore     │
           │ - finalScore           │
           │ - gradingStatus (enum) │
           │ - submittedAt          │
           │ - gradedAt             │
           └────────────────────────┘
                 │ 1:N        ▲
                 │            │
                 ▼            │ N:1
           ┌───────────────────────┐
           │   GradingResult       │
           │ PK: id (UUID)         │
           │ FK: submissionId      │
           │ FK: rubricId──────────┼──┐
           │ - score               │  │
           │ - maxScore            │  │
           │ - passed (bool)       │  │
           │ - feedback            │  │
           │ - executionDetails    │  │
           │ - gradedAt            │  │
           └───────────────────────┘  │
                                      │
                    ┌─────────────────┘
                    │
                    ▼
           ┌───────────────────────┐
           │   GradingRubric       │
           │ PK: id (UUID)         │
           │ FK: assignmentId      │
           │ - type (enum)         │
           │ - name                │
           │ - description         │
           │ - configuration (JSON)│
           │ - weight (float)      │
           │ - maxScore (float)    │
           └───────────────────────┘
                    │ 1:N
                    │
                    ▼
           ┌───────────────────────┐
           │      TestCase         │
           │ PK: id (UUID)         │
           │ FK: rubricId          │
           │ - name                │
           │ - description         │
           │ - input (JSON)        │
           │ - expectedOutput (JSON)│
           │ - timeout (int)       │
           │ - weight (float)      │
           │ - isHidden (bool)     │
           └───────────────────────┘

┌─────────────────────┐
│  CourseEnrollment   │
│ PK: id (UUID)       │
│ FK: courseId────────┼──► Course
│ FK: studentId───────┼──► User
│ - enrolledAt        │
│ UNIQUE(course,stu)  │
└─────────────────────┘

┌─────────────────────┐
│     Codespace       │
│ PK: id (UUID)       │
│ FK: userId──────────┼──► User
│ - name              │
│ - repoUrl           │
│ - codespaceUrl      │
│ - status            │
└─────────────────────┘
```

### 2.3 Core Tables Specification

#### 2.3.1 User Table
```typescript
model User {
  id                String   @id @default(uuid())
  githubId          String   @unique
  email             String   @unique
  username          String   @unique
  name              String
  avatarUrl         String?
  role              UserRole @default(STUDENT)
  githubAccessToken String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  // Relations
  coursesInstructed Course[] @relation("InstructorCourses")
  enrollments       CourseEnrollment[]
  assignments       AssignmentSubmission[]
  codespaces        Codespace[]
  moduleTemplates   ModuleTemplate[] @relation("CreatedTemplates")
}

enum UserRole {
  STUDENT
  INSTRUCTOR
  ADMIN
}
```

**Indexes**: email, githubId  
**Business Rules**:
- GitHub ID serves as external identity provider link
- Access token stored for GitHub API operations
- Role determines authorization level throughout system

#### 2.3.2 Course Table
```typescript
model Course {
  id           String   @id @default(uuid())
  title        String
  description  String   @db.Text
  instructorId String
  instructor   User     @relation("InstructorCourses", fields: [instructorId], references: [id], onDelete: Cascade)
  published    Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  modules      Module[]
  enrollments  CourseEnrollment[]
}
```

**Indexes**: instructorId  
**Business Rules**:
- Only instructors/admins can create courses
- Cascade deletion removes all child modules, assignments
- Published flag controls student visibility

#### 2.3.3 Module Table
```typescript
model Module {
  id               String          @id @default(uuid())
  title            String
  description      String?         @db.Text
  order            Int
  courseId         String
  course           Course          @relation(fields: [courseId], references: [id], onDelete: Cascade)
  
  // Template relationship
  templateId       String?
  template         ModuleTemplate? @relation(fields: [templateId], references: [id], onDelete: SetNull)
  syncWithTemplate Boolean         @default(false)
  
  createdAt        DateTime        @default(now())
  updatedAt        DateTime        @updatedAt
  
  lessons          Lesson[]
  assignments      Assignment[]
}
```

**Indexes**: courseId, templateId  
**Business Rules**:
- Sequential ordering within course
- Optional template linkage for content reuse
- Sync flag enables automatic template updates

#### 2.3.4 Assignment Table
```typescript
model Assignment {
  id                 String    @id @default(uuid())
  title              String
  description        String    @db.Text
  dueDate            DateTime?
  moduleId           String
  module             Module    @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  repoTemplate       String?   // GitHub repo URL
  skeletonCode       String?   @db.Text
  fileName           String?
  language           String?   // 'javascript', 'python', etc.
  autoGradingEnabled Boolean   @default(false)
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt
  
  submissions        AssignmentSubmission[]
  gradingRubrics     GradingRubric[]
}
```

**Indexes**: moduleId  
**Business Rules**:
- Supports both GitHub repo templates and direct code input
- Auto-grading per-assignment flag
- Flexible due date (optional)

#### 2.3.5 AssignmentSubmission Table
```typescript
model AssignmentSubmission {
  id                String           @id @default(uuid())
  assignmentId      String
  assignment        Assignment       @relation(fields: [assignmentId], references: [id], onDelete: Cascade)
  studentId         String
  student           User             @relation(fields: [studentId], references: [id], onDelete: Cascade)
  
  // Submission content (multi-modal)
  repoUrl           String?          // GitHub repo URL (Codespace workflow)
  fileContent       String?          @db.Text // Direct file upload/paste
  fileName          String?
  fileLanguage      String?
  submissionType    String           @default("CODESPACE") // CODESPACE, FILE_UPLOAD, CODE_PASTE
  
  // Grading data
  status            AssignmentStatus @default(PENDING)
  grade             Float?           // Legacy manual grade
  feedback          String?          @db.Text
  autoGradeScore    Float?
  autoGradeFeedback String?          @db.Text
  manualGradeScore  Float?
  finalScore        Float?
  gradingStatus     GradingStatus    @default(PENDING)
  
  submittedAt       DateTime?
  gradedAt          DateTime?
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt
  
  gradingResults    GradingResult[]
  
  @@unique([assignmentId, studentId])
}

enum AssignmentStatus {
  PENDING
  SUBMITTED
  GRADED
}

enum GradingStatus {
  PENDING
  RUNNING
  COMPLETED
  FAILED
}
```

**Indexes**: assignmentId, studentId  
**Unique Constraints**: (assignmentId, studentId)  
**Business Rules**:
- One submission per student per assignment
- Supports three submission types
- Dual grading system (auto + manual override)
- Status tracking for async grading workflows

#### 2.3.6 GradingRubric Table
```typescript
model GradingRubric {
  id            String        @id @default(uuid())
  assignmentId  String
  assignment    Assignment    @relation(fields: [assignmentId], references: [id], onDelete: Cascade)
  type          RubricType
  name          String
  description   String?       @db.Text
  configuration Json          // Flexible config for different rubric types
  weight        Float         // Weight in final score (0-1)
  maxScore      Float
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
  
  testCases      TestCase[]
  gradingResults GradingResult[]
}

enum RubricType {
  TEST_SUITE      // Unit tests
  OUTPUT_MATCH    // stdin/stdout comparison
  CODE_ANALYSIS   // AST/static analysis
  MANUAL          // Human grading
}
```

**Indexes**: assignmentId  
**Business Rules**:
- Multiple rubrics per assignment
- Weighted scoring system
- Extensible configuration via JSON
- Type determines evaluation strategy

#### 2.3.7 TestCase Table
```typescript
model TestCase {
  id             String        @id @default(uuid())
  rubricId       String
  rubric         GradingRubric @relation(fields: [rubricId], references: [id], onDelete: Cascade)
  name           String
  description    String?       @db.Text
  input          Json?         // Test input data
  expectedOutput Json?         // Expected result
  timeout        Int           @default(5000) // ms
  weight         Float         @default(1.0)
  isHidden       Boolean       @default(false) // Hide from students pre-submission
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
}
```

**Indexes**: rubricId  
**Business Rules**:
- Flexible input/output format (JSON)
- Configurable timeout per test
- Hidden tests for preventing gaming
- Weighted within rubric

#### 2.3.8 GradingResult Table
```typescript
model GradingResult {
  id               String               @id @default(uuid())
  submissionId     String
  submission       AssignmentSubmission @relation(fields: [submissionId], references: [id], onDelete: Cascade)
  rubricId         String
  rubric           GradingRubric        @relation(fields: [rubricId], references: [id], onDelete: Cascade)
  score            Float
  maxScore         Float
  passed           Boolean
  feedback         String?              @db.Text
  executionDetails Json?                // Logs, errors, timing
  gradedAt         DateTime             @default(now())
}
```

**Indexes**: submissionId, rubricId  
**Business Rules**:
- One result per rubric per submission
- Stores detailed execution metadata
- Immutable after creation (historical record)

### 2.4 Data Flow Diagrams

#### 2.4.1 Assignment Submission Flow
```
Student                Frontend            Backend                 GitHub               Database
  │                      │                    │                      │                     │
  │──Submit Code─────────>│                    │                      │                     │
  │                      │──POST /api/───────>│                      │                     │
  │                      │  assignments/      │                      │                     │
  │                      │  submit            │                      │                     │
  │                      │                    │──Create Submission──>│                     │
  │                      │                    │                      │                     │
  │                      │                    │──Save to DB──────────┼─────────────────────>│
  │                      │                    │                      │                     │
  │                      │<─202 Accepted──────│                      │                     │
  │<─Submission Saved────│                    │                      │                     │
  │                      │                    │                      │                     │
  │                      │                    │──Trigger Grading────>│                     │
  │                      │                    │  Service             │                     │
  │                      │                    │                      │                     │
  │                      │                    │                      │──Dispatch Workflow─>│
  │                      │                    │                      │  (.yml)            │
  │                      │                    │                      │                     │
  │                      │                    │                      │<─Workflow Running───│
  │                      │                    │<─Status: RUNNING─────│                     │
  │                      │                    │                      │                     │
  │                      │                    │──Update DB───────────┼─────────────────────>│
  │                      │                    │  (gradingStatus=     │                     │
  │                      │                    │   RUNNING)           │                     │
  │                      │                    │                      │                     │
  │                      │                    │                      │   [Test Execution]  │
  │                      │                    │                      │                     │
  │                      │                    │                      │<─Webhook Callback───│
  │                      │                    │<─POST /webhooks──────│  (Results)         │
  │                      │                    │  /grading-results    │                     │
  │                      │                    │                      │                     │
  │                      │                    │──Save Results────────┼─────────────────────>│
  │                      │                    │                      │                     │
  │──Poll for Results────>│──GET /api/───────>│──Query DB────────────┼─────────────────────>│
  │                      │  submissions/:id   │                      │                     │
  │                      │                    │<─Results─────────────┼─────────────────────│
  │                      │<─200 OK (Graded)───│                      │                     │
  │<─Display Results─────│                    │                      │                     │
```

#### 2.4.2 Auto-Grading System Flow
```
┌──────────────────────────────────────────────────────────────────┐
│                     GRADING ORCHESTRATION                         │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  Submission     │
                    │  Created        │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │ Check Global    │◄───── ENABLE_AUTO_GRADING env
                    │ Feature Flag    │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │ Check Per-      │◄───── assignment.autoGradingEnabled
                    │ Assignment Flag │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │ Fetch Rubrics   │◄───── gradingRubrics[]
                    │ & Test Cases    │
                    └─────────────────┘
                              │
                              ▼
                  ┌───────────┴────────────┐
                  │                        │
          ┌───────▼─────────┐    ┌────────▼─────────┐
          │ Has repoUrl?    │    │ Has fileContent? │
          │ (Codespace)     │    │ (Direct Submit)  │
          └───────┬─────────┘    └────────┬─────────┘
                  │                       │
                  │                       │
        ┌─────────▼──────────┐  ┌─────────▼──────────┐
        │ GitHub Actions     │  │ Local Execution    │
        │ Executor           │  │ (Future: Docker)   │
        └─────────┬──────────┘  └─────────┬──────────┘
                  │                       │
                  │                       │
                  ▼                       ▼
        ┌─────────────────┐    ┌─────────────────┐
        │ Dispatch        │    │ Execute Tests   │
        │ Workflow        │    │ Locally         │
        │ (async)         │    │ (sync)          │
        └─────────┬───────┘    └─────────┬───────┘
                  │                       │
                  │                       │
        ┌─────────▼───────┐    ┌─────────▼───────┐
        │ Webhook         │    │ Save Results    │
        │ Receives        │    │ Immediately     │
        │ Results         │    │                 │
        └─────────┬───────┘    └─────────┬───────┘
                  │                       │
                  └───────────┬───────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │ Calculate       │
                    │ Weighted Score  │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │ Generate        │
                    │ Feedback        │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │ Update          │
                    │ Submission      │
                    │ (COMPLETED)     │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │ Notify Student  │
                    └─────────────────┘
```

---

## 3. API Architecture

### 3.1 RESTful API Design

**Base URL**: `/api`  
**Authentication**: JWT Bearer Token  
**Response Format**: JSON

### 3.2 API Endpoint Categories

#### 3.2.1 Authentication (`/api/auth`)
```
POST   /auth/github              - Initiate GitHub OAuth
GET    /auth/github/callback     - OAuth callback handler
GET    /auth/me                  - Get current user
POST   /auth/logout              - Logout user
```

#### 3.2.2 Courses (`/api/courses`)
```
GET    /courses                  - List all courses
POST   /courses                  - Create course (instructor/admin)
GET    /courses/:id              - Get course details
PUT    /courses/:id              - Update course (owner/admin)
DELETE /courses/:id              - Delete course (owner/admin)
PATCH  /courses/:id/publish      - Toggle publish status
```

#### 3.2.3 Modules (`/api/modules`)
```
GET    /courses/:courseId/modules       - List course modules
POST   /courses/:courseId/modules       - Create module
GET    /modules/:id                     - Get module details
PUT    /modules/:id                     - Update module
DELETE /modules/:id                     - Delete module
PATCH  /modules/:id/reorder             - Reorder modules
```

#### 3.2.4 Assignments (`/api/assignments`)
```
GET    /modules/:moduleId/assignments   - List module assignments
POST   /modules/:moduleId/assignments   - Create assignment
GET    /assignments/:id                 - Get assignment details
PUT    /assignments/:id                 - Update assignment
DELETE /assignments/:id                 - Delete assignment
POST   /assignments/:id/submit          - Submit assignment (student)
GET    /assignments/:id/submissions     - List submissions (instructor)
GET    /submissions/:id                 - Get submission details
PUT    /submissions/:id/grade           - Grade submission (instructor)
```

#### 3.2.5 Grading (`/api/grading`)
```
POST   /assignments/:id/rubrics         - Create grading rubric
GET    /assignments/:id/rubrics         - List rubrics
PUT    /rubrics/:id                     - Update rubric
DELETE /rubrics/:id                     - Delete rubric
POST   /rubrics/:id/testcases           - Add test cases
POST   /submissions/:id/grade           - Trigger auto-grading
GET    /submissions/:id/results         - Get grading results
```

#### 3.2.6 Enrollments (`/api/enrollments`)
```
POST   /courses/:id/enroll              - Enroll student
DELETE /courses/:id/unenroll            - Unenroll student
GET    /courses/:id/students            - List enrolled students
POST   /courses/:id/students/bulk       - Bulk enroll
```

#### 3.2.7 Module Templates (`/api/module-templates`)
```
GET    /module-templates                - List public templates
POST   /module-templates                - Create template (instructor/admin)
GET    /module-templates/:id            - Get template details
PUT    /module-templates/:id            - Update template
DELETE /module-templates/:id            - Delete template
POST   /module-templates/:id/apply      - Apply template to module
```

#### 3.2.8 Webhooks (`/api/webhooks`)
```
POST   /webhooks/grading-results        - GitHub Actions grading callback
```

### 3.3 Request/Response Examples

#### Submit Assignment
```http
POST /api/assignments/abc123/submit
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "submissionType": "CODE_PASTE",
  "fileContent": "function hello() { return 'Hello World'; }",
  "fileName": "solution.js",
  "fileLanguage": "javascript"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "submissionId": "sub-456",
    "status": "SUBMITTED",
    "gradingStatus": "RUNNING",
    "message": "Submission received. Auto-grading in progress..."
  }
}
```

#### Get Grading Results
```http
GET /api/submissions/sub-456/results
Authorization: Bearer <jwt_token>
```

**Response**:
```json
{
  "success": true,
  "data": {
    "submissionId": "sub-456",
    "finalScore": 85.5,
    "gradingStatus": "COMPLETED",
    "autoGradeFeedback": "# Auto-Grading Results\n\n## ✅ Output Correctness\n**Score:** 40/40 (100%)\n\nAll test cases passed!\n\n---\n\n## ❌ Code Quality\n**Score:** 11.5/20 (57.5%)\n\nSome style issues detected...",
    "results": [
      {
        "rubricName": "Output Correctness",
        "type": "OUTPUT_MATCH",
        "score": 40,
        "maxScore": 40,
        "passed": true,
        "weight": 0.6,
        "feedback": "All test cases passed!"
      },
      {
        "rubricName": "Code Quality",
        "type": "CODE_ANALYSIS",
        "score": 11.5,
        "maxScore": 20,
        "passed": false,
        "weight": 0.4,
        "feedback": "Style issues detected..."
      }
    ]
  }
}
```

---

## 4. Auto-Grading System

### 4.1 Architecture Overview

The auto-grading system is a hybrid approach combining:
1. **GitHub Actions** (primary): For repository-based submissions
2. **Local Execution** (fallback): For direct code submissions

### 4.2 Grading Flow

```
Submission → Feature Flag Check → Rubric Fetching → Execution Strategy
                                                           │
                        ┌──────────────────────────────────┴────────────┐
                        │                                                │
                    GitHub Actions                                  Local Executor
                (for repoUrl submissions)                      (for fileContent)
                        │                                                │
                        │                                                │
                  Workflow Dispatch                              Docker Sandbox
                        │                                         (Future Phase)
                        │                                                │
                  Test Execution                                  Test Execution
                        │                                                │
                        │                                                │
                  Webhook Callback ──────────────┬──────────────── Direct Return
                                                 │
                                                 ▼
                                          Result Processing
                                                 │
                                                 ▼
                                          Score Calculation
                                          (Weighted Average)
                                                 │
                                                 ▼
                                          Feedback Generation
                                                 │
                                                 ▼
                                          Database Update
```

### 4.3 Rubric Types

#### OUTPUT_MATCH
- **Purpose**: Compare program output against expected results
- **Use Case**: Input/output problems, algorithm challenges
- **Configuration**:
  ```json
  {
    "testCases": [
      {
        "name": "Basic Case",
        "input": "5",
        "expectedOutput": "120",
        "timeout": 5000
      }
    ]
  }
  ```

#### TEST_SUITE
- **Purpose**: Run unit tests (Jest, pytest, etc.)
- **Use Case**: Function testing, module validation
- **Configuration**:
  ```json
  {
    "testCommand": "npm test",
    "testFiles": ["tests/solution.test.js"]
  }
  ```

#### CODE_ANALYSIS
- **Purpose**: Static analysis (AST parsing, linting)
- **Use Case**: Code style, structure requirements
- **Configuration**:
  ```json
  {
    "rules": ["noConsoleLog", "requireJSDoc"],
    "language": "javascript"
  }
  ```

#### MANUAL
- **Purpose**: Human instructor grading
- **Use Case**: Essay responses, design reviews
- **Configuration**: N/A (rubric serves as grading criteria)

### 4.4 Weighted Scoring Algorithm

```typescript
function calculateFinalScore(rubrics: Rubric[], results: Result[]): number {
  let totalWeightedScore = 0;
  let totalWeight = 0;

  for (const result of results) {
    const rubric = rubrics.find(r => r.id === result.rubricId);
    const normalizedScore = (result.score / result.maxScore) * 100;
    totalWeightedScore += normalizedScore * rubric.weight;
    totalWeight += rubric.weight;
  }

  return totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
}
```

**Example**:
- Rubric A: 40/40 points (weight 0.6) → 100% × 0.6 = 60
- Rubric B: 15/20 points (weight 0.4) → 75% × 0.4 = 30
- **Final Score**: 60 + 30 = 90%

### 4.5 GitHub Actions Integration

**Workflow File** (`.github/workflows/auto-grade.yml`):
```yaml
name: Auto-Grading Workflow

on:
  workflow_dispatch:
    inputs:
      submission_id:
        description: 'Submission ID'
        required: true
      test_cases:
        description: 'Test cases JSON'
        required: true
      language:
        description: 'Programming language'
        required: true
        default: 'javascript'
      webhook_url:
        description: 'Callback URL'
        required: true
      webhook_token:
        description: 'Webhook authentication token'
        required: true

jobs:
  grade:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup environment
        run: |
          if [ "${{ inputs.language }}" == "javascript" ]; then
            npm install
          elif [ "${{ inputs.language }}" == "python" ]; then
            pip install -r requirements.txt
          fi

      - name: Run tests
        id: tests
        run: |
          # Parse test cases and execute
          echo '${{ inputs.test_cases }}' > test_cases.json
          # Run grading script (language-specific)
          node grading-script.js

      - name: Send results
        run: |
          curl -X POST ${{ inputs.webhook_url }} \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer ${{ inputs.webhook_token }}" \
            -d @results.json
```

---

## 5. Frontend Architecture

### 5.1 Component Structure

```
src/
├── components/
│   ├── Layout.tsx                    # App shell with navigation
│   ├── ViewModeSwitcher.tsx          # Instructor/Student view toggle
│   └── enrollment/
│       └── StudentSelectionModal.tsx # Bulk enrollment UI
├── pages/
│   ├── Home.tsx                      # Landing page
│   ├── Login.tsx                     # GitHub OAuth login
│   ├── AuthCallback.tsx              # OAuth callback handler
│   ├── Dashboard.tsx                 # Role-based dashboard
│   ├── StudentDashboard.tsx          # Student assignment view
│   ├── AdminDashboard.tsx            # Admin panel
│   ├── Courses.tsx                   # Course listing
│   ├── CourseDetail.tsx              # Course content viewer
│   ├── CreateCourse.tsx              # Course creation form
│   ├── CalendarPage.tsx              # Assignment calendar
│   ├── Settings.tsx                  # User preferences
│   ├── instructor/
│   │   ├── EditCourse.tsx            # Course editor
│   │   ├── ManageModules.tsx         # Module CRUD
│   │   ├── ManageEnrollment.tsx      # Student enrollment
│   │   ├── ModuleLibrary.tsx         # Template browser
│   │   ├── ModuleTemplateView.tsx    # Template details
│   │   ├── ModuleTemplateEdit.tsx    # Template editor
│   │   ├── RubricBuilder.tsx         # Grading rubric creator
│   │   ├── SubmissionManagement.tsx  # Submission list
│   │   └── SubmissionDetail.tsx      # Detailed submission view
│   └── student/
│       └── GradingResults.tsx        # Auto-grading feedback
├── store/
│   ├── authStore.ts                  # Authentication state (Zustand)
│   └── settingsStore.ts              # User preferences (Zustand)
├── services/
│   └── api.ts                        # Axios HTTP client
└── i18n/
    ├── en.json                       # English translations
    └── zh.json                       # Chinese translations
```

### 5.2 State Management (Zustand)

#### authStore
```typescript
interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
}

// Persisted to localStorage
```

#### settingsStore
```typescript
interface SettingsState {
  fontSizeMultiplier: number;      // 0.8 - 1.5 (accessibility)
  language: 'en' | 'zh';
  setFontSize: (size: number) => void;
  setLanguage: (lang: string) => void;
}

// Persisted to localStorage
```

### 5.3 Routing Strategy

- **Public Routes**: `/`, `/login`
- **Private Routes**: All others (require authentication)
- **Role-Based Access**: Conditional rendering based on `user.role`
- **SPA Navigation**: React Router v6 with lazy loading

### 5.4 Internationalization

- **Library**: i18next + react-i18next
- **Supported Languages**: English (en), Chinese (zh)
- **Dynamic Loading**: Language files loaded on demand
- **Fallback**: English as default

---

## 6. Security Architecture

### 6.1 Authentication Flow

```
User → GitHub OAuth → Backend receives code → Exchange for access token
                                                        ↓
                                            Fetch user profile from GitHub
                                                        ↓
                                            Create/update User in database
                                                        ↓
                                            Generate JWT token
                                                        ↓
                                            Redirect to frontend with token
                                                        ↓
                                            Frontend stores token in localStorage
                                                        ↓
                                            All API requests include token in Authorization header
```

### 6.2 Authorization Middleware

```typescript
// JWT validation
export const authenticate = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (err || !user) {
      return next(new AppError('Unauthorized', 401));
    }
    req.user = user;
    next();
  })(req, res, next);
};

// Role-based access control
export const authorize = (...roles: UserRole[]) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('Forbidden', 403));
    }
    next();
  };
};
```

### 6.3 Security Measures

1. **HTTPS Enforcement**: All production traffic via HTTPS
2. **JWT Expiration**: Tokens expire after 7 days
3. **CORS Configuration**: Whitelist frontend domain only
4. **SQL Injection Prevention**: Prisma ORM parameterized queries
5. **XSS Protection**: React auto-escaping + Content Security Policy
6. **Rate Limiting**: Express rate limiter on auth endpoints
7. **Webhook Verification**: Signed tokens for GitHub callbacks
8. **Sensitive Data**: Environment variables, never committed

---

## 7. Deployment Architecture

### 7.1 Development Setup

```
┌─────────────────────┐
│  Developer Machine  │
├─────────────────────┤
│ PostgreSQL :5432    │
│ Backend API :3000   │
│ Frontend Dev :5173  │
│ Proxy Server :8080  │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  ngrok Tunnel       │
│  :8080 → Public URL │
└─────────────────────┘
```

**Start Commands**:
```bash
# Terminal 1: Database (if not running as service)
psql -U postgres

# Terminal 2: Backend
cd backend && npm run dev

# Terminal 3: Frontend
cd frontend && npm run dev

# Terminal 4: Reverse Proxy
node proxy.js

# Terminal 5: ngrok
npx ngrok http 8080
```

### 7.2 Production Deployment (Proposed)

```
┌──────────────────────────────────────────────────────────┐
│                   Load Balancer (nginx)                   │
└──────────────────────────────────────────────────────────┘
                         │
         ┌───────────────┴───────────────┐
         ▼                               ▼
┌────────────────────┐         ┌────────────────────┐
│  Frontend (Static) │         │  Backend API       │
│  - CDN Deployment  │         │  - PM2 Cluster     │
│  - Vite Build      │         │  - Node.js 18+     │
└────────────────────┘         └────────────────────┘
                                        │
                                        ▼
                               ┌────────────────────┐
                               │  PostgreSQL        │
                               │  - Primary/Replica │
                               │  - Automated Backup│
                               └────────────────────┘
```

**Deployment Checklist**:
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] GitHub OAuth callback URLs updated
- [ ] SSL certificates installed
- [ ] CORS whitelist configured
- [ ] Logging/monitoring configured
- [ ] Backup strategy implemented

---

## 8. Testing Strategy

### 8.1 Unit Tests
- **Backend**: Jest for services, middleware
- **Frontend**: React Testing Library for components
- **Coverage Target**: >80%

### 8.2 Integration Tests
- **API Tests**: Supertest for endpoint testing
- **Database Tests**: In-memory PostgreSQL for isolation

### 8.3 End-to-End Tests
- **Tool**: Cypress (planned)
- **Scenarios**: Full user workflows (login → enroll → submit → grade)

---

## 9. Current Status & Roadmap

### 9.1 Implemented Features ✅

- [x] User authentication (GitHub OAuth)
- [x] Course CRUD operations
- [x] Module management with ordering
- [x] Assignment creation (multi-modal submission)
- [x] Auto-grading system (GitHub Actions integration)
- [x] Grading rubrics (OUTPUT_MATCH, TEST_SUITE, CODE_ANALYSIS, MANUAL)
- [x] Test case management
- [x] Weighted scoring algorithm
- [x] Student submission flow
- [x] Instructor grading interface
- [x] Module template library
- [x] Enrollment management
- [x] Internationalization (i18n)
- [x] Accessibility features (font scaling)
- [x] Reverse proxy for single ngrok tunnel

### 9.2 In Progress 🚧

- [ ] Docker sandbox for local code execution
- [ ] Enhanced code analysis (AST parsing)
- [ ] Real-time notifications (WebSockets)
- [ ] Advanced analytics dashboard

### 9.3 Future Enhancements 📋

- [ ] Plagiarism detection
- [ ] Peer review system
- [ ] Live coding sessions (collaborative)
- [ ] AI-powered feedback (GPT integration)
- [ ] Mobile app (React Native)
- [ ] LTI integration (Canvas, Blackboard)
- [ ] Video content support
- [ ] Discussion forums
- [ ] Gamification (badges, leaderboards)

---

## 10. Performance Considerations

### 10.1 Database Optimization
- **Indexes**: All foreign keys indexed
- **Connection Pooling**: Prisma connection pool (10 connections)
- **Query Optimization**: Eager loading with `include` to reduce N+1 queries

### 10.2 Frontend Optimization
- **Code Splitting**: React lazy loading for routes
- **Asset Optimization**: Vite automatic minification and tree-shaking
- **Caching**: Service Worker (planned)

### 10.3 API Optimization
- **Pagination**: Limit 50 items per page
- **Rate Limiting**: 100 requests/minute per user
- **Response Caching**: Redis (planned)

---

## 11. Monitoring & Logging

### 11.1 Application Logging
- **Backend**: Console logging with timestamps
- **Log Levels**: ERROR, WARN, INFO, DEBUG
- **Log Rotation**: Daily rotation with 7-day retention (planned)

### 11.2 Error Tracking
- **Tool**: Sentry (planned)
- **Coverage**: Frontend + Backend exceptions

### 11.3 Performance Monitoring
- **Tool**: New Relic (planned)
- **Metrics**: API latency, database query time, error rates

---

## 12. Documentation

### 12.1 Available Documentation
- [System Overview](docs/SYSTEM_OVERVIEW.md)
- [Setup Guide](docs/setup/SETUP.md)
- [Instructor Guide](docs/guides/INSTRUCTOR_GUIDE.md)
- [API Reference](docs/development/API_REFERENCE.md)
- [Changelog](docs/history/FIXES.md)

### 12.2 Code Documentation
- **Backend**: JSDoc comments for services
- **Frontend**: Component prop types with TypeScript
- **API**: Inline route documentation

---

## 13. Conclusion

The Codespace Learning Platform represents a modern, scalable approach to coding education. By integrating GitHub's ecosystem (OAuth, Codespaces, Actions), the platform provides a seamless experience for both educators and students.

**Key Achievements**:
1. Flexible assignment system supporting multiple submission types
2. Automated grading with extensible rubric architecture
3. Real-world development environment integration (GitHub)
4. Scalable data model supporting complex course structures
5. Accessibility and internationalization built-in

**Technical Strengths**:
- Type-safe codebase (TypeScript throughout)
- Relational data integrity (PostgreSQL + Prisma)
- RESTful API design with proper authentication/authorization
- Modular service-oriented architecture
- Comprehensive auto-grading system with GitHub Actions

**Next Steps**:
- Complete Docker sandbox implementation
- Deploy to production environment
- Gather user feedback for UX improvements
- Implement advanced features (AI feedback, plagiarism detection)

---

## Appendix A: Environment Variables Reference

### Backend (.env)
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/codespace_lms

# Authentication
JWT_SECRET=your_jwt_secret_key
GITHUB_CLIENT_ID=your_github_oauth_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/github/callback

# GitHub API (for Actions)
GITHUB_TOKEN=your_github_personal_access_token

# Server
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Auto-Grading
ENABLE_AUTO_GRADING=true
BACKEND_URL=http://localhost:3000
WEBHOOK_SECRET=your_webhook_secret
```

### Frontend (.env)
```bash
VITE_API_URL=/api
VITE_GITHUB_CLIENT_ID=your_github_oauth_client_id
```

---

## Appendix B: Database Migration Commands

```bash
# Create new migration
npx prisma migrate dev --name migration_name

# Apply migrations (production)
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset

# Generate Prisma Client
npx prisma generate

# Open Prisma Studio (DB GUI)
npx prisma studio
```

---

## Appendix C: Common Troubleshooting

### Issue: Auto-grading stuck in RUNNING
**Solution**: Check GitHub Actions workflow logs, verify webhook URL is accessible

### Issue: JWT token expired
**Solution**: Frontend automatically redirects to login on 401 response

### Issue: CORS errors
**Solution**: Verify `FRONTEND_URL` in backend .env matches actual frontend URL

### Issue: Prisma Client not found
**Solution**: Run `npx prisma generate` after schema changes

---

**Document Version**: 1.0  
**Last Updated**: January 27, 2026  
**Contributors**: Development Team
