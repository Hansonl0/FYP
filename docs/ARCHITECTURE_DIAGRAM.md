# System Architecture Diagram

**Codespace Learning Platform - Visual Architecture**

---

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           USER BROWSER                               │
│                         (http://localhost:5173)                      │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                │ HTTP/HTTPS
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      FRONTEND (React + Vite)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────────┐   │
│  │   Pages      │  │  Components  │  │  Services (API Calls)  │   │
│  ├──────────────┤  ├──────────────┤  ├────────────────────────┤   │
│  │ Dashboard    │  │ Layout       │  │ courseApi.ts           │   │
│  │ Courses      │  │ CourseCard   │  │ enrollmentApi.ts       │   │
│  │ Enrollment   │  │ StudentModal │  │ assignmentApi.ts       │   │
│  │ ModuleLibrary│  │ etc.         │  │ githubApi.ts           │   │
│  └──────────────┘  └──────────────┘  └────────────────────────┘   │
│                                                                       │
│  Material-UI (MUI) v5 | React Router | TypeScript | Axios           │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                │ REST API
                                │ (JSON over HTTP)
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                   BACKEND API (Express.js)                           │
│                    (http://localhost:3000/api)                       │
│                                                                       │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                    MIDDLEWARE LAYER                         │    │
│  ├─────────────┬──────────────┬──────────────┬────────────────┤    │
│  │ Auth (JWT)  │ CORS         │ Body Parser  │ Error Handler  │    │
│  └─────────────┴──────────────┴──────────────┴────────────────┘    │
│                                                                       │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                      ROUTES LAYER                           │    │
│  ├──────────────┬──────────────┬──────────────┬───────────────┤    │
│  │ auth.routes  │ course.routes│ module.routes│ enrollment... │    │
│  │ assignment..  │ github.routes│ codespace... │ user.routes   │    │
│  └──────────────┴──────────────┴──────────────┴───────────────┘    │
│                                                                       │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                    CONTROLLERS LAYER                        │    │
│  ├──────────────┬──────────────┬──────────────┬───────────────┤    │
│  │ authCtrl     │ courseCtrl   │ moduleCtrl   │ enrollmentCtrl│    │
│  │ assignmentCtrl│ githubCtrl  │ codespaceCtrl│ userCtrl      │    │
│  └──────────────┴──────────────┴──────────────┴───────────────┘    │
│                                                                       │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                     SERVICES LAYER                          │    │
│  ├──────────────┬──────────────┬──────────────┬───────────────┤    │
│  │ module       │ enrollment   │ assignment   │ github        │    │
│  │ .service.ts  │ .service.ts  │ .service.ts  │ .service.ts   │    │
│  ├──────────────┼──────────────┼──────────────┼───────────────┤    │
│  │ codespace    │ moduleTemplate│templateAssign│ prisma client │    │
│  │ .service.ts  │ .service.ts  │ .service.ts  │ (ORM)         │    │
│  └──────────────┴──────────────┴──────────────┴───────────────┘    │
│                                                                       │
│  TypeScript | Express | Prisma ORM | Passport (OAuth)               │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                │ SQL Queries (via Prisma)
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      DATABASE (PostgreSQL)                           │
│                         (localhost:5432)                             │
│                                                                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────────┐     │
│  │   User   │  │  Course  │  │  Module  │  │ ModuleTemplate │     │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬───────────┘     │
│       │             │             │             │                    │
│  ┌────┴─────┐  ┌────┴──────────┐ │        ┌────┴────────────┐     │
│  │Enrollment│  │  Assignment    │ │        │TemplateAssign   │     │
│  └──────────┘  └────┬───────────┘ │        └─────────────────┘     │
│                     │               │                                │
│              ┌──────┴──────┐  ┌────┴─────┐                         │
│              │  Submission │  │ Codespace│                         │
│              └─────────────┘  └──────────┘                         │
│                                                                       │
│  9 Tables | Relational Model | Prisma Schema                        │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
        ┌───────────────────────┴──────────────────────┐
        │                                               │
        ▼                                               ▼
┌─────────────────────┐                   ┌─────────────────────────┐
│   GITHUB API        │                   │   EXTERNAL STORAGE      │
│   (api.github.com)  │                   │   (Optional)            │
│                     │                   │                         │
│ ┌─────────────────┐ │                   │ ┌─────────────────────┐ │
│ │ OAuth           │ │                   │ │ File Uploads        │ │
│ │ Repositories    │ │                   │ │ (S3, Azure, etc.)   │ │
│ │ Codespaces      │ │                   │ └─────────────────────┘ │
│ │ User Info       │ │                   └─────────────────────────┘
│ └─────────────────┘ │
└─────────────────────┘
```

---

## 🔄 Data Flow: Student Assignment Submission

```
┌──────────┐
│ STUDENT  │
└────┬─────┘
     │ 1. Login with GitHub
     ▼
┌────────────────┐
│  GitHub OAuth  │
└────┬───────────┘
     │ 2. Return JWT token
     ▼
┌────────────────────┐
│  Frontend: View    │
│  Assigned Courses  │
└────┬───────────────┘
     │ 3. GET /api/students/me/courses
     ▼
┌────────────────────┐
│  Backend: Fetch    │
│  Enrollments       │
└────┬───────────────┘
     │ 4. Query CourseEnrollment table
     ▼
┌────────────────────┐
│  Database: Return  │
│  Enrolled Courses  │
└────┬───────────────┘
     │ 5. Display courses
     ▼
┌────────────────────┐
│  Student: Open     │
│  Assignment        │
└────┬───────────────┘
     │ 6. Click "Fork Template"
     ▼
┌────────────────────┐
│  POST /api/        │
│  assignments/:id/  │
│  fork              │
└────┬───────────────┘
     │ 7. GitHub API: Fork repo
     ▼
┌────────────────────┐
│  GitHub: Create    │
│  Fork in Student   │
│  Account           │
└────┬───────────────┘
     │ 8. Return fork URL
     ▼
┌────────────────────┐
│  Student: Click    │
│  "Launch Codespace"│
└────┬───────────────┘
     │ 9. POST /api/assignments/:id/codespace
     ▼
┌────────────────────┐
│  Backend: Create   │
│  Codespace via API │
└────┬───────────────┘
     │ 10. GitHub API: Create codespace
     ▼
┌────────────────────┐
│  GitHub: Return    │
│  Codespace URL     │
└────┬───────────────┘
     │ 11. Student codes in browser
     ▼
┌────────────────────┐
│  Student: Submit   │
│  Assignment        │
└────┬───────────────┘
     │ 12. POST /api/assignments/:id/submit
     ▼
┌────────────────────┐
│  Backend: Create   │
│  Submission        │
└────┬───────────────┘
     │ 13. INSERT AssignmentSubmission
     ▼
┌────────────────────┐
│  Database: Save    │
│  Submission Record │
└────┬───────────────┘
     │ 14. Notify instructor (future)
     ▼
┌────────────────────┐
│  INSTRUCTOR: View  │
│  & Grade           │
└────────────────────┘
```

---

## 👥 User Role Interaction Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                           SYSTEM                                 │
│                                                                   │
│   ┌───────────┐         ┌──────────┐         ┌──────────┐      │
│   │  STUDENT  │         │INSTRUCTOR│         │  ADMIN   │      │
│   └─────┬─────┘         └────┬─────┘         └────┬─────┘      │
│         │                    │                     │            │
│         │ View Assigned      │ Create Courses      │ All Access │
│         │ Courses            │ Create Modules      │ Manage     │
│         │                    │ Assign Students ────┼──> Users   │
│         │ Submit             │ Grade Submissions   │ All Courses│
│         │ Assignments        │ Create Templates    │ System     │
│         │                    │                     │ Settings   │
│         │ Fork Templates     │ View All Students   │            │
│         │ Launch Codespaces  │ Manage Enrollment   │            │
│         │                    │                     │            │
│         │ View Grades        │ View Analytics      │ Analytics  │
│         └────────────────────┴─────────────────────┴───────────>│
│                                                                   │
│         Database (Shared State)                                  │
│         - Users, Courses, Enrollments, Assignments, etc.        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 Database Entity Relationship Diagram

```
┌──────────────┐                ┌──────────────┐
│     User     │                │    Course    │
├──────────────┤                ├──────────────┤
│ id (PK)      │                │ id (PK)      │
│ githubId     │                │ title        │
│ email        │◄──────────────┤│ instructorId │
│ username     │  Instructs    ││ (FK → User)  │
│ role         │                │ published    │
└──────┬───────┘                └──────┬───────┘
       │                               │
       │ Enrolls                       │ Has
       │                               │
       ▼                               ▼
┌──────────────────┐          ┌──────────────┐
│ CourseEnrollment │          │    Module    │
├──────────────────┤          ├──────────────┤
│ id (PK)          │          │ id (PK)      │
│ courseId (FK)    │          │ courseId (FK)│
│ studentId (FK)   │          │ title        │
│ enrolledAt       │          │ order        │
└──────────────────┘          │ templateId   │◄────┐
                              └──────┬───────┘     │
                                     │             │
                                     │ Has         │ Uses
                                     │             │
                                     ▼             │
                              ┌──────────────┐     │
                              │  Assignment  │     │
                              ├──────────────┤     │
                              │ id (PK)      │     │
                              │ moduleId (FK)│     │
                              │ title        │     │
                              │ repoTemplate │     │
                              │ skeletonCode │     │
                              └──────┬───────┘     │
                                     │             │
                                     │ Submitted   │
                                     │             │
                                     ▼             │
                        ┌─────────────────────┐   │
                        │AssignmentSubmission │   │
                        ├─────────────────────┤   │
                        │ id (PK)             │   │
                        │ assignmentId (FK)   │   │
                        │ studentId (FK)      │   │
                        │ repoUrl             │   │
                        │ grade               │   │
                        │ status              │   │
                        └─────────────────────┘   │
                                                  │
┌──────────────────┐                             │
│ ModuleTemplate   │─────────────────────────────┘
├──────────────────┤    Creates
│ id (PK)          │
│ title            │
│ category         │
│ isPublic         │
│ createdById (FK) │
└────────┬─────────┘
         │
         │ Has
         │
         ▼
┌────────────────────┐
│TemplateAssignment │
├────────────────────┤
│ id (PK)            │
│ templateId (FK)    │
│ title              │
│ description        │
│ skeletonCode       │
└────────────────────┘

Legend:
PK = Primary Key
FK = Foreign Key
──> = One-to-Many Relationship
```

---

## 🔐 Authentication Flow

```
┌────────┐
│ User   │
└───┬────┘
    │ 1. Click "Login with GitHub"
    ▼
┌─────────────────┐
│ Frontend        │
│ Redirect to:    │
│ /api/auth/github│
└───┬─────────────┘
    │ 2. HTTP Redirect
    ▼
┌─────────────────┐
│ Backend         │
│ Passport OAuth  │
└───┬─────────────┘
    │ 3. Redirect to GitHub
    ▼
┌─────────────────┐
│ GitHub OAuth    │
│ Login Page      │
└───┬─────────────┘
    │ 4. User authorizes
    ▼
┌─────────────────┐
│ GitHub          │
│ Callback URL:   │
│ /api/auth/      │
│ github/callback │
└───┬─────────────┘
    │ 5. OAuth code
    ▼
┌─────────────────┐
│ Backend         │
│ Exchange code   │
│ for token       │
└───┬─────────────┘
    │ 6. Create/Update User in DB
    ▼
┌─────────────────┐
│ Database        │
│ User Record     │
└───┬─────────────┘
    │ 7. Generate JWT
    ▼
┌─────────────────┐
│ Backend         │
│ Sign JWT Token  │
└───┬─────────────┘
    │ 8. Set HTTP-only cookie
    ▼
┌─────────────────┐
│ Frontend        │
│ Redirect to     │
│ Dashboard       │
└───┬─────────────┘
    │ 9. All future requests include JWT
    ▼
┌─────────────────┐
│ Protected API   │
│ Routes          │
└─────────────────┘
```

---

## 🎓 Key Architecture Principles

### 1. **Separation of Concerns**
- Frontend handles UI/UX
- Backend handles business logic
- Database handles data persistence

### 2. **RESTful API Design**
- Resources: courses, modules, assignments, etc.
- Standard HTTP methods: GET, POST, PUT, DELETE
- Stateless communication

### 3. **Role-Based Access Control**
- Middleware checks user role before executing actions
- Fine-grained permissions per endpoint

### 4. **Service Layer Pattern**
- Controllers handle HTTP requests
- Services handle business logic
- Clear separation of concerns

### 5. **ORM for Database Access**
- Prisma provides type-safe database queries
- Automatic migrations
- Protection against SQL injection

---

**Last Updated:** January 11, 2026  
**Architecture Version:** 1.0
