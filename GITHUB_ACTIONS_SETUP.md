# GitHub Actions Auto-Grading Setup

## Overview

The platform uses GitHub Actions to execute student code and provide real-time grading feedback. This document explains how to set up auto-grading for assignments.

## How It Works

1. **Student submits code** → Platform triggers GitHub Actions workflow
2. **GitHub Actions runs tests** → Executes student code in isolated runner
3. **Results sent via webhook** → Platform receives stdout/stderr and test results
4. **Grading displayed** → Students and instructors see detailed execution output

---

## Setup Instructions

### 1. Add Environment Variables

Add these to your `.env` file:

```bash
# Backend URL (for webhook callbacks)
BACKEND_URL=http://your-domain.com  # Or use ngrok for local development

# Webhook secret for authentication
WEBHOOK_SECRET=your-random-secret-key-here

# GitHub token (Personal Access Token with repo and workflow permissions)
GITHUB_TOKEN=ghp_your_github_token_here
```

### 2. Workflow Template Files

The platform automatically adds these files to student repositories:

- `.github/workflows/auto-grade.yml` - GitHub Actions workflow
- `test-runner.js` or `test-runner.py` - Test execution script

**Location:** `backend/templates/`

### 3. For Local Development (Webhook Testing)

Use **ngrok** to expose your local backend:

```bash
# Install ngrok
npm install -g ngrok

# Expose port 3000
ngrok http 3000

# Copy the HTTPS URL to BACKEND_URL in .env
# Example: https://abc123.ngrok.io
```

---

## Creating Auto-Gradable Assignments

### Step 1: Create Assignment with Test Cases

When creating an assignment via the platform:

1. Enable **Auto-Grading**
2. Add **Grading Rubrics** with type `OUTPUT_MATCH` or `TEST_SUITE`
3. Add **Test Cases** to each rubric:
   - **Name:** Test case name
   - **Input:** Input data for the function
   - **Expected Output:** What the function should return

Example test case:
```json
{
  "name": "Test: Add two numbers",
  "input": "5, 3",
  "expectedOutput": "8"
}
```

### Step 2: Template Repository Structure

Instructor creates a template repository with:

```
my-assignment-template/
├── .github/
│   └── workflows/
│       └── auto-grade.yml      # Copied from backend/templates/
├── test-runner.js              # Copied from backend/templates/
├── README.md                   # Assignment instructions
└── index.js                    # Starter code (student fills this in)
```

**index.js example (JavaScript):**
```javascript
// Student implements this function
function solve(input) {
  // TODO: Implement solution
  return input;
}

module.exports = solve;
```

**solution.py example (Python):**
```python
def solve(input_data):
    """Student implements this function"""
    # TODO: Implement solution
    return input_data
```

### Step 3: Student Workflow

1. Student forks the template repository
2. Student implements their solution
3. Student submits via the platform
4. Platform triggers auto-grading
5. Results appear in 1-2 minutes

---

## Supported Languages

Currently supported:
- **JavaScript/TypeScript** (Node.js 20)
- **Python** (3.11)
- **Java** (17)

To add more languages, update `.github/workflows/auto-grade.yml`:

```yaml
- name: Setup Go
  if: ${{ github.event.inputs.language == 'go' }}
  uses: actions/setup-go@v4
  with:
    go-version: '1.21'
```

---

## Test Runner Scripts

### JavaScript (`test-runner.js`)

The test runner:
1. Reads `tests.json` (created by workflow)
2. Imports student's solution file
3. Runs each test case
4. Captures stdout/stderr
5. Saves results to `results.json`

**Looks for these files in order:**
- `index.js`
- `solution.js`
- `main.js`
- `app.js`

**Expects exported function:**
```javascript
module.exports = function(input) { /* ... */ }
// OR
module.exports.solve = function(input) { /* ... */ }
```

### Python (`test-runner.py`)

Same process as JavaScript.

**Looks for these files:**
- `solution.py`
- `main.py`
- `index.py`
- `app.py`

**Expects function:**
```python
def solve(input_data):
    # ...
```

---

## Debugging

### View Workflow Runs

Students and instructors can see workflow execution in GitHub:
- Go to repository → **Actions** tab
- Click on the workflow run
- Download artifacts for test results

### Common Issues

**1. "Workflow not found" error**
- Ensure `.github/workflows/auto-grade.yml` exists in the repo
- Check that the file is on the `main` (or `master`) branch

**2. Webhook not receiving results**
- Check `BACKEND_URL` is correct and accessible
- Verify `WEBHOOK_SECRET` matches in both backend and workflow
- For local dev, ensure ngrok is running

**3. Tests failing unexpectedly**
- Check test case input/output format
- Verify student function name matches what test-runner expects
- View stdout/stderr in grading results page

---

## API Endpoints

### Trigger Auto-Grading
```
POST /api/submissions/:id/grade-auto
```

### Webhook (Receives Results)
```
POST /api/webhooks/grading-results
Headers: Authorization: Bearer WEBHOOK_SECRET
Body: {
  submission_id, stdout, stderr, exit_code,
  test_results, execution_time, workflow_run_id
}
```

### Get Grading Results
```
GET /api/submissions/:id/grading-results
```

---

## Security Considerations

✅ **GitHub Actions runners are isolated** - Each workflow runs in a fresh VM

✅ **Network disabled** - Code cannot make external network requests

✅ **Time limits** - Workflows timeout after 10 minutes

✅ **Webhook authentication** - Results verified with secret token

✅ **Hidden tests** - Test cases can be marked `isHidden: true` to hide from students

---

## Costs

- **GitHub Actions** is free for public repositories
- Private repos get 2,000 minutes/month on Free plan
- Educational institutions get unlimited minutes with GitHub Education

---

## Future Enhancements

- [ ] Support for custom Docker images
- [ ] Code coverage reporting
- [ ] Memory usage tracking
- [ ] Plagiarism detection integration
- [ ] LLM-based code review feedback

---

## Troubleshooting

If auto-grading isn't working:

1. **Check backend logs** for errors
2. **View GitHub Actions logs** in the repository
3. **Test webhook locally** with curl:
   ```bash
   curl -X POST http://localhost:3000/api/webhooks/grading-results \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer your-secret" \
     -d '{"submission_id":"test","stdout":"Hello","stderr":"","exit_code":0}'
   ```
4. **Verify environment variables** are set correctly

---

## Support

For issues or questions:
- Check GitHub Actions workflow logs
- Review backend console logs
- Ensure all environment variables are configured

---

**Last Updated:** January 2026
