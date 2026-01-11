# Troubleshooting Preview Codespace Feature

## Common Issues and Solutions

### 1. "Failed to create preview codespace" Error

This generic error can have multiple causes. Check the backend console logs for detailed error messages that start with `[Preview]`.

#### Possible Causes:

**A. No GitHub Access Token**
- Error: "GitHub access token not found"
- Solution: Reconnect your GitHub account
  1. Log out of the platform
  2. Log back in using GitHub OAuth
  3. Try the preview again

**B. Assignment Has No Code**
- Error: "Assignment has no skeleton code or repository template"
- Solution: Edit the assignment to add either:
  - Skeleton code (use the "Code Input" tab when creating/editing)
  - OR a GitHub repository URL (use the "GitHub Repository" tab)

**C. Invalid Repository URL**
- Error: "Invalid repository URL"
- Solution: Check that the GitHub repository URL is in the correct format:
  - ✅ Correct: `https://github.com/username/repo-name`
  - ❌ Wrong: `github.com/username/repo-name`
  - ❌ Wrong: `http://github.com/username/repo-name`

**D. Repository Not Found**
- Error: "Repository not found"
- Solutions:
  - Verify the repository exists on GitHub
  - Check that you have access to the repository
  - For template repos: Make sure the repo is public or you're a collaborator

**E. GitHub API Rate Limit**
- Error: "GitHub API rate limit exceeded"
- Solution: Wait 30-60 minutes before trying again

**F. GitHub Authentication Failed**
- Error: "GitHub authentication failed"
- Solution: Your GitHub token may have expired
  1. Go to GitHub Settings → Applications
  2. Revoke access for the LMS app
  3. Log back into the LMS
  4. Reauthorize GitHub access

**G. Permission Denied**
- Error: "Only the course instructor can preview assignments"
- Solution: Only the course owner or platform admins can preview. Contact your administrator if you believe this is an error.

### 2. Codespace Creates But Doesn't Open

**Symptom**: The button says "Launching..." but nothing happens

**Solutions**:
- Check if pop-ups are blocked in your browser
- Look for a browser notification asking to allow pop-ups
- Try holding Ctrl (Windows) or Cmd (Mac) while clicking the button
- Check the browser console (F12) for errors

### 3. Skeleton Code Preview Creates Multiple Repos

**Symptom**: Your GitHub account has many `preview-*` repositories

**This is expected behavior!** Each preview creates a temporary repository.

**Solution**: Manually delete preview repos from your GitHub account:
1. Go to GitHub → Your Repositories
2. Find repos starting with `preview-`
3. Delete them individually or keep them for reference

**Future Enhancement**: Auto-cleanup is planned

### 4. Checking Backend Logs

To see detailed error messages:

1. Open the backend console where you ran `npm run dev`
2. Look for lines starting with `[Preview]`
3. The logs will show exactly where the process failed

Example log output:
```
[Preview] Starting preview codespace creation { userId: '123', assignmentId: '456' }
[Preview] Assignment details { id: '456', title: 'Test', hasSkeletonCode: true, ... }
[Preview] Creating temporary repo with skeleton code
[Preview] Repository name: preview-test-1699999999
[Preview] Error creating preview codespace: <ERROR DETAILS>
```

### 5. Testing Checklist

Before reporting an issue, verify:

- [ ] You're logged in as an instructor or admin
- [ ] The assignment has either skeleton code OR a GitHub repo URL
- [ ] Your GitHub token is valid (try logging out and back in)
- [ ] The repository URL (if used) is correct and accessible
- [ ] You've checked the backend console for `[Preview]` logs
- [ ] Browser pop-ups are not blocked
- [ ] You have GitHub Codespaces enabled on your account

## Manual Test Cases

### Test 1: Skeleton Code Preview
1. Create an assignment with skeleton code:
   - Title: "Test Preview"
   - Code Tab → File Name: `test.js`
   - Code: `console.log('Hello World');`
2. Save the assignment
3. Click "Preview Student View"
4. **Expected**: New repo created, codespace opens with `test.js`

### Test 2: GitHub Template Preview
1. Create an assignment with GitHub URL:
   - Title: "Git Template Test"
   - GitHub Tab → URL: `https://github.com/github/gitignore`
2. Save the assignment
3. Click "Preview Student View"
4. **Expected**: Codespace opens with the template repository

### Test 3: Error Handling
1. Create an assignment with NO code and NO URL
2. Save it
3. Click "Preview Student View"
4. **Expected**: Error message: "Assignment has no skeleton code or repository template"

## Getting Help

If none of these solutions work:

1. **Collect Information**:
   - Error message shown in UI
   - Backend console logs (lines with `[Preview]`)
   - Browser console errors (F12)
   - Assignment details (has code? has repo URL?)

2. **Check Documentation**:
   - Full docs: `docs/features/TUTOR_PREVIEW_CODESPACE.md`
   - Quick start: `docs/guides/TUTOR_PREVIEW_QUICKSTART.md`

3. **Contact Support**:
   - Provide the information from step 1
   - Include your user role (instructor/admin)
   - Mention which assignment you're trying to preview

## Quick Debug Command

Run this in your backend terminal to check if GitHub API is accessible:

```bash
curl -H "Authorization: token YOUR_GITHUB_TOKEN" https://api.github.com/user
```

Replace `YOUR_GITHUB_TOKEN` with your actual token (from database or GitHub settings).

If this fails, your GitHub token may be invalid.
