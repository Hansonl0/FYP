# Assignment Detail View - Implementation Guide

## Overview

The Assignment Detail View is a comprehensive page that displays complete assignment information and enables student submissions directly from within the module context. This feature addresses the need for a centralized location where students can view assignment details and submit their work, while instructors can view all submissions and their status.

## Features Implemented

### 1. Assignment Information Display
- **Title and Description**: Clear display of assignment name and detailed instructions
- **Metadata**: Course, module, instructor, due date, and programming language
- **Resources**: GitHub template links and starter code with syntax highlighting
- **Status Indicators**: Visual indicators for assignment due dates (overdue if expired)

### 2. Instructor Features

#### Submissions Tab
- **Submissions Table**: Shows all enrolled students with their submission status
- **Columns Display**:
  - Student name and contact information
  - Submission status (Not Submitted, Submitted, Graded, Auto-Graded)
  - Final score percentage
  - Submission date and time
  - Action button to view detailed submission

- **Status Colors**:
  - Green (success): Graded assignments
  - Blue (info): Auto-graded assignments
  - Yellow (warning): Grading in progress
  - Default: Not submitted
  
- **Quick Actions**:
  - View detailed submission for grading
  - Navigate to full submissions management
  - Access auto-grading configuration

#### Auto-Grading Configuration
- **Configure Button**: Quick access to auto-grading setup
- **Rubrics Display**: Shows configured rubrics with weights and point values
- **Types Supported**:
  - TEST_SUITE: Automated test execution
  - OUTPUT_MATCH: Expected output comparison
  - CODE_ANALYSIS: Code quality analysis
  - MANUAL: Manual grading (instructor input)

### 3. Student Features

#### Assignment Details
- **Full Context**: All assignment information in one place
- **Resources**: Templates, starter code, and submission guidelines
- **Rubrics**: Visibility into grading criteria if auto-grading is enabled
- **Due Date**: Clear indication of deadlines with visual warning if overdue

#### Submission Management
- **Submission Status Tab**: Shows current submission state
- **Multiple Submission Methods**:
  - Submit from Codespace (if GitHub Codespace is configured)
  - Upload file directly
  - View previous submissions and scores

- **Score Display**: Shows final score and grading results
- **Resubmission**: Option to submit multiple versions with fresh grading

## User Interface Design

### Layout Structure
```
┌─────────────────────────────────────────────────────┐
│ Back Navigation                                      │
├─────────────────────────────────────────────────────┤
│ ASSIGNMENT HEADER                                   │
│ Title: Assignment Name                              │
│ Metadata: Module • Course • Language • Due Date      │
│ [Action Buttons for Instructors]                    │
├─────────────────────────────────────────────────────┤
│ TABS: Details | Rubrics | Submissions/Your Submit  │
├─────────────────────────────────────────────────────┤
│ TAB CONTENT AREA                                    │
│ • Assignment Information (metadata, resources)      │
│ • Rubrics (if auto-grading enabled)                 │
│ • Submissions table (instructors) or form (students)│
└─────────────────────────────────────────────────────┘
```

### Responsive Design
- **Desktop**: Full-width layout with side-by-side cards
- **Tablet**: Stacked layout, optimized for medium screens
- **Mobile**: Single column, touch-friendly interactions

## API Endpoints Used

### Assignment Details
```
GET /modules/:moduleId/assignments/:assignmentId
```
Returns complete assignment information including metadata, resources, and relationships.

### Grading Configuration
```
GET /assignments/:assignmentId/grading-config
```
Retrieves auto-grading configuration if available.

### Submissions Retrieval
```
# For instructors (all students)
GET /assignments/:assignmentId/submissions?includeStudents=true

# For students (own submission)
GET /assignments/:assignmentId/submissions/me
```

### Submission Creation
Uses existing submission dialogs that POST to submission endpoints.

## Component Integration

### Dependencies
- **React Router**: Navigation between pages
- **Material-UI**: Comprehensive UI components
- **Axios**: API communication
- **Auth Store**: User role and permission checking
- **CodespaceSubmissionDialog**: Codespace-based code submission
- **FileSubmissionDialog**: File upload-based submission

### Component Flow
```
ModuleView
    ↓
    [View Details Button]
    ↓
AssignmentDetail
    ├── Fetch Assignment Data
    ├── Fetch Grading Config
    ├── Fetch Submissions (role-based)
    └── Display Tabbed Interface
        ├── Assignment Details Tab
        ├── Rubrics Tab (conditional)
        ├── Submissions Tab (instructors)
        └── Your Submission Tab (students)
            └── Submission Dialogs
                ├── CodespaceSubmissionDialog
                └── FileSubmissionDialog
```

## Data Flow

### Initial Load
1. Extract module ID and assignment ID from URL params
2. Fetch assignment details
3. Fetch grading configuration (if exists)
4. Based on user role:
   - **Instructor**: Fetch all submissions for the assignment
   - **Student**: Fetch their own submission

### Submission Success
1. Dialog closes after successful submission
2. Wait 1 second for backend processing
3. Refresh assignment data to show new submission
4. Update submission status and scores

## Role-Based Functionality

### Instructor/Admin Access
- View all student submissions
- See submission status and scores
- Access auto-grading configuration
- Navigate to grading interface
- View detailed submission information

### Student Access
- View assignment details and requirements
- See submission status and scores
- Submit code multiple times
- View grading results
- Understand rubrics and grading criteria

## Configuration Options

### Auto-Grading Display
When auto-grading is enabled:
- Rubrics tab is visible
- Shows all configured rubrics
- Displays weight distribution
- Shows maximum points per rubric
- Supports all rubric types (TEST_SUITE, OUTPUT_MATCH, CODE_ANALYSIS, MANUAL)

### Submission Methods
- Codespace submission (requires CodespaceSubmissionDialog)
- File upload (requires FileSubmissionDialog)
- Both methods available to students

## Error Handling

### API Errors
- Clear error messages displayed in Alert component
- Error dismissal option
- Graceful fallback for missing data
- Retry capability through refresh mechanisms

### Missing Data Handling
- Optional fields (rubrics, grading config) handled gracefully
- Tabs conditionally rendered based on available data
- Empty states with helpful messages

## Testing Considerations

### Instructor View Testing
1. Navigate to assignment from module page
2. Verify all enrolled students appear in submissions table
3. Check submission statuses display correctly
4. Verify scores and dates show when available
5. Test "View Submissions" navigation
6. Test "Auto-Grade Config" navigation

### Student View Testing
1. Navigate to assignment from module page
2. Verify assignment details display correctly
3. Test submission dialogs open properly
4. Submit code and verify status updates
5. Check previous submission appears
6. Test resubmission functionality
7. Verify grading results are accessible

### Edge Cases
1. Assignment with no submissions yet
2. Assignment with no auto-grading configured
3. Assignment with overdue date
4. Assignment with GitHub template only
5. Assignment with starter code only
6. Assignment with both template and starter code
7. Student viewing their own first submission
8. Student viewing after resubmission

## Performance Considerations

### Data Fetching Strategy
- **Parallel Fetching**: Assignment, config, and submissions fetched in parallel
- **Graceful Degradation**: Missing config doesn't prevent page load
- **Caching**: Consider caching assignment data with refresh option

### Rendering Optimization
- **Conditional Rendering**: Tabs only render when needed
- **Table Virtualization**: Consider for large submission lists (100+ students)
- **Lazy Loading**: Rubrics tab loads on demand

## Security Considerations

### Authorization
- **Route Protection**: Requires authentication
- **Role-Based Access**: Instructors see all submissions, students see only theirs
- **Ownership Check**: Students can only see assignments in their courses

### Data Exposure
- **Reference Code**: Hidden from students (only in instructor views if needed)
- **Hidden Tests**: If hidden test cases exist, they're not shown to students
- **Email Protection**: Student emails shown only to instructors

## Future Enhancements

### Potential Features
1. **Rubric Weighting Calculator**: Show how scores combine
2. **Submission History**: View previous submissions side-by-side
3. **Inline Code Diff**: Compare student vs reference implementation
4. **Automated Feedback**: Show generated counterexamples
5. **Grading Statistics**: Class-wide submission statistics
6. **Deadline Reminders**: Alert when deadline approaching
7. **Batch Grading**: Grade multiple submissions at once
8. **Plagiarism Detection**: Check for code similarity
9. **Submission Comments**: Instructor feedback on submissions
10. **Submission Attachments**: Allow multiple files per submission

## File Location

**Frontend Component**: `frontend/src/pages/AssignmentDetail.tsx`
**Route Configuration**: `frontend/src/config/routesConfig.tsx`
**Route Path**: `/modules/:moduleId/assignments/:assignmentId`

## Git Commit Information

Commit: 89a3157
- Implemented AssignmentDetail.tsx (750+ lines)
- Added routing configuration
- Updated ModuleView linking
- 3 files changed, 11 insertions

## Related Documentation

- `INSTRUCTOR_AUTO_GRADING_GUIDE.md` - Auto-grading configuration
- `AUTO_GRADING_CONFIG_INTEGRATION.md` - Integration details
- `QUICK_START_TESTING.md` - Testing procedures

## Support

For issues or questions:
1. Review this guide for feature overview
2. Check component code for implementation details
3. Review related documentation
4. Check git history for changes
