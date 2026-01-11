# Tutor Preview Codespace Feature

## Overview
Tutors can now launch a codespace to preview exactly what students will see when they start an assignment. This works for both GitHub repository templates and inline skeleton code assignments.

## How It Works

### For GitHub Repository Assignments
When a tutor clicks "Preview Student View":
1. The platform launches a codespace directly from the template repository
2. The tutor sees the exact same starting code that students will see
3. The codespace opens in a new browser tab

### For Skeleton Code Assignments
When a tutor clicks "Preview Student View":
1. The platform creates a temporary GitHub repository with the skeleton code
2. The repository is named `preview-{assignment-title}-{timestamp}`
3. A codespace is launched from this temporary repository
4. The tutor sees exactly what students will see

## Usage

### For Instructors

1. **Navigate to Course Management**
   - Go to your course
   - Click "Manage Modules"

2. **View Assignments**
   - Expand any module to see its assignments
   - Each assignment displays:
     - Title and description
     - Type indicator (GitHub Template or Code file)
     - Due date (if set)
     - "Preview Student View" button

3. **Launch Preview**
   - Click the "Preview Student View" button on any assignment
   - Wait for the codespace to be created (this takes a few seconds)
   - The codespace will open in a new browser tab
   - You can now interact with the assignment exactly as a student would

## Benefits

✅ **Quality Assurance**: Verify skeleton code works correctly before students see it

✅ **Better Instructions**: Test your assignment and write better instructions based on actual experience

✅ **Quick Debugging**: If students report issues, preview the assignment to see what they're experiencing

✅ **Consistency**: Ensure the student experience matches your expectations

## Technical Details

### Backend Components

**New Service Method**: `CodespaceService.createPreviewCodespace()`
- Handles both GitHub repos and skeleton code
- Validates instructor permissions
- Creates temporary repos for skeleton code assignments

**New GitHub Service Method**: `GitHubService.createRepoWithSkeletonCode()`
- Creates a new GitHub repository
- Commits the skeleton code file
- Returns repository details

**New API Endpoint**: `POST /api/assignments/:id/preview-codespace`
- Accessible by instructors and admins only
- Returns codespace URL and metadata

### Frontend Components

**Updated Component**: `ManageModules.tsx`
- Fetches assignments for each module
- Displays assignment cards with preview buttons
- Handles preview codespace creation
- Opens codespace in new tab

### Database

No schema changes required - uses existing `Assignment` and `Codespace` models.

## Limitations

- Preview repositories for skeleton code assignments are not automatically deleted
- Instructors should manually delete preview repos from their GitHub account if desired
- Each preview creates a new codespace (check your GitHub Codespaces usage)

## Future Enhancements

Potential improvements:
- Auto-delete preview repositories after X days
- Reuse existing preview codespaces instead of creating new ones
- Add "Clone for Testing" option that creates a local preview without codespace
- Track which instructors have previewed which assignments

## Error Handling

If preview fails, check:
- GitHub access token is valid
- User has permission to create repositories
- GitHub API rate limits not exceeded
- Assignment has either `repoTemplate` or `skeletonCode` set

## Testing

### Test Case 1: GitHub Repository Assignment
1. Create assignment with GitHub template URL
2. Click "Preview Student View"
3. Verify codespace launches from template repository

### Test Case 2: Skeleton Code Assignment
1. Create assignment with inline skeleton code
2. Click "Preview Student View"
3. Verify temporary repo is created
4. Verify codespace launches with skeleton code file
5. Check GitHub - confirm repo exists with correct name

### Test Case 3: Permission Check
1. Log in as a student
2. Try to access preview endpoint directly
3. Verify access is denied

## API Documentation

### Create Preview Codespace

**Endpoint**: `POST /api/assignments/:id/preview-codespace`

**Authentication**: Required (Instructor or Admin)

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
  "repoUrl": "https://github.com/user/repo",
  "isPreview": true,
  "message": "Preview codespace created successfully. This shows what students will see."
}
```

**Error Responses**:
- `401`: Not authenticated
- `403`: Not authorized (must be instructor or admin)
- `404`: Assignment not found
- `400`: Assignment has no skeleton code or repository template
- `500`: Failed to create codespace or repository

## Support

If you encounter issues:
1. Check the error message in the UI
2. Verify your GitHub access token is valid
3. Check GitHub Codespaces quota
4. Contact platform administrator
