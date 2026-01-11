# Core Functionality Requirements

## Platform Model: Instructor-Managed Enrollment

This platform follows a **traditional higher education model** where:
- **Instructors/Tutors** create courses and manage student enrollment
- **Students** are assigned to courses by instructors (not self-enrollment)
- Students focus on completing assignments and tracking their progress
- Course curriculum is pre-planned by instructors (modules, lessons, assignments)

This differs from self-service MOOCs where students browse and enroll themselves.

---

## 1. Authentication & User Management

### ✅ Already Implemented
- [x] GitHub OAuth login
- [x] JWT token-based authentication
- [x] User profile storage
- [x] Role-based access control (STUDENT, INSTRUCTOR, ADMIN)

### 🔨 To Implement
- [ ] User profile editing (name, bio, avatar)
- [ ] Password reset/recovery (if adding email/password auth)
- [ ] User dashboard with personal stats
- [ ] Admin user management interface

---

## 2. Course Management

### ✅ Already Implemented
- [x] Create courses (instructor/admin)
- [x] View all published courses
- [x] Course basic info (title, description, instructor)

### 🔨 To Implement
#### Instructor Features:
- [ ] Edit course details
- [ ] Delete courses
- [ ] Publish/unpublish courses
- [ ] **Assign students to courses** (instructor-managed enrollment)
- [ ] **Bulk enroll students** (CSV upload, manual selection)
- [ ] **Remove students from courses**
- [ ] View enrolled students with progress
- [ ] Course analytics (enrollment, completion rates)

#### Student Features:
- [ ] View assigned courses (no self-enrollment)
- [ ] Track course progress
- [ ] View course materials and assignments

---

## 3. Module Management

### 🔨 To Implement
#### Instructor Features:
- [ ] Create modules within courses
- [ ] Edit/delete modules
- [ ] Reorder modules
- [ ] Set module prerequisites

#### Student Features:
- [ ] View course modules in order
- [ ] Track module completion
- [ ] Navigate between modules

---

## 4. Lesson Management

### 🔨 To Implement
#### Instructor Features:
- [ ] Create lessons within modules
- [ ] Edit/delete lessons
- [ ] Rich text editor for lesson content
- [ ] Add multimedia (videos, images, code snippets)
- [ ] Reorder lessons
- [ ] Mark lessons as required/optional

#### Student Features:
- [ ] View lesson content
- [ ] Mark lessons as complete
- [ ] Take notes on lessons
- [ ] Bookmark lessons

---

## 5. Assignment Management

### ✅ Already Implemented (Backend)
- [x] Basic assignment routes

### 🔨 To Implement
#### Instructor Features:
- [ ] Create assignments
- [ ] Edit/delete assignments
- [ ] Set due dates
- [ ] Link GitHub repository templates
- [ ] View all submissions
- [ ] Grade submissions
- [ ] Provide feedback
- [ ] Auto-grading with test cases (advanced)
- [ ] Plagiarism detection (advanced)

#### Student Features:
- [ ] View assignments
- [ ] Submit assignments (GitHub repo link)
- [ ] View grades and feedback
- [ ] Resubmit assignments
- [ ] Track submission status (pending, submitted, graded)
- [ ] View due dates and reminders

---

## 6. GitHub Codespace Integration

### ✅ Already Implemented (Backend Services)
- [x] List user's codespaces
- [x] Create codespace
- [x] Start/stop codespace
- [x] Delete codespace

### 🔨 To Implement
#### Core Features:
- [ ] Create codespace from course template
- [ ] Create codespace from assignment template
- [ ] One-click codespace launch for assignments
- [ ] Embedded codespace viewer (iframe)
- [ ] Codespace status monitoring
- [ ] Auto-shutdown inactive codespaces

#### Integration Features:
- [ ] Link codespace to specific assignment
- [ ] Auto-fork assignment repository
- [ ] Submit assignment directly from codespace
- [ ] Pre-configured development environments per course
- [ ] Codespace templates library

---

## 7. GitHub Repository Integration

### ✅ Already Implemented (Backend Services)
- [x] Get user repositories
- [x] Create repo from template
- [x] Fork repository
- [x] Get repository content

### 🔨 To Implement
- [ ] Assignment repository creation
- [ ] Auto-setup starter code
- [ ] Repository submission validation
- [ ] Pull student code for grading
- [ ] Branch management for assignments
- [ ] CI/CD integration for auto-testing

---

## 8. Grading & Feedback

### 🔨 To Implement
#### Instructor Features:
- [ ] Grade assignment submissions
- [ ] Rubric-based grading
- [ ] Provide written feedback
- [ ] Inline code comments
- [ ] Batch grading
- [ ] Grade export (CSV)
- [ ] Grading analytics

#### Student Features:
- [ ] View grades
- [ ] View feedback and comments
- [ ] Grade history
- [ ] Overall course grade calculation
- [ ] Request grade review

---

## 9. Progress Tracking & Analytics

### 🔨 To Implement
#### Student Features:
- [ ] Personal dashboard with progress
- [ ] Course completion percentage
- [ ] Upcoming deadlines
- [ ] Recent activity
- [ ] Achievements/badges

#### Instructor Features:
- [ ] Course analytics dashboard
- [ ] Student progress tracking
- [ ] Engagement metrics
- [ ] Assignment submission rates
- [ ] Grade distribution
- [ ] At-risk student identification

#### Admin Features:
- [ ] Platform-wide analytics
- [ ] User statistics
- [ ] Course performance metrics
- [ ] System usage reports

---

## 10. Communication & Collaboration

### 🔨 To Implement
- [ ] Course announcements
- [ ] Discussion forums per course
- [ ] Direct messaging (instructor-student)
- [ ] Q&A for lessons
- [ ] Comments on assignments
- [ ] Notifications system
- [ ] Email notifications

---

## 11. Content Library & Resources

### 🔨 To Implement
- [ ] File upload/download
- [ ] Resource library per course
- [ ] Code snippet sharing
- [ ] External link management
- [ ] Video hosting/embedding
- [ ] Downloadable materials

---

## 12. Admin Panel

### ✅ Already Implemented
- [x] List all users
- [x] Update user roles

### 🔨 To Implement
- [ ] Dashboard with platform statistics
- [ ] User management (ban, delete)
- [ ] Course approval/moderation
- [ ] System settings
- [ ] Audit logs
- [ ] Backup/restore functionality

---

## 13. Student Management (Instructor-Led)

### 🔨 To Implement
#### Instructor Features:
- [ ] **View all registered students in the system**
- [ ] **Assign individual students to courses**
- [ ] **Bulk assign students to courses** (CSV upload)
- [ ] **Remove students from courses**
- [ ] **Transfer students between courses**
- [ ] Search and filter students (by name, email, status)
- [ ] View student enrollment history
- [ ] Send enrollment notifications to students

#### Student Features:
- [ ] View assigned courses automatically
- [ ] Accept/acknowledge course assignment
- [ ] Cannot self-enroll or unenroll (managed by instructor)

---

## 14. Course Discovery (Instructor Only)

### 🔨 To Implement
#### For Instructors/Admins:
- [ ] Browse all courses in the system
- [ ] Search courses by title, instructor, topic
- [ ] Filter courses (by department, semester, year)
- [ ] View course details and enrolled students

#### For Students:
- [ ] View only assigned courses (no course browsing/discovery)
- [ ] Dashboard shows "My Courses" (assigned by instructor)
- [ ] No course catalog or search functionality for students

---

## 15. Testing & Quizzes (Optional but Valuable)

### 🔨 To Implement
- [ ] Create quizzes/tests
- [ ] Multiple choice questions
- [ ] Code challenges
- [ ] Auto-grading
- [ ] Time limits
- [ ] Quiz analytics
- [ ] Practice mode

---

## 16. Certificates & Achievements (Optional)

### 🔨 To Implement
- [ ] Course completion certificates
- [ ] Achievement badges
- [ ] Skill tracking
- [ ] Certificate verification
- [ ] Portfolio/transcript

---

## Priority Implementation Order

### **Phase 1: Core Learning Flow** (Essential)
1. ✅ Course creation
2. **Student enrollment management** (instructor assigns students)
3. Module management
4. Lesson management
5. Progress tracking (basic)

### **Phase 2: Assignment System** (Essential)
6. Assignment creation
7. Assignment submission
8. Grading system
9. Feedback system

### **Phase 3: Codespace Integration** (Core Differentiator)
10. Codespace creation from templates
11. Assignment-codespace linking
12. One-click launch
13. Submission from codespace

### **Phase 4: Enhanced Experience**
14. Student dashboard
15. Instructor analytics
16. Notifications
17. Search & filtering

### **Phase 5: Advanced Features**
18. Discussion forums
19. Quizzes
20. Certificates
21. Advanced analytics

---

## Technical Requirements

### Backend (API Endpoints Needed)
```
Courses:
  ✅ POST /api/courses - Create course
  ✅ GET /api/courses - List courses
  ✅ GET /api/courses/:id - Get course
  🔨 PUT /api/courses/:id - Update course
  🔨 DELETE /api/courses/:id - Delete course

Enrollment (Instructor-Managed):
  🔨 POST /api/courses/:id/students - Assign student(s) to course (instructor only)
  🔨 DELETE /api/courses/:id/students/:studentId - Remove student from course
  🔨 GET /api/courses/:id/students - List enrolled students
  🔨 POST /api/courses/:id/students/bulk - Bulk assign students (CSV)
  🔨 GET /api/students - List all students (for assignment)
  🔨 GET /api/students/unassigned/:courseId - List students not in course

Modules:
  🔨 POST /api/courses/:id/modules - Create module
  🔨 GET /api/courses/:id/modules - List modules
  🔨 PUT /api/modules/:id - Update module
  🔨 DELETE /api/modules/:id - Delete module

Lessons:
  🔨 POST /api/modules/:id/lessons - Create lesson
  🔨 GET /api/modules/:id/lessons - List lessons
  🔨 GET /api/lessons/:id - Get lesson
  🔨 PUT /api/lessons/:id - Update lesson
  🔨 DELETE /api/lessons/:id - Delete lesson

Assignments:
  🔨 POST /api/modules/:id/assignments - Create assignment
  🔨 GET /api/assignments/:id - Get assignment
  🔨 PUT /api/assignments/:id - Update assignment
  🔨 DELETE /api/assignments/:id - Delete assignment
  🔨 POST /api/assignments/:id/submit - Submit assignment
  🔨 GET /api/assignments/:id/submissions - List submissions
  🔨 PUT /api/submissions/:id/grade - Grade submission

Codespaces:
  ✅ GET /api/codespaces - List codespaces
  ✅ POST /api/codespaces - Create codespace
  🔨 POST /api/codespaces/from-template - Create from template
  🔨 POST /api/assignments/:id/codespace - Create for assignment
  🔨 DELETE /api/codespaces/:id - Delete codespace
  🔨 POST /api/codespaces/:id/start - Start codespace
  🔨 POST /api/codespaces/:id/stop - Stop codespace
```

### Frontend (Pages/Components Needed)
```
✅ Login/Auth
✅ Dashboard
✅ Courses (list)
✅ Create Course
🔨 Course Detail (view)
🔨 Edit Course
🔨 **Manage Course Enrollment** (assign/remove students)
🔨 **Student Selection Modal** (search and assign students)
🔨 **Bulk Enrollment** (CSV upload)
🔨 Manage Modules
🔨 Create/Edit Lesson
🔨 View Lesson
🔨 Assignment List
🔨 Create Assignment
🔨 Submit Assignment
🔨 Grading Interface
🔨 Student Progress
🔨 Codespace Management
🔨 User Profile
🔨 Admin Panel
```

---

## Database Schema Status

### ✅ Already Defined in Prisma
- User
- Course
- Module
- Lesson
- Assignment
- AssignmentSubmission
- CourseEnrollment
- Codespace

### 🔨 Might Need Additional Models
- Notification
- Announcement
- Discussion/Forum
- Quiz/Test
- Certificate
- Achievement
- Resource/File

---

## Next Steps

1. **Decide priority features** - Which phase to build first?
2. **Set up project board** - Track implementation progress
3. **Create API contracts** - Define request/response structures
4. **Build incrementally** - One feature at a time
5. **Test with real users** - Iterate based on feedback

Would you like me to start implementing specific features from Phase 1 or Phase 2?
