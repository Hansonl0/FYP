# API Endpoints Documentation

## Overview

This document lists all available API endpoints for the Codespace Learning Platform.

**Base URL:** `http://localhost:3000/api`

---

## Authentication

All endpoints require Bearer token authentication unless specified otherwise.

**Header:**
```
Authorization: Bearer <JWT_TOKEN>
```

---

## 📚 Enrollment Management

### Get All Students
**Endpoint:** `GET /students`  
**Auth:** Instructor, Admin  
**Description:** Get all students in the system for enrollment selection

**Response:**
```json
{
  "students": [
    {
      "id": "uuid",
      "name": "John Doe",
      "username": "johndoe",
      "email": "john@example.com",
      "avatarUrl": "https://...",
      "enrolledCoursesCount": 3
    }
  ]
}
```

---

### Get Student's Assigned Courses
**Endpoint:** `GET /students/me/courses`  
**Auth:** Any authenticated user  
**Description:** Get courses assigned to the current student

**Response:**
```json
{
  "courses": [
    {
      "id": "uuid",
      "title": "Introduction to JavaScript",
      "description": "Learn JS fundamentals",
      "instructor": {
        "name": "Dr. Smith",
        "username": "drsmith",
        "email": "smith@example.com",
        "avatarUrl": "https://..."
      },
      "enrolledAt": "2025-01-15T10:00:00Z",
      "totalModules": 6
    }
  ]
}
```

---

### Get Unassigned Students for Course
**Endpoint:** `GET /students/unassigned/:courseId`  
**Auth:** Instructor (own course), Admin  
**Description:** Get students not enrolled in a specific course

**Response:**
```json
{
  "students": [
    {
      "id": "uuid",
      "name": "Jane Smith",
      "username": "janesmith",
      "email": "jane@example.com",
      "avatarUrl": "https://..."
    }
  ]
}
```

---

### Get Enrolled Students in Course
**Endpoint:** `GET /courses/:courseId/students`  
**Auth:** Instructor (own course), Admin  
**Description:** Get all students enrolled in a course

**Response:**
```json
{
  "students": [
    {
      "id": "uuid",
      "name": "John Doe",
      "username": "johndoe",
      "email": "john@example.com",
      "avatarUrl": "https://...",
      "enrolledAt": "2025-01-10T09:00:00Z"
    }
  ],
  "totalStudents": 15
}
```

---

### Assign Students to Course
**Endpoint:** `POST /courses/:courseId/students`  
**Auth:** Instructor (own course), Admin  
**Description:** Assign one or more students to a course

**Request:**
```json
{
  "studentIds": ["uuid1", "uuid2", "uuid3"]
}
```

**Response:**
```json
{
  "success": true,
  "enrolled": [
    {
      "studentId": "uuid1",
      "studentName": "John Doe",
      "studentUsername": "johndoe",
      "enrolledAt": "2025-01-15T10:30:00Z"
    }
  ],
  "alreadyEnrolled": ["uuid2"],
  "errors": []
}
```

---

### Remove Student from Course
**Endpoint:** `DELETE /courses/:courseId/students/:studentId`  
**Auth:** Instructor (own course), Admin  
**Description:** Remove a student from a course

**Response:**
```json
{
  "success": true,
  "message": "Student removed from course"
}
```

---

## 📝 Assignment Management

### Create Assignment
**Endpoint:** `POST /modules/:moduleId/assignments`  
**Auth:** Instructor (own course), Admin  
**Description:** Create a new assignment in a module

**Request:**
```json
{
  "title": "Build a TODO App",
  "description": "Create a fully functional TODO application using React",
  "dueDate": "2025-02-15T23:59:59Z",
  "repoTemplate": "https://github.com/instructor/todo-app-template"
}
```

**Response:**
```json
{
  "assignment": {
    "id": "uuid",
    "title": "Build a TODO App",
    "description": "Create a fully functional TODO application using React",
    "dueDate": "2025-02-15T23:59:59Z",
    "repoTemplate": "https://github.com/instructor/todo-app-template",
    "moduleId": "uuid",
    "module": {
      "id": "uuid",
      "title": "Module 3: React Basics",
      "course": {
        "id": "uuid",
        "title": "Web Development Bootcamp",
        "instructorId": "uuid"
      }
    },
    "createdAt": "2025-01-15T10:00:00Z",
    "updatedAt": "2025-01-15T10:00:00Z"
  }
}
```

---

### Get Assignment Details
**Endpoint:** `GET /assignments/:id`  
**Auth:** Any authenticated user  
**Description:** Get assignment details including submissions (for instructors)

**Response:**
```json
{
  "assignment": {
    "id": "uuid",
    "title": "Build a TODO App",
    "description": "Create a fully functional TODO application",
    "dueDate": "2025-02-15T23:59:59Z",
    "repoTemplate": "https://github.com/instructor/todo-app-template",
    "module": {
      "id": "uuid",
      "title": "Module 3: React Basics",
      "course": {
        "id": "uuid",
        "title": "Web Development Bootcamp",
        "instructor": {
          "id": "uuid",
          "name": "Dr. Smith",
          "username": "drsmith"
        }
      }
    },
    "submissions": [
      {
        "id": "uuid",
        "studentId": "uuid",
        "student": {
          "id": "uuid",
          "name": "John Doe",
          "username": "johndoe",
          "email": "john@example.com",
          "avatarUrl": "https://..."
        },
        "repoUrl": "https://github.com/johndoe/todo-app",
        "status": "SUBMITTED",
        "grade": null,
        "feedback": null,
        "submittedAt": "2025-02-10T14:30:00Z",
        "gradedAt": null
      }
    ]
  }
}
```

---

### Update Assignment
**Endpoint:** `PUT /assignments/:id`  
**Auth:** Instructor (own course), Admin  
**Description:** Update assignment details

**Request:**
```json
{
  "title": "Build an Advanced TODO App",
  "description": "Updated description",
  "dueDate": "2025-02-20T23:59:59Z",
  "repoTemplate": "https://github.com/instructor/todo-app-v2"
}
```

**Response:**
```json
{
  "assignment": {
    "id": "uuid",
    "title": "Build an Advanced TODO App",
    "description": "Updated description",
    "dueDate": "2025-02-20T23:59:59Z",
    "repoTemplate": "https://github.com/instructor/todo-app-v2",
    "updatedAt": "2025-01-16T10:00:00Z"
  }
}
```

---

### Submit Assignment
**Endpoint:** `POST /assignments/:id/submit`  
**Auth:** Student  
**Description:** Submit an assignment with GitHub repository URL

**Request:**
```json
{
  "repoUrl": "https://github.com/johndoe/my-todo-app"
}
```

**Response:**
```json
{
  "success": true,
  "submission": {
    "id": "uuid",
    "assignmentId": "uuid",
    "assignment": {
      "id": "uuid",
      "title": "Build a TODO App"
    },
    "studentId": "uuid",
    "repoUrl": "https://github.com/johndoe/my-todo-app",
    "status": "SUBMITTED",
    "submittedAt": "2025-02-10T14:30:00Z"
  },
  "message": "Assignment submitted successfully"
}
```

---

### Get Assignment Submissions
**Endpoint:** `GET /assignments/:id/submissions`  
**Auth:** Instructor (own course), Admin  
**Description:** Get all submissions for an assignment

**Response:**
```json
{
  "submissions": [
    {
      "id": "uuid",
      "assignmentId": "uuid",
      "studentId": "uuid",
      "student": {
        "id": "uuid",
        "name": "John Doe",
        "username": "johndoe",
        "email": "john@example.com",
        "avatarUrl": "https://..."
      },
      "repoUrl": "https://github.com/johndoe/todo-app",
      "status": "SUBMITTED",
      "grade": null,
      "feedback": null,
      "submittedAt": "2025-02-10T14:30:00Z",
      "gradedAt": null,
      "createdAt": "2025-02-10T14:30:00Z",
      "updatedAt": "2025-02-10T14:30:00Z"
    }
  ]
}
```

---

### Grade Submission
**Endpoint:** `PUT /submissions/:id/grade`  
**Auth:** Instructor (own course), Admin  
**Description:** Grade a student's submission

**Request:**
```json
{
  "grade": 95.5,
  "feedback": "Excellent work! The TODO app is well-structured and fully functional. Consider adding unit tests next time."
}
```

**Response:**
```json
{
  "success": true,
  "submission": {
    "id": "uuid",
    "assignmentId": "uuid",
    "assignment": {
      "id": "uuid",
      "title": "Build a TODO App"
    },
    "studentId": "uuid",
    "student": {
      "id": "uuid",
      "name": "John Doe",
      "username": "johndoe"
    },
    "grade": 95.5,
    "feedback": "Excellent work! ...",
    "status": "GRADED",
    "gradedAt": "2025-02-12T10:00:00Z"
  },
  "message": "Submission graded successfully"
}
```

---

### Get Student's Assignments
**Endpoint:** `GET /assignments/student/me`  
**Auth:** Student  
**Description:** Get all assignments for the current student across all enrolled courses

**Response:**
```json
{
  "assignments": [
    {
      "assignment": {
        "id": "uuid",
        "title": "Build a TODO App",
        "description": "Create a fully functional TODO application",
        "dueDate": "2025-02-15T23:59:59Z",
        "module": {
          "id": "uuid",
          "title": "Module 3: React Basics",
          "course": {
            "id": "uuid",
            "title": "Web Development Bootcamp"
          }
        }
      },
      "submission": {
        "id": "uuid",
        "repoUrl": "https://github.com/johndoe/todo-app",
        "status": "GRADED",
        "grade": 95.5,
        "feedback": "Excellent work!",
        "submittedAt": "2025-02-10T14:30:00Z",
        "gradedAt": "2025-02-12T10:00:00Z"
      }
    }
  ]
}
```

---

## 🎓 Courses (Existing)

### Create Course
**Endpoint:** `POST /courses`  
**Auth:** Instructor, Admin

### Get All Courses
**Endpoint:** `GET /courses`  
**Auth:** Any authenticated user

### Get Course Details
**Endpoint:** `GET /courses/:id`  
**Auth:** Any authenticated user

---

## 👤 Users (Existing)

### Get All Users
**Endpoint:** `GET /users`  
**Auth:** Admin

### Update User Role
**Endpoint:** `PUT /users/:id/role`  
**Auth:** Admin

---

## 💻 Codespaces (Existing)

### List User's Codespaces
**Endpoint:** `GET /codespaces`  
**Auth:** Any authenticated user

### Create Codespace
**Endpoint:** `POST /codespaces`  
**Auth:** Any authenticated user

---

## Error Responses

All endpoints may return these error responses:

### 400 Bad Request
```json
{
  "error": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "error": "Forbidden: Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error message"
}
```

---

## Assignment Status Enum

- `PENDING` - Assignment created but not submitted
- `SUBMITTED` - Student has submitted the assignment
- `GRADED` - Instructor has graded the submission

---

## User Role Enum

- `STUDENT` - Can view assigned courses and submit assignments
- `INSTRUCTOR` - Can create courses, assign students, grade assignments
- `ADMIN` - Full system access

---

## Testing with Thunder Client / Postman

### Step 1: Get JWT Token
1. Sign in via GitHub OAuth at `/api/auth/github`
2. Get your token from `/api/auth/me`
3. Use token in Authorization header for all requests

### Step 2: Test Enrollment Flow (as Instructor)
1. `GET /api/students` - Get list of students
2. `POST /api/courses/:courseId/students` - Assign students to your course
3. `GET /api/courses/:courseId/students` - Verify enrollment

### Step 3: Test Assignment Flow (as Instructor)
1. Create a module first (module endpoint needed)
2. `POST /api/modules/:moduleId/assignments` - Create assignment
3. `GET /api/assignments/:id` - View assignment details

### Step 4: Test Student Flow
1. `GET /api/students/me/courses` - View assigned courses
2. `GET /api/assignments/student/me` - View all assignments
3. `POST /api/assignments/:id/submit` - Submit assignment

### Step 5: Test Grading Flow (as Instructor)
1. `GET /api/assignments/:id/submissions` - View submissions
2. `PUT /api/submissions/:id/grade` - Grade a submission

---

## Next Steps

To fully implement the assignment workflow with codespace integration:

1. ✅ Enrollment system - **COMPLETE**
2. ✅ Assignment CRUD - **COMPLETE**
3. ✅ Submit assignment - **COMPLETE**
4. ✅ Grade assignment - **COMPLETE**
5. 🔨 Module CRUD endpoints (needed for creating assignments)
6. 🔨 Codespace creation from assignment template
7. 🔨 Fork repository skeleton for students
8. 🔨 Link codespace to assignment submission
