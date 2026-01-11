# Dashboard Quick Reference

## Access Points

- **Route:** `/dashboard`
- **Navigation:** Available in main sidebar/header after login

---

## Student Dashboard

### What You See
- Welcome message with your name
- Count of enrolled courses
- Average progress across all courses
- Course cards showing:
  - Course title and description
  - Your instructor's name
  - Progress bar (% complete)
  - Enrollment date

### What You Can Do
- **View Course** - Click to see course content, modules, and assignments
- See your progress at a glance
- Contact instructor if no courses are assigned

### When There Are No Courses
- Shows "No Courses Yet" message
- Prompts: "Contact your instructor to get started!"

---

## Instructor Dashboard

### What You See
- Dashboard header: "Instructor Dashboard"
- Summary statistics:
  - Total courses you manage
  - Total students enrolled across all your courses
  - Total modules across all your courses
- Course cards for each course you created showing:
  - Course title and description
  - Published/Draft status
  - Number of enrolled students
  - Number of modules

### What You Can Do
- **Manage Students** - Add/remove students from this course
- **Modules** - Create and manage course modules
- **View** - Preview the course as a student would see it
- **Edit** - Modify course settings (title, description, publish status)

### When You Have No Courses
- Shows "No Courses Yet" message
- Direct "Create Course" button to get started

---

## Role-Based Access

### Who Sees What?

| User Role | Dashboard View |
|-----------|---|
| STUDENT | Student Dashboard (enrolled courses only) |
| INSTRUCTOR | Instructor Dashboard (managed courses) |
| ADMIN | Instructor Dashboard (like instructors) |

### Determining Your Role
- Check your profile/account settings
- Instructors/Admins see "Create Course" button on Courses page
- Students do not see course creation options

---

## Common Tasks

### As a Student
**View my enrolled courses:**
1. Go to Dashboard
2. See all courses you're enrolled in
3. Click "View Course" to access course content

**Check my progress:**
1. Go to Dashboard
2. Look at progress bar on each course card
3. See which modules you've completed

**Find assignments:**
1. Go to Dashboard
2. Click "View Course" on any course
3. Navigate to Modules/Assignments section

---

### As an Instructor
**See all my courses at a glance:**
1. Go to Dashboard
2. All your courses appear in the grid
3. Quick stats show enrollment and content count

**Manage students in a course:**
1. Find the course in your dashboard
2. Click "Manage Students"
3. Add, view, or remove students

**Create/edit course content:**
1. Find the course in your dashboard
2. Click "Modules" to manage course structure
3. Click "Edit" to change course settings

**View course as student:**
1. Find the course in your dashboard
2. Click "View" button
3. See how students experience your course

---

## Features by Perspective

### Student Features ✓
- View all enrolled courses
- See progress on each course
- Know your instructor
- See enrollment date
- Access course content with one click

### Instructor Features ✓
- View all your courses
- See student enrollment counts
- Track total modules in each course
- Quickly manage enrollments
- Edit course settings
- Manage course modules
- Preview course as a student

---

## Troubleshooting

### Dashboard shows wrong courses
- **For Students:** Check that you're actually enrolled (contact instructor if not)
- **For Instructors:** Dashboard only shows courses you created

### Can't find the Manage Students button
- Only instructors see this button
- You must be logged in as the course creator
- Check your user role settings

### Dashboard is blank or loading forever
- Check internet connection
- Refresh the page
- Try logging out and back in
- Check browser console for errors

### Progress shows 0%
- Course modules need to be created and assigned
- Complete modules/lessons/assignments to increase progress
- Progress is automatically calculated from your activity

---

## Navigation Tips

### Quick Access
- Dashboard link in main navigation (home/sidebar)
- Bookmark `/dashboard` for quick access
- Use browser back button to return to dashboard

### From Dashboard
- Click course card to go to course
- Use action buttons for management features
- Use browser back button to return to dashboard

---

## Keyboard Shortcuts (if applicable)
- Currently no keyboard shortcuts implemented
- Use standard browser navigation (Tab, Enter, etc.)

---

## Related Features

- **Courses Page** (`/courses`) - Browse all published courses (students)
- **Student Assignments** (`/my-assignments`) - See all pending work
- **Course Management** (`/courses/:id/enrollment`) - Manage enrollments
- **Module Management** (`/courses/:id/modules`) - Create course structure

---

## Need Help?

### For Students
- Message your instructor
- Check course announcements
- Review assignment descriptions

### For Instructors
- See the Instructor Guide for complete feature details
- Check API documentation for advanced features
- Review course creation best practices

---

## Performance Notes

- Dashboard loads data when you visit the page
- Large course lists may take a moment to load
- Progress calculations are real-time
- Statistics update automatically

---

*Last Updated: December 2024*
