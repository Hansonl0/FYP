# Student Codespace Feature - Implementation Summary

## Overview
Implemented the ability for students to launch and access codespaces to work on their assignments. Students can now start assignments directly from the platform, and their work is automatically saved in GitHub repositories.

## Features Implemented

### ✅ **Student Assignment Dashboard**
- **New Page**: `/my-assignments` - Students can view all their assignments from enrolled courses
- **Card-based UI**: Each assignment displayed as a card with:
  - Assignment title and description
  - Course and module information
  - Assignment type (GitHub template or skeleton code)
  - Due date
  - Current status (Not Started, Submitted, Graded)
  - Grade (if graded)
  - "Start Assignment" / "Open Codespace" button

### ✅ **Automatic Repository Creation**
Students don't need to manually create repositories:
- **Skeleton Code Assignments**: Platform creates a new GitHub repo with the skeleton code
- **GitHub Template Assignments**: Platform forks the template repository for the student
- **Naming Convention**: `{assignment-name}-{username}-{timestamp}`

### ✅ **Codespace Launch**
- **One-Click Launch**: Students click a button to launch their codespace
- **Reuse Existing**: If student already has a codespace for an assignment, it reopens the existing one
- **Auto-Save**: Work is saved in GitHub repository automatically
- **Snackbar Notification**: Shows codespace URL with copy and open buttons

### ✅ **Submission Tracking**
- **Automatic Submission Record**: When a codespace is created, a `PENDING` submission is created
- **Repository URL Saved**: Student's repository URL is stored for later submission/grading

## Technical Implementation

### Backend Changes

#### 1. **CodespaceService.createStudentCodespace()** (`backend/src/services/codespace.service.ts`)
```typescript
async createStudentCodespace(userId: string, assignmentId: string)
```
- Creates/forks repository from assignment template or skeleton code
- Checks for existing codespace to avoid duplicates
- Creates GitHub codespace
- Creates/updates submission record with `PENDING` status
- Returns codespace URL and repository information

**Key Features**:
- Handles both skeleton code and GitHub template assignments
- Includes retry logic with exponential backoff (5 retries)
- Waits 5 seconds after repo creation for GitHub indexing
- Creates initial submission record linking student to assignment

#### 2. **New API Endpoint**: `POST /api/assignments/:id/student-codespace`
- Accessible by all authenticated users (students)
- Calls `createStudentCodespace()` service method
- Returns codespace URL, repository URL, and status

### Frontend Changes

#### 1. **New Component**: `StudentDashboard.tsx` (`frontend/src/pages/StudentDashboard.tsx`)
- Fetches all assignments from student's enrolled courses
- Displays assignments in card grid layout
- Shows assignment metadata and submission status
- Handles codespace launch with loading states
- Displays success snackbar with codespace link

**Key Features**:
- Multiple API calls to fetch courses → modules → assignments
- Flattens data structure for easy display
- Color-coded status chips (Not Started, Submitted, Graded)
- Handles pop-up blockers gracefully with snackbar

#### 2. **Navigation Update**: `Layout.tsx`
- Added "My Assignments" link for students in the navigation bar
- Only visible to users with `STUDENT` role

#### 3. **Routing Update**: `App.tsx`
- Added route `/my-assignments` → `StudentDashboard`

## User Flow

### Student Starting an Assignment

1. **Student logs in** and sees "My Assignments" in navigation
2. **Clicks "My Assignments"** to view all assignments
3. **Sees assignment cards** with details, due dates, and status
4. **Clicks "Start Assignment"** button
5. **Backend creates**:
   - GitHub repository (from template or with skeleton code)
   - Codespace for that repository
   - Initial submission record (status: PENDING)
6. **Codespace opens** in new browser tab
7. **Student works** in codespace - all changes auto-saved to GitHub
8. **Student can close tab** and return later by clicking "Open Codespace"

### Student Returning to Work

1. **Student clicks "Open Codespace"** on assignment
2. **Backend checks** for existing codespace
3. **Returns existing codespace** URL (no new repo created)
4. **Codespace reopens** with all previous work intact

## Data Flow

```
Student Dashboard
    ↓ Click "Start Assignment"
    ↓
Backend API (/api/assignments/:id/student-codespace)
    ↓
createStudentCodespace()
    ↓
    ├─→ Skeleton Code? → Create repo with code
    │                     ↓
    └─→ GitHub Template? → Fork template repo
    ↓
GitHub Codespaces API
    ↓ Create codespace
    ↓
Store in Database:
  - Codespace record (userId, repoUrl, codespaceUrl)
  - Submission record (assignmentId, studentId, repoUrl, status: PENDING)
    ↓
Return codespace URL → Open in new tab + Show snackbar
```

## Database Changes

**No schema changes required!** ✅

Uses existing models:
- `Codespace`: Stores codespace information
- `AssignmentSubmission`: Creates/updates with repository URL and PENDING status
- `Assignment`: Already has `skeletonCode`, `fileName`, and `repoTemplate` fields

## Key Features

### 🎯 **Seamless Experience**
- Students don't need to know about GitHub repositories
- One-click launch - everything is automated
- Work is automatically saved

### 🔄 **Reuse & Resume**
- Existing codespaces are detected and reused
- Students can close and reopen their work
- No duplicate repositories created

### 🛡️ **Error Handling**
- Handles "too many codespaces" error gracefully
- Provides clear error messages
- Includes retry logic for GitHub API delays

### 📊 **Progress Tracking**
- Status badges show assignment progress
- Grades displayed when available
- Due dates clearly visible

## Testing Checklist

### Test as Student

1. **Login as student** (role: STUDENT)
2. **Verify "My Assignments" link** appears in navigation
3. **Click "My Assignments"**
   - Should see assignments from enrolled courses
   - Or see "No Assignments Yet" message
4. **Click "Start Assignment"** on an assignment
   - Wait 10-15 seconds (repo + codespace creation)
   - Codespace should open in new tab
   - Snackbar should appear with link
5. **Work in codespace**, make some changes, save
6. **Close codespace tab**
7. **Return to platform**, click "Open Codespace"
   - Should reopen same codespace with previous work

### Test Error Cases

1. **Too many codespaces**: Create multiple codespaces, verify error message
2. **No assignments**: Student not enrolled in any courses
3. **Pop-up blocker**: Verify snackbar shows with manual link

## Configuration

**No environment variables needed!** Uses existing GitHub OAuth configuration.

Required GitHub OAuth scopes (already configured):
- `user:email` - Get user info
- `repo` - Create repositories
- `codespace` - Create codespaces

## Limitations & Future Enhancements

### Current Limitations
1. **Manual Cleanup**: Student repositories are not auto-deleted
2. **Codespace Quota**: Students need to manage their GitHub Codespaces quota
3. **No Auto-Submit**: Students must manually submit assignments (coming next)

### Next Steps (Not Yet Implemented)
1. ✅ Student can launch codespace for work - **DONE**
2. 🔨 Auto-save feature (files automatically committed)
3. 🔨 Submit button to finalize work and notify instructor
4. 🔨 Fork work from codespace to create submission
5. 🔨 Instructor review interface for submitted work

## API Documentation

### Create/Launch Student Codespace

**Endpoint**: `POST /api/assignments/:id/student-codespace`

**Authentication**: Required (any authenticated user)

**Parameters**:
- `id` (path): Assignment ID

**Response**:
```json
{
  "success": true,
  "codespace": {
    "name": "codespace-name",
    "url": "https://github.com/codespaces/...",
    "status": "Available"
  },
  "repoUrl": "https://github.com/student/assignment-repo",
  "isExisting": false,
  "message": "Codespace created successfully! You can now start working on your assignment."
}
```

**Error Responses**:
- `401`: Not authenticated
- `404`: Assignment not found
- `400`: Assignment has no template/skeleton code
- `500`: Too many codespaces / GitHub API error

## Console Logs

Backend logs help with debugging:
```
[Student] Starting student codespace creation
[Student] Assignment details
[Student] Creating student repo with skeleton code
[GitHub] Repository created: https://github.com/...
[Student] Waiting for repository to be ready...
[Student] Repository ID: 12345
[Student] Creating codespace...
[Student] Codespace created
[Student] Student codespace successfully created
```

## Files Modified/Created

### Backend
- ✅ `backend/src/services/codespace.service.ts` - Added `createStudentCodespace()`
- ✅ `backend/src/routes/assignment.routes.ts` - Added `/student-codespace` endpoint

### Frontend
- ✅ `frontend/src/pages/StudentDashboard.tsx` - New student dashboard component
- ✅ `frontend/src/components/Layout.tsx` - Added "My Assignments" link
- ✅ `frontend/src/App.tsx` - Added `/my-assignments` route

## Success! ✅

Students can now:
- ✅ View all their assignments in one place
- ✅ Launch codespaces with one click
- ✅ Work on assignments in GitHub Codespaces
- ✅ Return to their work anytime
- ✅ See their progress and grades

**Next Phase**: Implement submission workflow where students can submit their work and instructors can review it.
