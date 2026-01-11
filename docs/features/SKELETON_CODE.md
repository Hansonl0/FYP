# Skeleton Code Options for Tutors

## Current Implementation: GitHub Repository ✅

**How it works:**
1. Tutor creates a GitHub repository with starter code
2. Tutor makes it a template repository (Settings → Template repository checkbox)
3. Tutor pastes the GitHub URL in assignment creation
4. Students fork the repository
5. Students launch Codespace from their fork

**Example workflow:**
```
Tutor Repository: github.com/instructor/react-todo-template
↓ Student forks
Student Repository: github.com/student/react-todo-template
↓ Launch Codespace
Codespace opens with full project ready
```

---

## Option 1: Direct Code Input (Easiest to Add)

### UI Enhancement:
Add tabs in assignment creation dialog:

```typescript
<Tabs>
  <Tab label="GitHub Repository" />
  <Tab label="Code Snippet" />
</Tabs>

// Tab 1: GitHub URL (current)
<TextField
  label="GitHub Repository URL"
  placeholder="https://github.com/username/repo"
/>

// Tab 2: Code snippet (new)
<TextField
  multiline
  rows={15}
  label="Starter Code"
  placeholder="Paste your skeleton code here..."
/>
<FormControl>
  <InputLabel>Language</InputLabel>
  <Select>
    <MenuItem value="javascript">JavaScript</MenuItem>
    <MenuItem value="python">Python</MenuItem>
    <MenuItem value="java">Java</MenuItem>
  </Select>
</FormControl>
```

### Backend Changes:
```prisma
model Assignment {
  // ... existing fields
  repoTemplate   String?  // GitHub URL
  skeletonCode   String?  // Direct code input
  codeLanguage   String?  // Language for syntax highlighting
}
```

### Auto-create Repo from Code:
When student starts assignment, automatically:
1. Create a new repo in student's account
2. Push the skeleton code
3. Launch Codespace

---

## Option 2: Multiple File Upload

### UI:
```typescript
<Button component="label">
  Upload Files
  <input
    type="file"
    multiple
    hidden
    accept=".js,.py,.java,.html,.css"
  />
</Button>

// Show uploaded files
<List>
  {files.map(file => (
    <ListItem>
      <ListItemText primary={file.name} />
      <IconButton onClick={() => removeFile(file)}>
        <DeleteIcon />
      </IconButton>
    </ListItem>
  ))}
</List>
```

### Backend:
```typescript
// Store files in database or S3
POST /api/assignments/:id/files
Content-Type: multipart/form-data

// Create structure:
project/
├── index.html
├── style.css
├── script.js
└── README.md
```

---

## Option 3: Project Template Library

Create pre-made templates tutors can choose from:

```typescript
const TEMPLATES = [
  {
    id: 'react-starter',
    name: 'React + TypeScript Starter',
    repo: 'github.com/platform/react-ts-template',
    description: 'Basic React app with TypeScript',
  },
  {
    id: 'python-flask',
    name: 'Python Flask API',
    repo: 'github.com/platform/flask-api-template',
    description: 'REST API with Flask',
  },
  {
    id: 'node-express',
    name: 'Node.js + Express',
    repo: 'github.com/platform/node-express-template',
    description: 'Express server with TypeScript',
  },
];

// In assignment creation:
<Autocomplete
  options={TEMPLATES}
  renderInput={(params) => (
    <TextField {...params} label="Select Template" />
  )}
/>
```

---

## Option 4: Hybrid Approach (Recommended)

Combine all methods with priority:

1. **GitHub Repo** (if provided) ← Use this first
2. **Code Snippet** (if provided) → Auto-create repo
3. **Template Library** (if selected) → Use platform template
4. **Uploaded Files** (if provided) → Bundle and create repo

### Assignment Creation Flow:
```
┌─────────────────────────────┐
│  Create Assignment          │
├─────────────────────────────┤
│  □ Use GitHub Repository    │  ← Manual repo
│  □ Paste Code Snippet       │  ← Quick single file
│  □ Choose Template          │  ← Pre-made projects
│  □ Upload Files             │  ← Existing materials
└─────────────────────────────┘
```

---

## Quick Implementation Guide

### Phase 1: Add Code Snippet (30 min)
1. Update `ManageModules.tsx` - Add textarea for code
2. Update `Assignment` model - Add `skeletonCode` field
3. Update API endpoint - Accept code field
4. Create GitHub repo from code on student fork

### Phase 2: Template Library (1 hour)
1. Create platform templates on GitHub
2. Add template dropdown to UI
3. Link templates to assignments

### Phase 3: File Upload (2-3 hours)
1. Set up file storage (S3/Azure)
2. Add file upload component
3. Create repo from uploaded files
4. Handle file management

---

## Storage Comparison

### GitHub Repository (Current):
- **Storage:** Free (on GitHub)
- **Bandwidth:** GitHub's responsibility
- **Limit:** Unlimited
- **Cost:** $0

### Direct Code Storage:
- **Storage:** Your database
- **Bandwidth:** Your server
- **Limit:** Database size
- **Cost:** Database costs

### File Upload (S3):
- **Storage:** ~$0.023/GB/month
- **Bandwidth:** ~$0.09/GB transfer
- **Limit:** Unlimited
- **Cost:** Pay as you grow

---

## Security Considerations

### GitHub Repo:
✅ GitHub handles security
✅ Private repos supported
✅ Access control via GitHub

### File Upload:
⚠️ Need virus scanning
⚠️ File type validation
⚠️ Size limits
⚠️ Storage security

---

## Recommendation

**For your platform, stick with GitHub repos but add these enhancements:**

1. **Template Library** - Pre-made starter templates
2. **Code Snippet Option** - For simple exercises
3. **Documentation** - Guide tutors on creating template repos

### Why GitHub is best:
- Zero storage costs
- Built-in version control
- Seamless Codespace integration
- Students learn Git (educational benefit!)
- No maintenance overhead
- Scales infinitely

### Make it easier for tutors:
- Video tutorial on creating template repos
- One-click template creation from platform
- Sample templates to clone
- GitHub integration helper

---

## Example Template Repositories to Create

```
platform-templates/
├── html-css-starter/        # Basic web page
├── react-typescript/        # React + TS
├── python-flask-api/        # Flask REST API
├── node-express-api/        # Express API
├── java-spring-boot/        # Spring Boot app
├── django-web-app/          # Django project
└── nextjs-fullstack/        # Next.js app
```

Each with:
- README with instructions
- `.devcontainer` for Codespaces
- Starter code with TODOs
- Basic test setup

---

## Implementation Priority

### ✅ Now (Already Done):
- GitHub repository URL field

### 🚀 Next (Quick wins):
1. Template library dropdown
2. Code snippet textarea
3. Better documentation

### 📅 Later (Nice to have):
4. File upload
5. Visual code editor
6. Auto-generate repos from code

---

**Bottom line:** GitHub repos are the best solution. Focus on making them easier to use rather than adding alternative methods.
