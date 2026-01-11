# Instructor-Managed Enrollment Implementation Plan

## Overview

This document outlines the implementation of an **instructor-managed enrollment system** where tutors/instructors have full control over student course assignments, following a traditional higher education model.

---

## Core Concepts

### Student Assignment Model
- **Instructors assign students** to courses (not self-enrollment)
- Students see only their assigned courses
- Students cannot browse or self-enroll in courses
- Instructors can add/remove students at any time
- Bulk enrollment supported via CSV upload

### User Roles
- **INSTRUCTOR/TUTOR**: Can assign students to their own courses
- **ADMIN**: Can assign students to any course
- **STUDENT**: Can only view assigned courses and submit assignments

---

## Phase 1: Backend Implementation

### 1.1 API Endpoints

#### Get All Students (for enrollment selection)
```typescript
GET /api/students
Authorization: Bearer <instructor/admin-token>

Response:
{
  "students": [
    {
      "id": "uuid",
      "username": "student1",
      "name": "John Doe",
      "email": "john@example.com",
      "enrolledCoursesCount": 3
    }
  ]
}
```

#### Get Students Not Enrolled in Course
```typescript
GET /api/students/unassigned/:courseId
Authorization: Bearer <instructor/admin-token>

Response:
{
  "students": [
    {
      "id": "uuid",
      "username": "student2",
      "name": "Jane Smith",
      "email": "jane@example.com"
    }
  ]
}
```

#### Get Enrolled Students in Course
```typescript
GET /api/courses/:courseId/students
Authorization: Bearer <instructor/admin-token>

Response:
{
  "students": [
    {
      "id": "uuid",
      "username": "student1",
      "name": "John Doe",
      "email": "john@example.com",
      "enrolledAt": "2025-01-15T10:00:00Z",
      "progress": {
        "completedLessons": 5,
        "totalLessons": 20,
        "completionPercentage": 25
      }
    }
  ],
  "totalStudents": 15
}
```

#### Assign Student(s) to Course
```typescript
POST /api/courses/:courseId/students
Authorization: Bearer <instructor/admin-token>
Content-Type: application/json

Request:
{
  "studentIds": ["uuid1", "uuid2", "uuid3"],
  "sendNotification": true  // Optional: send email/notification
}

Response:
{
  "success": true,
  "enrolled": [
    {
      "studentId": "uuid1",
      "studentName": "John Doe",
      "enrolledAt": "2025-01-15T10:00:00Z"
    }
  ],
  "alreadyEnrolled": ["uuid2"],  // If student was already enrolled
  "errors": []
}
```

#### Remove Student from Course
```typescript
DELETE /api/courses/:courseId/students/:studentId
Authorization: Bearer <instructor/admin-token>

Response:
{
  "success": true,
  "message": "Student removed from course"
}
```

#### Bulk Enroll Students (CSV)
```typescript
POST /api/courses/:courseId/students/bulk
Authorization: Bearer <instructor/admin-token>
Content-Type: multipart/form-data

Request:
{
  "file": <CSV file>,
  "sendNotification": true
}

CSV Format:
username,email
student1,student1@example.com
student2,student2@example.com

Response:
{
  "success": true,
  "enrolled": 15,
  "failed": [
    {
      "row": 3,
      "username": "student99",
      "error": "User not found"
    }
  ]
}
```

#### Get Student's Assigned Courses
```typescript
GET /api/students/me/courses
Authorization: Bearer <student-token>

Response:
{
  "courses": [
    {
      "id": "uuid",
      "title": "Introduction to JavaScript",
      "instructor": {
        "name": "Dr. Smith",
        "email": "smith@example.com"
      },
      "enrolledAt": "2025-01-10T09:00:00Z",
      "progress": {
        "completionPercentage": 35,
        "completedModules": 2,
        "totalModules": 6
      }
    }
  ]
}
```

### 1.2 Backend File Structure

```
backend/src/
├── controllers/
│   ├── enrollmentController.ts    # New: Handle enrollment operations
│   └── studentController.ts       # New: Student listing/search
├── routes/
│   ├── enrollment.routes.ts       # New: Enrollment endpoints
│   └── student.routes.ts          # New: Student endpoints
├── services/
│   ├── enrollmentService.ts       # New: Business logic for enrollment
│   └── notificationService.ts     # New: Send enrollment notifications
├── middleware/
│   └── courseOwnership.ts         # New: Verify instructor owns course
└── utils/
    └── csvParser.ts               # New: Parse CSV files for bulk enrollment
```

### 1.3 Database Considerations

The existing `CourseEnrollment` model should be sufficient:

```prisma
model CourseEnrollment {
  id         String   @id @default(uuid())
  userId     String
  courseId   String
  enrolledAt DateTime @default(now())
  completedAt DateTime?
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  course     Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)
  
  @@unique([userId, courseId])
}
```

**Possible additions:**
```prisma
model CourseEnrollment {
  // ... existing fields
  enrolledBy    String?     // ID of instructor who enrolled the student
  enrolledByUser User?      @relation("EnrolledBy", fields: [enrolledBy], references: [id])
  notified      Boolean     @default(false)  // Track if notification was sent
  status        EnrollmentStatus @default(ACTIVE)  // ACTIVE, DROPPED, COMPLETED
}

enum EnrollmentStatus {
  ACTIVE
  DROPPED
  COMPLETED
}
```

---

## Phase 2: Frontend Implementation

### 2.1 Pages to Create/Update

#### 1. **ManageEnrollment.tsx** (New - Priority: HIGH)
**Path:** `frontend/src/pages/instructor/ManageEnrollment.tsx`

**Features:**
- View all students enrolled in a course
- Search enrolled students by name/username
- Remove students from course
- Quick stats (total enrolled, completion rates)
- Export enrollment list (CSV)

**UI Components:**
- DataGrid/Table with enrolled students
- Search bar
- Remove button with confirmation dialog
- "Add Students" button (opens modal)
- Export button

**Route:** `/courses/:courseId/enrollment`

---

#### 2. **StudentSelectionModal.tsx** (New Component - Priority: HIGH)
**Path:** `frontend/src/components/enrollment/StudentSelectionModal.tsx`

**Features:**
- Search all students in the system
- Filter students already enrolled
- Multi-select students to add
- Shows student info (name, username, email, current courses count)
- Bulk assign selected students

**UI Components:**
- Modal/Dialog
- Search input with live filtering
- Checkbox selection
- Student cards/list items
- "Assign Selected" button
- "Cancel" button

---

#### 3. **BulkEnrollment.tsx** (New Component - Priority: MEDIUM)
**Path:** `frontend/src/components/enrollment/BulkEnrollment.tsx`

**Features:**
- CSV file upload
- Template CSV download
- Preview enrolled students before confirming
- Show success/error results after upload
- Validation messages

**UI Components:**
- File upload dropzone
- Download template link
- Preview table
- Upload button
- Results display (success/errors)

---

#### 4. **EnrolledStudentsList.tsx** (New Component - Priority: HIGH)
**Path:** `frontend/src/components/enrollment/EnrolledStudentsList.tsx`

**Features:**
- Reusable component to display enrolled students
- Shows student progress
- Remove student action
- View student details link

**UI Components:**
- List/Table of students
- Progress bars
- Action buttons (remove, view details)
- Empty state message

---

#### 5. **Update CourseDetail.tsx** (Priority: HIGH)
**Path:** `frontend/src/pages/CourseDetail.tsx`

**Add:**
- "Manage Enrollment" tab for instructors
- Show enrolled student count
- Link to enrollment management page

**For Instructors:**
```tsx
<Tabs>
  <Tab label="Overview" />
  <Tab label="Modules" />
  <Tab label="Students" />  {/* New */}
  <Tab label="Assignments" />
</Tabs>
```

**For Students:**
- Show only course content (no enrollment tab)
- Display "You are enrolled in this course" message

---

#### 6. **Update Student Dashboard.tsx** (Priority: HIGH)
**Path:** `frontend/src/pages/Dashboard.tsx`

**Changes:**
- Fetch and display "My Assigned Courses" instead of all courses
- Show course cards with progress
- Remove "Browse Courses" or "Course Catalog" links
- Add "No courses assigned yet" empty state

**API Call:**
```typescript
useEffect(() => {
  const fetchMyCourses = async () => {
    const response = await api.get('/students/me/courses');
    setMyCourses(response.data.courses);
  };
  fetchMyCourses();
}, []);
```

---

#### 7. **Update Instructor Dashboard** (Priority: MEDIUM)
**Path:** `frontend/src/pages/instructor/InstructorDashboard.tsx` (New)

**Add:**
- Quick stats (total students across all courses)
- Recent enrollments
- Courses needing student assignment
- Link to manage enrollments

---

### 2.2 Frontend File Structure

```
frontend/src/
├── pages/
│   ├── instructor/
│   │   ├── ManageEnrollment.tsx       # New
│   │   └── InstructorDashboard.tsx    # New
│   ├── student/
│   │   └── MyCoursesPage.tsx          # New (replaces course browsing)
│   └── CourseDetail.tsx               # Update
├── components/
│   ├── enrollment/
│   │   ├── StudentSelectionModal.tsx  # New
│   │   ├── BulkEnrollment.tsx         # New
│   │   ├── EnrolledStudentsList.tsx   # New
│   │   └── EnrollmentStats.tsx        # New
│   └── course/
│       └── CourseCard.tsx             # Update (remove enroll button for students)
└── services/
    └── enrollmentApi.ts               # New (API calls for enrollment)
```

---

## Phase 3: Implementation Steps

### Step 1: Backend - Core Enrollment API
1. Create `enrollmentController.ts`
2. Create `enrollmentService.ts`
3. Create `enrollment.routes.ts`
4. Add authorization middleware (verify instructor owns course)
5. Test with Postman/Thunder Client

**Files to create:**
- `backend/src/controllers/enrollmentController.ts`
- `backend/src/services/enrollmentService.ts`
- `backend/src/routes/enrollment.routes.ts`
- `backend/src/middleware/courseOwnership.ts`

### Step 2: Backend - Student Listing API
1. Create `studentController.ts`
2. Create endpoints to list all students
3. Create endpoint to list unassigned students
4. Add search/filter functionality

**Files to create:**
- `backend/src/controllers/studentController.ts`
- `backend/src/routes/student.routes.ts`

### Step 3: Backend - Bulk Enrollment
1. Install CSV parser library (`npm install csv-parse`)
2. Create `csvParser.ts` utility
3. Create bulk enrollment endpoint
4. Add validation and error handling

### Step 4: Frontend - Enrollment Management Page
1. Create `ManageEnrollment.tsx`
2. Create `EnrolledStudentsList.tsx` component
3. Implement remove student functionality
4. Add search and filters

### Step 5: Frontend - Student Selection Modal
1. Create `StudentSelectionModal.tsx`
2. Implement student search
3. Add multi-select functionality
4. Integrate assign API call

### Step 6: Frontend - Update Student Experience
1. Update `Dashboard.tsx` to show only assigned courses
2. Remove course browsing for students
3. Update `CourseDetail.tsx` to show enrollment status
4. Remove "Enroll" button for students

### Step 7: Frontend - Bulk Enrollment
1. Create `BulkEnrollment.tsx` component
2. Implement CSV upload
3. Add preview and validation
4. Show results after upload

### Step 8: Testing
1. Test instructor assigning students
2. Test bulk enrollment with CSV
3. Test student seeing only assigned courses
4. Test removing students
5. Test authorization (students can't assign others)

---

## Phase 4: Additional Features (Future)

### Enrollment Notifications
- Email notification when student is assigned to course
- In-app notification system
- Notification preferences

### Enrollment History
- Track who enrolled a student and when
- Audit log for enrollment changes
- Re-enrollment capability

### Advanced Bulk Operations
- Bulk remove students
- Transfer students between courses
- Copy enrollments from one course to another

### Student Grouping
- Create student groups/cohorts
- Assign entire groups to courses
- Group-based analytics

---

## CSV Template for Bulk Enrollment

**students_enrollment.csv:**
```csv
username,email,notes
student1,student1@example.com,Regular enrollment
student2,student2@example.com,Transfer student
student3,student3@example.com,
```

**Instructions for instructors:**
1. Download template from platform
2. Fill in student username OR email (one is required)
3. Optional: Add notes for internal tracking
4. Upload CSV file
5. Review preview and confirm enrollment

---

## Security Considerations

### Authorization Rules
1. **Instructors** can only assign students to their own courses
2. **Admins** can assign students to any course
3. **Students** cannot access enrollment endpoints
4. Verify course ownership before any enrollment operation

### Middleware Chain
```typescript
router.post(
  '/courses/:courseId/students',
  authenticate,                    // Verify user is logged in
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),  // Check role
  verifyCourseOwnership,          // Check instructor owns course
  enrollmentController.assignStudents
);
```

### Input Validation
- Validate student IDs exist in database
- Prevent duplicate enrollments
- Validate CSV format and data
- Limit bulk enrollment batch size (e.g., max 100 at once)

---

## UI/UX Considerations

### For Instructors
- Clear visual indication of enrollment management
- Easy-to-use student selection interface
- Confirmation dialogs for destructive actions (remove student)
- Success/error messages for all operations
- Loading states during API calls

### For Students
- Clear message: "This course has been assigned to you by [Instructor Name]"
- No confusing "Enroll" buttons
- Dashboard prominently shows "My Courses"
- Empty state when no courses assigned yet

### Responsive Design
- Mobile-friendly student selection
- Touch-friendly buttons and interactions
- Collapsible tables on small screens

---

## Testing Checklist

### Backend Tests
- [ ] Instructor can assign students to own course
- [ ] Instructor cannot assign students to others' courses
- [ ] Admin can assign students to any course
- [ ] Student cannot access enrollment endpoints
- [ ] Duplicate enrollment is prevented
- [ ] Invalid student IDs are rejected
- [ ] Bulk CSV upload works correctly
- [ ] CSV validation catches errors

### Frontend Tests
- [ ] Instructor sees "Manage Enrollment" button on own courses
- [ ] Student selection modal loads all students
- [ ] Search functionality works in student selection
- [ ] Multi-select works correctly
- [ ] Removing student shows confirmation dialog
- [ ] Student dashboard shows only assigned courses
- [ ] Student cannot see enrollment management UI
- [ ] Loading states display correctly
- [ ] Error messages display correctly

### Integration Tests
- [ ] End-to-end enrollment flow works
- [ ] Bulk enrollment with CSV works
- [ ] Student immediately sees newly assigned course
- [ ] Removing student removes course from their view
- [ ] Notifications are sent (if implemented)

---

## Next Steps

1. **Review this plan** with your team
2. **Assign tasks** to team members
3. **Start with Step 1** (Backend Core Enrollment API)
4. **Build incrementally** - complete backend before frontend
5. **Test thoroughly** at each step
6. **Update UI_PAGES_NEEDED.md** as components are built

Would you like me to start implementing the backend enrollment API first?
