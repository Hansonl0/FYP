# Codespace Learning Platform - Complete System Overview

**Last Updated:** January 11, 2026  
**Version:** 5.0  
**Status:** Production-Ready with Active Features

---

## 🎯 Executive Summary

The **Codespace Learning Platform** is a modern, instructor-managed Learning Management System (LMS) that integrates GitHub Codespaces to provide hands-on coding education. Unlike self-service MOOCs, this platform follows a **traditional higher education model** where instructors control student enrollment and course structure.

### Key Differentiators
- 🎓 **Instructor-managed enrollment** (not self-service)
- 💻 **GitHub Codespace integration** for live coding environments
- 🔄 **Reusable module templates** for standardized content
- 📝 **Assignment system** with GitHub repository integration
- 🏗️ **Skeleton code templates** for starter projects

---

## 🏛️ System Architecture

### Technology Stack

#### **Frontend**
- **Framework:** React 18 with TypeScript
- **UI Library:** Material-UI (MUI) v5
- **Routing:** React Router v6
- **State Management:** React Context + Hooks
- **HTTP Client:** Axios
- **Build Tool:** Vite
- **Port:** 5173

#### **Backend**
- **Runtime:** Node.js >= 18.0.0
- **Framework:** Express.js with TypeScript
- **Database:** PostgreSQL 14+
- **ORM:** Prisma
- **Authentication:** JWT + GitHub OAuth
- **API:** RESTful
- **Port:** 3000

#### **External Integrations**
- **GitHub API:** Repository management, Codespaces
- **OAuth:** GitHub authentication

---

## 📊 Database Schema

### Core Models

#### **User**
```typescript
- id: UUID (Primary Key)
- githubId: String (Unique)
- email: String (Unique)
- username: String (Unique)
- name: String
- avatarUrl: String?
- role: UserRole (STUDENT | INSTRUCTOR | ADMIN)
- githubAccessToken: String?
- createdAt, updatedAt: DateTime
```

#### **Course**
```typescript
- id: UUID
- title: String
- description: Text
- instructorId: UUID → User
- published: Boolean
- createdAt, updatedAt: DateTime
```

#### **Module**
```typescript
- id: UUID
- title: String
- description: Text?
- order: Int
- courseId: UUID → Course
- templateId: UUID? → ModuleTemplate
- syncWithTemplate: Boolean
- createdAt, updatedAt: DateTime
```

#### **Assignment**
```typescript
- id: UUID
- title: String
- description: Text
- dueDate: DateTime?
- moduleId: UUID → Module
- repoTemplate: String? (GitHub URL)
- skeletonCode: Text?
- fileName: String?
- language: String?
- createdAt, updatedAt: DateTime
```

#### **AssignmentSubmission**
```typescript
- id: UUID
- assignmentId: UUID → Assignment
- studentId: UUID → User
- repoUrl: String?
- status: AssignmentStatus (PENDING | SUBMITTED | GRADED)
- grade: Float?
- feedback: Text?
- submittedAt, gradedAt: DateTime?
```

#### **CourseEnrollment**
```typescript
- id: UUID
- courseId: UUID → Course
- studentId: UUID → User
- enrolledAt: DateTime
- UNIQUE(courseId, studentId)
```

#### **ModuleTemplate** (Shared Module Library)
```typescript
- id: UUID
- title: String
- description: Text?
- category: String? (e.g., "Programming", "Language", "Math")
- isPublic: Boolean
- createdById: UUID → User
- createdAt, updatedAt: DateTime
```

#### **TemplateAssignment**
```typescript
- id: UUID
- templateId: UUID → ModuleTemplate
- title: String
- description: Text
- repoTemplate: String?
- skeletonCode: Text?
- fileName: String?
- language: String?
- order: Int
```

#### **Codespace**
```typescript
- id: UUID
- userId: UUID → User
- name: String
- repoUrl: String
- codespaceUrl: String?
- status: String
- createdAt, updatedAt: DateTime
```

---

## 🎭 User Roles & Permissions

### **STUDENT**
**Can:**
- View assigned courses (no self-enrollment)
- View course modules and lessons
- View assignments in enrolled courses
- Fork assignment templates
- Create/launch codespaces for assignments
- Submit assignments (GitHub repo URL)
- View grades and feedback

**Cannot:**
- Browse course catalog
- Enroll in courses (instructor-assigned only)
- Create courses or modules
- Grade submissions
- Access other students' work

### **INSTRUCTOR**
**Can:**
- Create, edit, delete own courses
- Create modules (custom or from templates)
- Manage course content (lessons, assignments)
- **Assign students to own courses** (core feature)
- Remove students from own courses
- View enrolled students and their progress
- Create reusable module templates
- Grade student submissions
- Provide feedback
- View assignment submissions
- Create GitHub repository templates

**Cannot:**
- Modify other instructors' courses
- Access system-wide admin functions
- Change user roles

### **ADMIN**
**Can:**
- Everything instructors can do
- Manage any course (all instructors)
- Assign students to any course
- View all users
- Update user roles
- Access system-wide analytics
- Moderate content

---

## ✅ Implemented Features

### 🔐 Authentication & Authorization
- ✅ GitHub OAuth login
- ✅ JWT token-based authentication
- ✅ Role-based access control (RBAC)
- ✅ User profile storage
- ✅ GitHub access token storage

### 📚 Course Management
- ✅ Create courses (instructors/admins)
- ✅ List all courses
- ✅ View course details
- ✅ Instructor ownership verification
- ✅ Publish/unpublish courses

### 👥 Enrollment Management (Instructor-Managed)
- ✅ **Assign students to courses** (instructors only)
- ✅ Remove students from courses
- ✅ List enrolled students per course
- ✅ View student enrollment history
- ✅ Search available students for enrollment
- ✅ List unassigned students per course
- ✅ Student sees only assigned courses (no browsing)
- ✅ Frontend UI: ManageEnrollment page
- ✅ Frontend UI: StudentSelectionModal component

### 📖 Module Management
- ✅ Create modules in courses
- ✅ List modules per course
- ✅ Update module details
- ✅ Delete modules
- ✅ Reorder modules (drag-and-drop)
- ✅ Automatic order numbering
- ✅ Module from template support

### 🗂️ Module Templates (Shared Library)
- ✅ Create reusable module templates
- ✅ Public/private visibility control
- ✅ Category organization
- ✅ Template search and filtering
- ✅ Clone templates
- ✅ Template assignments (defaults)
- ✅ Auto-copy assignments when using template
- ✅ Frontend: Module Library page
- ✅ Frontend: "From Library" tab in Add Module

### 📝 Assignment System
- ✅ Create assignments in modules
- ✅ View assignment details
- ✅ Update/delete assignments
- ✅ Set due dates
- ✅ GitHub repository template support
- ✅ **Skeleton code feature** (starter code in assignments)
- ✅ Support for direct code input (skeletonCode field)
- ✅ Submit assignments (students)
- ✅ List submissions per assignment
- ✅ Grade submissions (instructors)
- ✅ Provide feedback
- ✅ View student's all assignments
- ✅ Assignment status tracking (PENDING, SUBMITTED, GRADED)

### 🐙 GitHub Integration
- ✅ List user repositories
- ✅ **Fork assignment templates** (one-click)
- ✅ Create repository from template
- ✅ Get repository content
- ✅ GitHub API service layer
- ✅ Repository URL parsing

### 💻 Codespace Integration
- ✅ List user's codespaces
- ✅ Create codespace from repository
- ✅ **Create codespace for assignment** (one-click)
- ✅ Get existing codespace for assignment
- ✅ Start/stop codespace
- ✅ Delete codespace
- ✅ Codespace status monitoring

### 👤 User Management
- ✅ List all users (admin)
- ✅ Update user roles (admin)
- ✅ List all students (for enrollment)
- ✅ User profile with GitHub data

---

## 🔄 Student Workflow (End-to-End)

### **Complete Assignment Flow:**
```
1. Instructor creates course
2. Instructor creates modules
3. Instructor creates assignment with template repository
4. Instructor assigns students to course
   ↓
5. Student logs in → sees assigned courses
6. Student opens course → views modules → opens assignment
7. Student clicks "Fork Template" → forks instructor's repo to own account
8. Student clicks "Launch Codespace" → creates codespace from forked repo
9. Student codes solution in codespace
10. Student clicks "Submit Assignment" → submits repo URL
    ↓
11. Instructor views submissions
12. Instructor reviews code in student's repo
13. Instructor grades submission + provides feedback
14. Student views grade and feedback
```

---

## 🌐 API Endpoints (22 Total)

### **Authentication**
- `GET /api/auth/github` - Initiate GitHub OAuth
- `GET /api/auth/github/callback` - OAuth callback
- `GET /api/auth/me` - Get current user

### **Courses (3)**
- `POST /api/courses` - Create course
- `GET /api/courses` - List courses
- `GET /api/courses/:id` - Get course details

### **Modules (6)**
- `POST /api/courses/:courseId/modules` - Create module
- `GET /api/courses/:courseId/modules` - List modules
- `GET /api/modules/:id` - Get module
- `PUT /api/modules/:id` - Update module
- `DELETE /api/modules/:id` - Delete module
- `PUT /api/courses/:courseId/modules/reorder` - Reorder modules

### **Module Templates (13)**
- `POST /api/module-templates` - Create template
- `GET /api/module-templates` - List templates
- `GET /api/module-templates/categories` - Get categories
- `GET /api/module-templates/my-templates` - User's templates
- `GET /api/module-templates/:id` - Get template
- `PUT /api/module-templates/:id` - Update template
- `DELETE /api/module-templates/:id` - Delete template
- `POST /api/module-templates/:id/clone` - Clone template
- `POST /api/module-templates/:id/assignments` - Add template assignment
- `GET /api/module-templates/:id/assignments` - List template assignments
- `PUT /api/module-templates/:tid/assignments/:aid` - Update template assignment
- `DELETE /api/module-templates/:tid/assignments/:aid` - Delete template assignment
- `POST /api/courses/:id/modules/from-template` - Create module from template

### **Enrollment (6)**
- `GET /api/students` - List all students
- `GET /api/students/me/courses` - Student's assigned courses
- `GET /api/students/unassigned/:courseId` - Unassigned students
- `GET /api/courses/:courseId/students` - Enrolled students
- `POST /api/courses/:courseId/students` - Assign students
- `DELETE /api/courses/:courseId/students/:studentId` - Remove student

### **Assignments (7)**
- `POST /api/modules/:moduleId/assignments` - Create assignment
- `GET /api/assignments/:id` - Get assignment
- `PUT /api/assignments/:id` - Update assignment
- `POST /api/assignments/:id/submit` - Submit assignment
- `GET /api/assignments/:id/submissions` - List submissions
- `PUT /api/submissions/:id/grade` - Grade submission
- `GET /api/assignments/student/me` - Student's assignments

### **GitHub Integration (3)**
- `POST /api/assignments/:id/fork` - Fork assignment template
- `POST /api/assignments/:id/codespace` - Create codespace for assignment
- `GET /api/assignments/:id/codespace` - Get codespace for assignment

### **Users (2)**
- `GET /api/users` - List users (admin)
- `PUT /api/users/:id/role` - Update role (admin)

### **Codespaces (2)**
- `GET /api/codespaces` - List user's codespaces
- `POST /api/codespaces` - Create codespace

---

## 🎨 Frontend Pages & Routes

### **Public Pages**
- `/login` - GitHub OAuth login page

### **Student Pages**
- `/dashboard` - View assigned courses (no browsing)
- `/courses/:id` - Course details with modules
- `/assignments` - All student's assignments

### **Instructor Pages**
- `/courses` - List all courses
- `/courses/create` - Create new course
- `/courses/:id` - Course details
- `/courses/:courseId/modules` - Manage modules
- `/courses/:courseId/enrollment` - **Manage student enrollment** ✅
- `/module-library` - **Browse/create module templates** ✅

### **Admin Pages**
- `/admin/users` - Manage users
- `/admin/courses` - Manage all courses

---

## 🛠️ Development Setup

### **Prerequisites**
```bash
Node.js >= 18.0.0
npm >= 9.0.0
PostgreSQL >= 14
GitHub OAuth App (Client ID + Secret)
```

### **Installation**
```bash
git clone <repository>
cd codespace-learning-platform
npm install

# Backend setup
cd backend
cp .env.example .env
# Edit .env with your credentials

# Database
npm run migrate
npm run seed

# Start development
cd ..
npm run dev
```

### **Environment Variables**

**Backend (.env):**
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/codespace_lms
JWT_SECRET=your_jwt_secret_min_32_chars
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/github/callback
PORT=3000
FRONTEND_URL=http://localhost:5173
```

**Frontend (.env):**
```env
VITE_API_URL=http://localhost:3000/api
VITE_GITHUB_CLIENT_ID=your_github_client_id
```

---

## 📦 Project Structure

```
codespace-learning-platform/
├── backend/                          # Express API
│   ├── src/
│   │   ├── controllers/              # Request handlers
│   │   ├── services/                 # Business logic
│   │   │   ├── module.service.ts
│   │   │   ├── moduleTemplate.service.ts
│   │   │   ├── templateAssignment.service.ts
│   │   │   ├── enrollment.service.ts
│   │   │   ├── assignment.service.ts
│   │   │   ├── github.service.ts
│   │   │   └── codespace.service.ts
│   │   ├── routes/                   # API routes
│   │   ├── middleware/               # Auth, validation
│   │   └── utils/                    # Helpers
│   ├── prisma/
│   │   ├── schema.prisma             # Database schema
│   │   ├── migrations/               # Database migrations
│   │   └── seed.ts                   # Seed data
│   └── .env                          # Environment config
│
├── frontend/                         # React app
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── CourseDetail.tsx
│   │   │   └── instructor/
│   │   │       ├── ManageEnrollment.tsx  ✅ NEW
│   │   │       ├── ModuleLibrary.tsx     ✅ NEW
│   │   │       └── ManageModules.tsx
│   │   ├── components/
│   │   │   ├── enrollment/
│   │   │   │   └── StudentSelectionModal.tsx  ✅ NEW
│   │   │   └── Layout.tsx
│   │   ├── services/                 # API calls
│   │   ├── hooks/                    # React hooks
│   │   └── utils/                    # Helpers
│   └── .env
│
├── shared/                           # Shared types
│   └── src/
│       └── types/
│
├── docs/                             # Documentation
│   ├── INDEX.md                      # Doc index
│   ├── setup/
│   │   ├── SETUP.md
│   │   └── ROLES.md
│   ├── development/
│   │   ├── API_REFERENCE.md
│   │   ├── CORE_FUNCTIONALITY.md
│   │   └── TESTING.md
│   ├── features/
│   │   ├── ENROLLMENT.md
│   │   ├── MODULE_TEMPLATES.md
│   │   └── SKELETON_CODE.md
│   └── history/
│       ├── FINAL_SUMMARY.md
│       └── FIXES.md
│
└── package.json                      # Root workspace
```

---

## 🚦 Current Status

### ✅ **Production Ready**
- Authentication & authorization
- Course management
- **Instructor-managed enrollment**
- Module CRUD with reordering
- **Module templates library**
- Assignment system with skeleton code
- GitHub repository forking
- Codespace integration
- Grading & feedback

### 🔨 **Not Yet Implemented**
- Lesson management (CRUD)
- Student progress tracking
- Course analytics dashboard
- Notifications system
- Discussion forums
- Quizzes/tests
- Certificates
- Bulk CSV enrollment
- Template sync (checkbox exists, logic not implemented)

---

## 🎯 Use Cases

### **Use Case 1: Standard Course Offering**
**Scenario:** University offers "Web Development 101" every semester  
**Solution:**
1. Instructor creates "Web Dev 101" module template (public)
2. Creates template assignments with skeleton code
3. Each semester: Create new course → Add module from library
4. Assign enrolled students → Students automatically get all assignments

### **Use Case 2: Coding Assignment**
**Scenario:** Student needs to build a React app  
**Solution:**
1. Instructor creates assignment with GitHub template repo
2. Student forks template → launches codespace
3. Student codes in browser-based VS Code
4. Student submits repo URL
5. Instructor reviews code → grades

### **Use Case 3: Department-Wide Standards**
**Scenario:** CS department wants consistent "Git Basics" module  
**Solution:**
1. Admin creates private "Git Basics" template
2. All CS instructors can add to their courses
3. One update applies to all future uses

---

## 🔐 Security Features

- ✅ JWT token authentication (httpOnly cookies)
- ✅ Role-based access control middleware
- ✅ Course ownership verification
- ✅ GitHub OAuth integration
- ✅ Input validation and sanitization
- ✅ SQL injection protection (Prisma ORM)
- ✅ Rate limiting (configurable)
- ✅ CORS protection
- ✅ Secure token storage

---

## 📚 Documentation

All documentation is organized in `/docs/`:

- **Setup:** Installation and configuration
- **Development:** API reference, testing, core functionality
- **Features:** Detailed guides for enrollment, templates, skeleton code
- **History:** Implementation summaries, changelogs, fixes
- **Deployment:** Production deployment guides

See `docs/INDEX.md` for complete documentation index.

---

## 🧪 Testing

### **Backend**
```bash
cd backend
npm test                    # Run all tests
npm run test:watch          # Watch mode
npm run test:coverage       # Coverage report
```

### **Frontend**
```bash
cd frontend
npm test                    # Run all tests
```

### **Manual Testing**
See `docs/features/MODULE_TEMPLATES_TESTING.md` for API testing scripts.

---

## 🚀 Deployment

### **Production Build**
```bash
npm run build               # Build all workspaces
cd backend
npm start                   # Start production server
```

### **Environment**
- Set `NODE_ENV=production`
- Use strong `JWT_SECRET`
- Configure PostgreSQL for production
- Set up SSL certificates
- Configure GitHub OAuth production URLs

See `docs/deployment/DEPLOYMENT_GUIDE.md` for detailed instructions.

---

## 📞 Support & Resources

- **Documentation:** `/docs/INDEX.md`
- **API Reference:** `/docs/development/API_REFERENCE.md`
- **Setup Guide:** `/docs/setup/SETUP.md`
- **Instructor Guide:** `/docs/guides/INSTRUCTOR_GUIDE.md`

---

## 🎉 Key Achievements

✅ **22 working API endpoints**  
✅ **Instructor-managed enrollment system**  
✅ **Module templates library with auto-copy**  
✅ **One-click codespace creation**  
✅ **GitHub repository forking**  
✅ **Complete grading workflow**  
✅ **Skeleton code support**  
✅ **Beautiful, functional UI**

---

**Last Updated:** January 11, 2026  
**System Version:** 5.0  
**Status:** ✅ **Production-Ready with Active Development**
