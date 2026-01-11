# Quick Reference Card

**For:** Developers joining the project  
**Goal:** Get up to speed in 5 minutes

---

## 🎯 What is this?

An **instructor-managed LMS** that integrates GitHub Codespaces for coding education.

**Key difference from Coursera/Udemy:** Instructors assign students to courses (no self-enrollment).

---

## 🏗️ Architecture

```
Frontend (React + MUI)  ←→  Backend (Express + Prisma)  ←→  PostgreSQL
         ↓                           ↓
    Port 5173                   Port 3000
                                     ↓
                            GitHub API (OAuth, Repos, Codespaces)
```

---

## 🚀 Quick Start

```bash
# 1. Install
npm install

# 2. Setup database
cd backend
cp .env.example .env
# Edit .env with your credentials
npm run migrate
npm run seed

# 3. Run
cd ..
npm run dev
```

**Access:**
- Frontend: http://localhost:5173
- Backend: http://localhost:3000/api

---

## 📊 Database Models (9 Total)

1. **User** - Students, instructors, admins
2. **Course** - Courses created by instructors
3. **CourseEnrollment** - Student-course assignments
4. **Module** - Course sections
5. **ModuleTemplate** - Reusable module library
6. **TemplateAssignment** - Default assignments in templates
7. **Assignment** - Coding assignments
8. **AssignmentSubmission** - Student submissions
9. **Codespace** - GitHub Codespace tracking

---

## 🎭 User Roles

| Role | Can Do |
|------|--------|
| **STUDENT** | View assigned courses, submit assignments, launch codespaces |
| **INSTRUCTOR** | Create courses, assign students, create modules/assignments, grade |
| **ADMIN** | Everything + manage users and all courses |

---

## 🌐 Key API Endpoints

### Enrollment (Core Feature)
```
POST   /api/courses/:id/students           # Assign students
GET    /api/courses/:id/students           # List enrolled
DELETE /api/courses/:id/students/:sid      # Remove student
GET    /api/students/me/courses            # Student's courses
```

### Modules
```
POST   /api/courses/:id/modules            # Create module
POST   /api/courses/:id/modules/from-template  # From template
PUT    /api/courses/:id/modules/reorder    # Reorder
```

### Assignments
```
POST   /api/modules/:id/assignments        # Create
POST   /api/assignments/:id/submit         # Submit
PUT    /api/submissions/:id/grade          # Grade
```

### GitHub Integration
```
POST   /api/assignments/:id/fork           # Fork template
POST   /api/assignments/:id/codespace      # Launch codespace
```

**Full list:** See `docs/development/API_REFERENCE.md`

---

## 🎨 Frontend Routes

### Student
- `/dashboard` - Assigned courses only
- `/courses/:id` - Course content

### Instructor
- `/courses` - All courses
- `/courses/:id/enrollment` - Manage students ⭐
- `/module-library` - Template library ⭐
- `/courses/:id/modules` - Manage modules

---

## 🔑 Key Features

✅ **Instructor-managed enrollment** - Assign students to courses  
✅ **Module templates** - Reusable content library  
✅ **Skeleton code** - Starter code in assignments  
✅ **One-click fork** - Fork assignment templates  
✅ **One-click codespace** - Launch coding environment  
✅ **GitHub OAuth** - Login with GitHub  
✅ **Grading system** - Grade + feedback

---

## 📁 Project Structure

```
codespace-learning-platform/
├── backend/                      # Express API
│   ├── src/
│   │   ├── services/            # Business logic ⭐
│   │   ├── routes/              # API routes
│   │   └── middleware/          # Auth, validation
│   └── prisma/schema.prisma     # Database schema ⭐
│
├── frontend/                     # React app
│   ├── src/
│   │   ├── pages/               # Page components
│   │   ├── components/          # Reusable components
│   │   └── services/            # API calls
│
└── docs/                         # Documentation
    ├── SYSTEM_OVERVIEW.md       # Read this first! ⭐
    ├── development/
    │   └── API_REFERENCE.md     # All endpoints
    └── features/                # Feature docs
```

---

## 🔄 Student Assignment Workflow

```
1. Instructor creates assignment with GitHub template
2. Instructor assigns students to course
   ↓
3. Student sees assignment
4. Student clicks "Fork Template" → repo forked to their account
5. Student clicks "Launch Codespace" → VS Code in browser
6. Student codes solution
7. Student submits repo URL
   ↓
8. Instructor grades + provides feedback
9. Student views grade
```

---

## 🛠️ Common Tasks

### Create a new API endpoint
1. Add route in `backend/src/routes/`
2. Add controller in `backend/src/controllers/`
3. Add service logic in `backend/src/services/`
4. Add middleware if needed
5. Register route in `backend/src/index.ts`

### Add a new frontend page
1. Create component in `frontend/src/pages/`
2. Add route in `frontend/src/App.tsx`
3. Add navigation link if needed
4. Create API service call in `frontend/src/services/`

### Add a database model
1. Update `backend/prisma/schema.prisma`
2. Run `npx prisma migrate dev --name your_migration_name`
3. Run `npx prisma generate`
4. Restart backend server

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check if port 3000 is in use
netstat -ano | findstr :3000

# Check database connection
psql -U postgres -d codespace_lms
```

### Frontend won't start
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Database issues
```bash
cd backend
npx prisma migrate reset  # WARNING: Deletes all data
npm run migrate
npm run seed
```

---

## 📚 Essential Reading

1. **[SYSTEM_OVERVIEW.md](SYSTEM_OVERVIEW.md)** - Complete system documentation
2. **[API_REFERENCE.md](development/API_REFERENCE.md)** - All API endpoints
3. **[SETUP.md](setup/SETUP.md)** - Installation guide
4. **[CORE_FUNCTIONALITY.md](development/CORE_FUNCTIONALITY.md)** - Feature checklist

---

## 🎓 Key Concepts

### Instructor-Managed Model
- Students **do not browse** courses
- Students **do not self-enroll**
- Instructors **assign** students to their courses
- Like a university system, not a MOOC

### Module Templates
- Create reusable module content
- Add to multiple courses
- Assignments auto-copy when used
- Public (all instructors) or Private (only you)

### Skeleton Code
- Starter code provided in assignments
- Can be:
  - GitHub template repository URL
  - Direct code input with language/filename
- Students fork/clone to start working

---

## 💡 Pro Tips

- Use Postman/Thunder Client to test API endpoints
- Check browser console for frontend errors
- Use Prisma Studio to view database: `npx prisma studio`
- Read commit messages for recent changes
- All new features have documentation in `docs/features/`

---

## 🆘 Need Help?

1. Check `docs/SYSTEM_OVERVIEW.md` for comprehensive info
2. Search `docs/features/` for specific feature docs
3. Check `docs/history/` for what's been implemented
4. Look at existing code for patterns
5. Check GitHub issues

---

**Last Updated:** January 11, 2026  
**Quick Reference Version:** 1.0
