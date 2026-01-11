# Migration: Add Skeleton Code Support

## What's New?

Tutors can now choose between two methods for providing starter code:
1. **GitHub Repository** (existing) - Provide a GitHub repo URL
2. **Code Input** (NEW!) - Paste code directly into the platform

## Database Changes

New fields added to `Assignment` model:
- `skeletonCode` - Direct code input (Text)
- `fileName` - Filename for the code (e.g., "index.js")
- `language` - Programming language (e.g., "javascript", "python")

## How to Apply Changes

### Step 1: Run Migration

```powershell
cd backend
npx prisma migrate dev --name add_skeleton_code_fields
```

This will:
1. Create the migration file
2. Apply changes to your database
3. Regenerate Prisma Client

### Step 2: Restart Backend

```powershell
# Stop backend (Ctrl+C)
npm run dev
```

### Step 3: Restart Frontend

```powershell
# Stop frontend (Ctrl+C)
cd ../frontend
npm run dev
```

## UI Changes

### Assignment Creation Dialog Now Has Tabs:

**Tab 1: GitHub Repository**
- Same as before
- Paste GitHub URL
- Students fork the repo

**Tab 2: Code Input** (NEW!)
- **File Name** field (e.g., "app.js", "main.py")
- **Language** dropdown (JavaScript, Python, Java, etc.)
- **Code** textarea (multiline editor)
- Students get the code when starting assignment

## Usage Example

### Option 1: GitHub Repo (For complex projects)
```
Title: Build a React TODO App
GitHub URL: https://github.com/instructor/react-todo-template
```

### Option 2: Code Input (For simple exercises)
```
Title: Implement FizzBuzz
File Name: fizzbuzz.js
Language: JavaScript
Code:
function fizzBuzz(n) {
  // TODO: Implement FizzBuzz
  // Return "Fizz" for multiples of 3
  // Return "Buzz" for multiples of 5
  // Return "FizzBuzz" for multiples of both
  // Otherwise return the number
}
```

## API Changes

### POST /api/modules/:moduleId/assignments

**Before:**
```json
{
  "title": "Assignment Title",
  "description": "Description",
  "dueDate": "2025-03-01T23:59:59Z",
  "repoTemplate": "https://github.com/user/repo"
}
```

**Now (Option 1 - GitHub):**
```json
{
  "title": "Assignment Title",
  "description": "Description",
  "repoTemplate": "https://github.com/user/repo"
}
```

**Now (Option 2 - Code Input):**
```json
{
  "title": "Assignment Title",
  "description": "Description",
  "skeletonCode": "function hello() { /* TODO */ }",
  "fileName": "index.js",
  "language": "javascript"
}
```

## How Students Use It

### With GitHub Repo:
1. View assignment
2. Click "Fork Template"
3. Click "Launch Codespace"
4. Code in forked repo

### With Code Input:
1. View assignment
2. See the skeleton code displayed
3. Click "Start Coding"
4. Platform auto-creates repo with the code
5. Launch Codespace

## Benefits

✅ **For Simple Exercises:**
- No need to create GitHub repo
- Quick setup for single-file exercises
- Perfect for coding challenges

✅ **For Complex Projects:**
- Still use GitHub repos
- Full project structure
- Version control from start

## Troubleshooting

### Migration Failed?
```powershell
cd backend
npx prisma migrate reset
npx prisma migrate dev
npm run seed
```

### Frontend Not Showing Tabs?
- Hard refresh: Ctrl+Shift+R
- Clear cache
- Restart dev server

### Backend Errors?
- Check Prisma Client is regenerated: `npx prisma generate`
- Restart backend server

## Testing

1. **Create course and module**
2. **Click "Add Assignment"**
3. **Test GitHub Tab:**
   - Paste a GitHub URL
   - Create assignment
   - Verify it saves

4. **Test Code Input Tab:**
   - Switch to "Code Input" tab
   - Enter file name: "test.js"
   - Select language: "JavaScript"
   - Paste some code
   - Create assignment
   - Verify it saves

## Success!

You'll know it's working when:
- ✅ Assignment dialog shows two tabs
- ✅ Code Input tab shows file name, language, and code fields
- ✅ Can create assignments with either method
- ✅ No database errors
