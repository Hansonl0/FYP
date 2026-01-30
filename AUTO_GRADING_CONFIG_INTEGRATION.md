# Auto-Grading Configuration Integration Guide

## Overview

This guide shows how to integrate the auto-grading configuration UI (`AutoGradingConfig.tsx`) into your assignment creation and submission management pages.

## Components Created

### Backend
1. **`grading-config.service.ts`** (415 lines)
   - Service for managing auto-grading configurations
   - Methods: getGradingConfig, updateGradingConfig, toggleAutoGrading
   - Methods: createRubric, deleteRubric, addTestCases, deleteTestCase
   - Methods: validateGradingConfig, exportConfig, importConfig

2. **`grading-config.routes.ts`** (302 lines)
   - API endpoints for configuration management
   - 8 routes for full CRUD operations on grading configs

### Frontend
1. **`AutoGradingConfig.tsx`** (735 lines)
   - Reusable React component
   - Full UI for configuring auto-grading
   - Add/edit rubrics and test cases
   - Export/import configurations

## Backend Setup

### Step 1: Register Routes

Edit `backend/src/index.ts` and add:

```typescript
import gradingConfigRoutes from './routes/grading-config.routes';

// After other routes
app.use('/api', gradingConfigRoutes);
```

### Step 2: API Endpoints Available

```
GET    /api/assignments/:id/grading-config
PUT    /api/assignments/:id/grading-config
POST   /api/assignments/:id/grading-config/toggle
POST   /api/assignments/:id/grading-config/rubrics
DELETE /api/grading-config/rubrics/:id
POST   /api/grading-config/rubrics/:id/test-cases
DELETE /api/grading-config/test-cases/:id
POST   /api/assignments/:id/grading-config/export
POST   /api/assignments/:id/grading-config/import
POST   /api/assignments/:id/grading-config/validate
```

## Frontend Setup

### Step 1: Add Component to Assignment Creation Page

If you have a component like `CreateAssignment.tsx` or similar:

```typescript
import AutoGradingConfig from '../components/AutoGradingConfig';

// Inside your component
const CreateAssignment: React.FC = () => {
  const [assignmentId, setAssignmentId] = useState<string | null>(null);

  const handleCreateAssignment = async (data) => {
    // Create assignment...
    const assignment = await createAssignment(data);
    setAssignmentId(assignment.id);
  };

  return (
    <Container>
      <Box sx={{ mb: 3 }}>
        <AssignmentForm onSubmit={handleCreateAssignment} />
      </Box>

      {assignmentId && (
        <Box sx={{ mb: 3 }}>
          <AutoGradingConfig 
            assignmentId={assignmentId}
            onSave={(config) => {
              console.log('Config saved:', config);
              // Optionally refresh or update state
            }}
          />
        </Box>
      )}
    </Container>
  );
};
```

### Step 2: Add Component to Submission Management Page

If you have a component like `SubmissionManagement.tsx`:

```typescript
import AutoGradingConfig from '../components/AutoGradingConfig';

// Inside your submission details view
const SubmissionManagement: React.FC = () => {
  const { assignmentId } = useParams();

  return (
    <Container>
      {/* Existing submission details */}
      <Box sx={{ mb: 3 }}>
        <SubmissionDetails assignmentId={assignmentId} />
      </Box>

      {/* Auto-Grading Configuration */}
      <Box sx={{ mb: 3 }}>
        <AutoGradingConfig 
          assignmentId={assignmentId}
          readOnly={false}  // Allow editing
        />
      </Box>
    </Container>
  );
};
```

### Step 3: Add Component in Edit Assignment Page

If you have an edit view:

```typescript
import AutoGradingConfig from '../components/AutoGradingConfig';

const EditAssignment: React.FC = () => {
  const { assignmentId } = useParams();

  return (
    <Container>
      <Tabs>
        <Tab label="Basic Info">
          <AssignmentForm assignmentId={assignmentId} />
        </Tab>
        
        <Tab label="Auto-Grading">
          <AutoGradingConfig assignmentId={assignmentId} />
        </Tab>
      </Tabs>
    </Container>
  );
};
```

## Configuration Structure

The component manages this configuration structure:

```typescript
interface GradingConfig {
  assignmentId: string;
  autoGradingEnabled: boolean;
  language?: string;  // javascript, typescript, python, java
  referenceCode?: string;  // Or reference repo URL
  referenceRepo?: string;
  testCases?: TestCase[];
  gradingRubrics?: GradingRubricConfig[];
  timeoutMs?: number;
  generateBoundaryTests?: boolean;
  generateCounterexamples?: boolean;
}

interface GradingRubricConfig {
  id?: string;
  name: string;
  type: 'TEST_SUITE' | 'OUTPUT_MATCH' | 'CODE_ANALYSIS' | 'MANUAL';
  description?: string;
  weight: number;  // 0-1, sum must equal 1.0
  maxScore: number;  // e.g., 100
  testCases: TestCase[];
}

interface TestCase {
  name: string;
  input: any;  // JSON input
  expectedOutput?: any;  // Expected JSON output
  description?: string;
  timeout?: number;  // milliseconds
  weight?: number;  // within rubric
  isHidden?: boolean;
}
```

## Features

### Auto-Grading Configuration UI Provides:

1. **Enable/Disable Toggle**
   - Quick on/off switch for auto-grading

2. **Basic Settings**
   - Language selection (JS, TS, Python, Java)
   - Timeout configuration (default: 60000ms)
   - Reference repo URL or code paste
   - Timeout per submission

3. **Rubric Management**
   - Add/delete rubrics
   - Configure rubric type, weight, max score
   - Automatic weight validation (must sum to 1.0)

4. **Test Case Management**
   - Add test cases to each rubric
   - JSON input/output definition
   - Timeout per test
   - Weight within rubric
   - Hide test before submission

5. **Import/Export**
   - Export configuration as JSON
   - Import configuration from JSON file
   - Share configurations between assignments

6. **Validation**
   - Validates configuration before saving
   - Shows specific validation errors
   - Prevents invalid weight distributions

## Usage Examples

### Example 1: Simple Function Testing (JavaScript)

```json
{
  "assignmentId": "abc123",
  "autoGradingEnabled": true,
  "language": "javascript",
  "referenceCode": "function max(a, b) { return a > b ? a : b; }",
  "timeoutMs": 60000,
  "generateBoundaryTests": true,
  "generateCounterexamples": true,
  "gradingRubrics": [
    {
      "name": "Output Correctness",
      "type": "TEST_SUITE",
      "weight": 0.8,
      "maxScore": 80,
      "testCases": [
        {
          "name": "Basic case",
          "input": { "a": 5, "b": 3 },
          "expectedOutput": 5,
          "timeout": 5000
        },
        {
          "name": "Boundary case",
          "input": { "a": 5, "b": 5 },
          "expectedOutput": 5,
          "timeout": 5000
        }
      ]
    },
    {
      "name": "Code Quality",
      "type": "CODE_ANALYSIS",
      "weight": 0.2,
      "maxScore": 20,
      "testCases": []
    }
  ]
}
```

### Example 2: Java Program (Multiple Classes)

```json
{
  "assignmentId": "def456",
  "autoGradingEnabled": true,
  "language": "java",
  "referenceRepo": "https://github.com/teacher/assignment-reference",
  "gradingRubrics": [
    {
      "name": "Functionality",
      "type": "TEST_SUITE",
      "weight": 0.7,
      "maxScore": 70,
      "testCases": [...]
    },
    {
      "name": "Design",
      "type": "CODE_ANALYSIS",
      "weight": 0.2,
      "maxScore": 20,
      "testCases": []
    },
    {
      "name": "Documentation",
      "type": "MANUAL",
      "weight": 0.1,
      "maxScore": 10,
      "testCases": []
    }
  ]
}
```

## Integration Checklist

- [ ] Import AutoGradingConfig component in assignment page
- [ ] Add to assignment creation page (after assignment created)
- [ ] Add to submission management page
- [ ] Add to assignment edit page (optional tab)
- [ ] Register `grading-config.routes.ts` in backend
- [ ] Ensure `grading-config.service.ts` is exported properly
- [ ] Test configuration creation and updates
- [ ] Test import/export functionality
- [ ] Test validation (weight sum, required fields)
- [ ] Test with different languages (JS, Java, Python)
- [ ] Test auto-grading triggers when enabled
- [ ] Verify results display in submission view

## API Response Examples

### GET /api/assignments/:id/grading-config

```json
{
  "config": {
    "assignmentId": "abc123",
    "autoGradingEnabled": true,
    "language": "javascript",
    "referenceCode": "...",
    "timeoutMs": 60000,
    "gradingRubrics": [
      {
        "id": "rubric-1",
        "name": "Output Correctness",
        "type": "TEST_SUITE",
        "weight": 0.8,
        "maxScore": 80,
        "testCases": [
          {
            "name": "Basic case",
            "input": {...},
            "expectedOutput": {...}
          }
        ]
      }
    ]
  }
}
```

### PUT /api/assignments/:id/grading-config

```json
{
  "success": true,
  "config": {...},
  "message": "Grading configuration updated successfully"
}
```

## Troubleshooting

### Configuration not saving?
- Check browser console for API errors
- Verify assignment exists
- Ensure you have instructor/admin role
- Check network tab for failed requests

### Validation failing?
- Ensure rubric weights sum to 1.0
- Check that all rubrics have at least one test case
- Verify language is selected
- Ensure reference code or repo is provided

### Test cases not showing?
- Refresh the page
- Check if rubric has test cases in database
- Verify rubric ID in database

## Next Steps

After integrating:
1. Test configuration UI in assignment creation
2. Test configuration updates in submission management
3. Verify auto-grading triggers correctly
4. Display grading results in submission view
5. Show counterexamples to students
6. Add configuration templates for instructors

## Support

For issues or questions about auto-grading configuration:
1. Check DEPLOYMENT_AUTO_GRADING.md for deployment info
2. Review ARCHITECTURE_SUMMARY.md for system design
3. See DUAL_TRACK_QUICK_REFERENCE.md for development workflow
