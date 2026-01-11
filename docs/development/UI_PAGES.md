# UI Pages & Components Needed

This document lists all user interface pages and components needed for the Codespace Learning Platform, organized by user role and functionality.

---

## 📊 Current Status

### ✅ Already Implemented
- **Login.tsx** - GitHub OAuth login page
- **AuthCallback.tsx** - OAuth callback handler
- **Dashboard.tsx** - Main dashboard (basic, needs enhancement)
- **Courses.tsx** - Course listing page with cards
- **CreateCourse.tsx** - Create new course form
- **CourseDetail.tsx** - Course detail page (minimal, needs major work)
- **Layout.tsx** - Main layout with navigation

### 🔨 To Be Implemented (55+ pages/components)

---

## 🎓 STUDENT INTERFACE

### Dashboard & Overview
1. **Dashboard.tsx** (⚠️ Needs Enhancement)
   - Overview cards (enrolled courses, upcoming deadlines, progress)
   - Recent activity feed
   - Quick links to active courses
   - Achievements/badges display
   - Progress charts

### Course Discovery & Enrollment
2. **CourseCatalog.tsx** (New - currently using Courses.tsx)
   - Search and filter courses
   - Category filters (difficulty, topic, instructor)
   - Sort options (popular, recent, rating)
   - Course preview cards with ratings

3. **CourseDetail.tsx** (⚠️ Needs Major Enhancement)
   - Course overview and description
   - Instructor information
   - Course syllabus (modules & lessons)
   - Enroll/Unenroll button
   - Course progress indicator
   - Reviews and ratings
   - Prerequisites display

4. **EnrolledCourses.tsx** (New)
   - List of student's enrolled courses
   - Progress bars for each course
   - Continue learning buttons
   - Filter by status (in progress, completed)

### Learning Experience
5. **CourseContent.tsx** (New)
   - Module navigation sidebar
   - Lesson content viewer
   - Next/Previous lesson buttons
   - Progress tracking
   - Mark as complete checkbox
   - Lesson notes section

6. **LessonView.tsx** (New)
   - Rich text content display
   - Video player (embedded)
   - Code snippets with syntax highlighting
   - Downloadable resources
   - Bookmark lesson button
   - Take notes section

7. **ModuleView.tsx** (New)
   - List of lessons in module
   - Completion checkmarks
   - Estimated time per lesson
   - Prerequisites locked/unlocked status

### Assignments
8. **AssignmentList.tsx** (New)
   - All assignments for enrolled courses
   - Due dates and status (pending, submitted, graded)
   - Filter by course, status, date
   - Upcoming deadlines highlighted

9. **AssignmentDetail.tsx** (New)
   - Assignment instructions
   - Due date and status
   - GitHub repository template link
   - Submit repository link form
   - Previous submissions history
   - Grade and feedback display

10. **SubmitAssignment.tsx** (New)
    - Repository URL input
    - Branch selection
    - Submission notes
    - Confirm submission button
    - Auto-validation of repo link

11. **ViewGrade.tsx** (New)
    - Grade display (score, percentage)
    - Rubric breakdown
    - Instructor feedback
    - Inline code comments
    - Resubmission option (if allowed)

### Codespaces
12. **MyCodespaces.tsx** (New)
    - List of student's codespaces
    - Status indicators (active, stopped, deleted)
    - Start/stop/delete controls
    - Launch buttons
    - Filter by course/assignment

13. **CreateCodespace.tsx** (New)
    - Select template or course
    - Configuration options
    - Create from assignment button
    - Repository fork selection

14. **CodespaceViewer.tsx** (New)
    - Embedded codespace iframe
    - Status monitoring
    - Quick actions (restart, stop)
    - Link to GitHub

### Progress & Analytics
15. **MyProgress.tsx** (New)
    - Overall completion percentage
    - Course-by-course breakdown
    - Time spent learning
    - Lessons completed chart
    - Achievements earned

16. **CourseProgress.tsx** (New)
    - Specific course progress details
    - Module completion status
    - Lesson history
    - Quiz scores (if implemented)
    - Time tracking

### Communication
17. **Notifications.tsx** (New)
    - List of notifications
    - Filter by type (announcement, grade, deadline)
    - Mark as read/unread
    - Clear all option

18. **CourseDiscussions.tsx** (New)
    - Forum threads for course
    - Create new thread
    - Reply to discussions
    - Search discussions

19. **LessonQA.tsx** (New)
    - Q&A section for specific lesson
    - Ask question form
    - Upvote/downvote answers
    - Instructor responses highlighted

### User Profile
20. **Profile.tsx** (New)
    - User information display
    - Edit profile (name, bio, avatar)
    - GitHub profile link
    - Statistics overview

21. **Settings.tsx** (New)
    - Notification preferences
    - Email settings
    - Privacy settings
    - Account management

---

## 👨‍🏫 INSTRUCTOR INTERFACE

### Course Management
22. **InstructorDashboard.tsx** (New)
    - Courses overview
    - Student engagement metrics
    - Recent submissions
    - Quick actions
    - Analytics summary

23. **MyCourses.tsx** (New)
    - List of instructor's courses
    - Published/unpublished status
    - Student count
    - Edit/delete actions
    - Analytics preview

24. **EditCourse.tsx** (New)
    - Edit course details
    - Update title, description
    - Publish/unpublish toggle
    - Delete course option
    - Preview course button

25. **CourseSettings.tsx** (New)
    - Enrollment settings (open, approval required)
    - Course capacity limit
    - Prerequisites configuration
    - Course image upload
    - Visibility settings

26. **CourseAnalytics.tsx** (New)
    - Student enrollment trends
    - Completion rates
    - Average grades
    - Engagement metrics
    - Time spent on course
    - Export data button

### Module Management
27. **ManageModules.tsx** (New)
    - List of modules in course
    - Drag-and-drop reordering
    - Add new module button
    - Edit/delete module actions
    - Expand/collapse modules

28. **CreateModule.tsx** (New)
    - Module title and description
    - Order/position setting
    - Prerequisites selection
    - Duration estimate
    - Visibility settings

29. **EditModule.tsx** (New)
    - Edit module details
    - Reorder lessons within module
    - Add lessons to module
    - Delete module option

### Lesson Management
30. **ManageLessons.tsx** (New)
    - List of lessons in module
    - Reorder lessons
    - Add new lesson button
    - Edit/delete actions
    - Preview lesson

31. **CreateLesson.tsx** (New)
    - Rich text editor (TinyMCE or similar)
    - Upload videos/images
    - Add code snippets
    - Embed external content
    - Duration estimate
    - Required/optional toggle

32. **EditLesson.tsx** (New)
    - Update lesson content
    - Manage resources
    - Preview changes
    - Version history
    - Delete lesson option

### Assignment Management
33. **ManageAssignments.tsx** (New)
    - List of assignments in course
    - Status (draft, published)
    - Due dates
    - Submission count
    - Edit/delete actions

34. **CreateAssignment.tsx** (New)
    - Assignment title and instructions
    - Due date picker
    - Repository template link
    - Grading rubric builder
    - Points/weight
    - Allow resubmission toggle

35. **EditAssignment.tsx** (New)
    - Update assignment details
    - Modify rubric
    - Extend due date
    - Preview assignment
    - Delete option

36. **AssignmentSubmissions.tsx** (New)
    - List of all submissions
    - Filter by status (pending, graded)
    - Sort by date, student name
    - Bulk actions
    - Quick grade buttons

37. **GradeSubmission.tsx** (New)
    - Student submission details
    - GitHub repo viewer
    - Rubric grading interface
    - Feedback text editor
    - Inline code comments
    - Save grade button
    - Auto-grading results (if available)

### Student Management
38. **EnrolledStudents.tsx** (New)
    - List of enrolled students
    - Progress overview
    - Contact student button
    - Remove student option
    - Export roster

39. **StudentProgress.tsx** (New)
    - Individual student progress details
    - Lessons completed
    - Assignment submissions
    - Grades overview
    - Time on platform
    - At-risk indicators

40. **BulkEnrollment.tsx** (New)
    - Upload CSV of students
    - Bulk add students by username
    - Send invitation emails
    - Set enrollment date

### Templates & Resources
41. **CodespaceTemplates.tsx** (New)
    - Manage course codespace templates
    - Create new template
    - Link to GitHub template repos
    - Assign templates to assignments
    - Test template

42. **ResourceLibrary.tsx** (New)
    - Upload course materials
    - Organize files by module/lesson
    - File preview
    - Download/delete files
    - Share external links

### Communication
43. **CourseAnnouncements.tsx** (New)
    - Create announcements
    - List of past announcements
    - Edit/delete announcements
    - Email notification toggle

44. **InstructorMessages.tsx** (New)
    - Inbox for student messages
    - Reply to messages
    - Filter by course
    - Mark as read/unread

---

## 🔧 ADMIN INTERFACE

### System Dashboard
45. **AdminDashboard.tsx** (New)
    - Platform-wide statistics
    - Total users, courses, assignments
    - Active codespaces
    - System health metrics
    - Recent activity logs

### User Management
46. **ManageUsers.tsx** (New)
    - List all users
    - Filter by role (student, instructor, admin)
    - Search by name/email/username
    - Edit user roles
    - Ban/suspend users
    - Delete users

47. **UserDetail.tsx** (New)
    - User profile information
    - Enrolled courses
    - Activity history
    - Change role
    - Ban/unban user
    - Delete account

48. **RoleManagement.tsx** (New)
    - Assign roles to users
    - Bulk role changes
    - Role permissions overview
    - Audit log of role changes

### Course Moderation
49. **AllCourses.tsx** (New)
    - List all courses (published & unpublished)
    - Instructor information
    - Approve/reject courses
    - Delete courses
    - View course analytics

50. **CourseApproval.tsx** (New)
    - Pending courses for review
    - Course details preview
    - Approve/reject with feedback
    - Request changes

### System Settings
51. **SystemSettings.tsx** (New)
    - Platform configuration
    - Email settings
    - GitHub integration settings
    - Storage limits
    - Feature toggles

52. **AuditLogs.tsx** (New)
    - System activity logs
    - Filter by action type, user, date
    - Export logs
    - Search functionality

### Analytics & Reports
53. **PlatformAnalytics.tsx** (New)
    - User growth charts
    - Course creation trends
    - Engagement metrics
    - Popular courses
    - System usage stats

54. **ReportsGenerator.tsx** (New)
    - Generate custom reports
    - Select metrics and date ranges
    - Export to CSV/PDF
    - Schedule reports

---

## 🧩 SHARED COMPONENTS

### Navigation
55. **Layout.tsx** (⚠️ Needs Enhancement)
    - Top navigation bar
    - Role-based menu items
    - User dropdown menu
    - Notifications icon
    - Search bar

56. **Sidebar.tsx** (New)
    - Course navigation sidebar
    - Module/lesson tree view
    - Progress indicators
    - Collapse/expand

### UI Components
57. **CourseCard.tsx** (New)
    - Reusable course card component
    - Preview image
    - Instructor info
    - Enroll button
    - Progress bar

58. **ProgressBar.tsx** (New)
    - Visual progress indicator
    - Percentage display
    - Customizable colors

59. **RubricBuilder.tsx** (New)
    - Create/edit grading rubrics
    - Add criteria and points
    - Save rubric templates

60. **RichTextEditor.tsx** (New)
    - WYSIWYG editor wrapper
    - Image upload
    - Code snippet insertion
    - Video embed

61. **CodeViewer.tsx** (New)
    - Syntax-highlighted code display
    - Copy button
    - Line numbers
    - Language detection

62. **ConfirmDialog.tsx** (New)
    - Reusable confirmation modal
    - Custom message
    - Yes/No buttons

63. **ErrorBoundary.tsx** (New)
    - Error handling component
    - Fallback UI
    - Error reporting

64. **LoadingSpinner.tsx** (New)
    - Consistent loading indicator
    - Different sizes
    - Full-page overlay option

---

## 📱 RESPONSIVE DESIGN CONSIDERATIONS

All pages should be designed with responsive layouts:
- **Desktop**: Full feature set, multi-column layouts
- **Tablet**: Adapted layouts, collapsible sidebars
- **Mobile**: Simplified navigation, stacked layouts, mobile-optimized forms

---

## 🎨 DESIGN PRIORITIES

### High Priority (Core Features)
1. CourseDetail.tsx enhancement
2. ModuleView.tsx & LessonView.tsx
3. AssignmentDetail.tsx & SubmitAssignment.tsx
4. ManageModules.tsx & CreateModule.tsx
5. CreateLesson.tsx with rich editor
6. GradeSubmission.tsx
7. MyCodespaces.tsx

### Medium Priority
8. CourseAnalytics.tsx
9. EnrolledStudents.tsx & StudentProgress.tsx
10. MyProgress.tsx
11. Notifications.tsx
12. CourseAnnouncements.tsx

### Lower Priority (Advanced Features)
13. CourseDiscussions.tsx & LessonQA.tsx
14. PlatformAnalytics.tsx
15. ReportsGenerator.tsx
16. Achievement/badges system

---

## 🛠️ TECHNICAL NOTES

### Existing Tech Stack
- **Framework**: React 18 + TypeScript
- **UI Library**: Material-UI (MUI)
- **Routing**: React Router v6
- **State**: Zustand
- **API**: Axios

### Recommended Additional Libraries
- **Rich Text Editor**: TinyMCE, Quill, or Draft.js
- **Code Highlighting**: Prism.js or Highlight.js
- **Charts**: Recharts or Chart.js
- **Drag & Drop**: react-beautiful-dnd or dnd-kit
- **Date Picker**: MUI DatePicker (already in MUI)
- **Markdown**: react-markdown
- **Video Player**: react-player

---

## 📋 FILE STRUCTURE

Organize new files in `frontend/src/pages/`:

```
frontend/src/
├── pages/
│   ├── student/
│   │   ├── Dashboard.tsx
│   │   ├── EnrolledCourses.tsx
│   │   ├── CourseContent.tsx
│   │   ├── LessonView.tsx
│   │   ├── AssignmentList.tsx
│   │   ├── MyProgress.tsx
│   │   └── ...
│   ├── instructor/
│   │   ├── InstructorDashboard.tsx
│   │   ├── MyCourses.tsx
│   │   ├── ManageModules.tsx
│   │   ├── CreateLesson.tsx
│   │   ├── GradeSubmission.tsx
│   │   └── ...
│   ├── admin/
│   │   ├── AdminDashboard.tsx
│   │   ├── ManageUsers.tsx
│   │   ├── SystemSettings.tsx
│   │   └── ...
│   ├── shared/
│   │   ├── CourseDetail.tsx
│   │   ├── Courses.tsx
│   │   ├── Profile.tsx
│   │   └── ...
│   └── ...
└── components/
    ├── course/
    │   ├── CourseCard.tsx
    │   ├── ModuleList.tsx
    │   └── ...
    ├── assignment/
    │   ├── SubmissionCard.tsx
    │   ├── RubricBuilder.tsx
    │   └── ...
    └── common/
        ├── RichTextEditor.tsx
        ├── CodeViewer.tsx
        ├── LoadingSpinner.tsx
        └── ...
```

---

## ✅ NEXT STEPS FOR GROUP

1. **Assign ownership** of pages to team members
2. **Create design mockups** for high-priority pages
3. **Establish component library** (shared components first)
4. **Define color scheme** and typography standards
5. **Build page by page** following the priority order
6. **Conduct UI/UX reviews** as pages are completed

---

## 🎯 GOALS

- **Consistency**: Use MUI theme consistently across all pages
- **Accessibility**: Follow WCAG guidelines
- **Performance**: Lazy load pages, optimize images
- **UX**: Intuitive navigation, clear CTAs, helpful error messages
- **Responsive**: Mobile-first approach
