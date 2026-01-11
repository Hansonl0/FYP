# Tutor Preview Codespace Feature - Implementation Summary

## Overview
Implemented a new feature that allows tutors to launch a codespace to preview exactly what students will see when working on assignments. This works for both GitHub repository templates and inline skeleton code assignments.

## Changes Made

### Backend Changes

#### 1. GitHub Service (`backend/src/services/github.service.ts`)
**New Method**: `createRepoWithSkeletonCode()`
- Creates a new GitHub repository with skeleton code content
- Commits the skeleton code file to the repository
- Used for creating temporary preview repositories
- Parameters:
  - `userId`: User creating the repository
  - `repoName`: Name for the new repository
  - `fileName`: Name of the skeleton code file
  - `code`: Content of the skeleton code
  - `description`: Optional repository description

#### 2. Codespace Service (`backend/src/services/codespace.service.ts`)
**New Method**: `createPreviewCodespace()`
- Creates a preview codespace for instructors to test assignments
- Handles both GitHub repository and skeleton code assignments
- Validates that only course instructors or admins can preview
- For skeleton code: Creates a temporary repo first, then launches codespace
- For GitHub repos: Directly launches codespace from template
- Returns codespace details including URL for opening

#### 3. Assignment Routes (`backend/src/routes/assignment.routes.ts`)
**New Endpoint**: `POST /api/assignments/:id/preview-codespace`
- Accessible by instructors and admins only
- Creates a preview codespace for the specified assignment
- Returns codespace URL and metadata

**New Endpoint**: `GET /api/modules/:moduleId/assignments`
- Retrieves all assignments for a specific module
- Used by frontend to display assignments with preview buttons

### Frontend Changes

#### Updated Component: `frontend/src/pages/instructor/ManageModules.tsx`

**New Imports**:
- `Visibility` icon for preview button
- `Code` icon for skeleton code indicator
- `GitHub` icon for GitHub template indicator

**New State**:
- `previewingAssignment`: Tracks which assignment is currently being previewed

**New Function**: `handlePreviewCodespace()`
- Calls the preview codespace API endpoint
- Opens the codespace in a new browser tab
- Handles loading states and errors

**Updated Module Fetching**:
- Now fetches assignments for each module
- Displays full assignment details in accordion

**Enhanced Assignment Display**:
- Shows assignment cards with title, description, and metadata
- Displays badges indicating assignment type (GitHub Template or Code file)
- Shows due dates when set
- Includes "Preview Student View" button for each assignment

### Documentation

Created comprehensive documentation:
- `docs/features/TUTOR_PREVIEW_CODESPACE.md`: Full feature documentation
- Includes usage instructions, technical details, API documentation, and testing guide

## Features Implemented

✅ **GitHub Repository Preview**
- Tutors can preview assignments that use GitHub template repositories
- Launches codespace directly from the template

✅ **Skeleton Code Preview**
- Tutors can preview assignments with inline skeleton code
- Automatically creates a temporary repository with the code
- Repository naming: `preview-{assignment-title}-{timestamp}`

✅ **Permission Control**
- Only instructors (course owners) and admins can preview
- Students cannot access preview functionality

✅ **Rich Assignment Display**
- Visual indicators for assignment types
- Due date display
- One-click preview launch

✅ **Error Handling**
- Graceful error messages
- Loading states during preview creation
- Validation of assignment data

## User Flow

1. **Tutor navigates to course** → Manage Modules
2. **Expands a module** to view assignments
3. **Sees list of assignments** with details and preview buttons
4. **Clicks "Preview Student View"** on any assignment
5. **System creates codespace** (and temporary repo if needed)
6. **Codespace opens in new tab** showing student view
7. **Tutor can test and verify** the assignment works correctly

## Technical Architecture

```
Frontend (ManageModules.tsx)
    ↓ Click "Preview Student View"
    ↓
Backend API (/api/assignments/:id/preview-codespace)
    ↓ Validates permissions
    ↓
CodespaceService.createPreviewCodespace()
    ↓
    ├─→ Skeleton Code? → GitHubService.createRepoWithSkeletonCode()
    │                     ↓
    │                     Creates temporary repo with code
    │
    └─→ GitHub Template? → Use template repo directly
    ↓
GitHub Codespaces API
    ↓ Create codespace
    ↓
Returns codespace URL → Opens in new browser tab
```

## Database Impact

**No schema changes required** ✅

Uses existing models:
- `Assignment`: Already has `skeletonCode`, `fileName`, `language`, and `repoTemplate` fields
- `Codespace`: Stores preview codespace info like any other codespace
- `User`: Uses existing `githubAccessToken` for API calls

## Testing Recommendations

### Manual Testing
1. **Test GitHub Template Assignment**
   - Create assignment with GitHub repo URL
   - Click preview button
   - Verify codespace launches with template code

2. **Test Skeleton Code Assignment**
   - Create assignment with inline code
   - Click preview button
   - Verify temporary repo is created
   - Verify codespace launches with correct file

3. **Test Permissions**
   - Try to preview as non-instructor
   - Verify access is denied

4. **Test Error Cases**
   - Assignment with no code/template
   - Invalid GitHub token
   - Network errors

### Automated Testing (Future)
- Unit tests for service methods
- Integration tests for API endpoints
- E2E tests for UI flow

## Known Limitations

1. **Preview Repository Cleanup**
   - Temporary repos for skeleton code previews are not auto-deleted
   - Instructors should manually clean up preview repos if desired
   - Future enhancement: Auto-delete after X days

2. **Codespace Reuse**
   - Each preview creates a new codespace
   - Future enhancement: Reuse existing preview codespaces

3. **GitHub Rate Limits**
   - Subject to GitHub API rate limits
   - Consider caching or rate limiting preview requests

## Future Enhancements

1. **Auto-cleanup**: Delete preview repos after a set time period
2. **Codespace reuse**: Check for existing preview codespace before creating new
3. **Offline preview**: Allow downloading code for local testing
4. **Analytics**: Track which assignments are previewed most
5. **Collaborative preview**: Allow multiple instructors to share preview sessions
6. **Student simulation**: Preview with different student scenarios/permissions

## Deployment Checklist

- [x] Backend services implemented
- [x] API routes added
- [x] Frontend UI updated
- [x] Documentation created
- [ ] Manual testing completed
- [ ] Code review
- [ ] Deploy to staging
- [ ] Test on staging environment
- [ ] Deploy to production

## Support

For questions or issues, refer to:
- Feature documentation: `docs/features/TUTOR_PREVIEW_CODESPACE.md`
- GitHub service code: `backend/src/services/github.service.ts`
- Codespace service code: `backend/src/services/codespace.service.ts`
- Assignment routes: `backend/src/routes/assignment.routes.ts`
- UI component: `frontend/src/pages/instructor/ManageModules.tsx`
