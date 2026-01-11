# Frontend Testing Guide - Module Templates

**Status:** Ready for Testing  
**Date:** 2025-01-27

---

## 🎯 What's New

1. **Module Library Page** - Browse and create module templates
2. **"From Library" Tab** - Add modules from templates to courses
3. **Navigation Link** - Quick access for instructors

---

## ✅ Prerequisites

1. Backend running on `http://localhost:3000`
2. Frontend running on `http://localhost:5173`
3. Logged in as INSTRUCTOR or ADMIN
4. At least one course created

---

## 🧪 Test Workflow

### Test 1: Access Module Library 🏛️

1. Login to frontend: `http://localhost:5173`
2. Check top navigation bar
3. **Expected:** "Module Library" button visible (instructors only)
4. Click "Module Library"
5. **Expected:** Opens module library page with search and filters

**✅ Pass:** Module Library page loads

---

### Test 2: Create Module Template 📝

1. On Module Library page, click "Create Template"
2. Fill in form:
   - **Title:** "Test English 101"
   - **Description:** "Introduction to English"
   - **Category:** "Language"
   - **Public:** ✓ (checked)
3. Click "Create Template"
4. **Expected:** 
   - Dialog closes
   - New template appears in grid
   - Shows: "0 assignments", "Used in 0 courses"

**✅ Pass:** Template created successfully

---

### Test 3: Search and Filter ⚡

1. In search box, type "English"
2. **Expected:** Only English templates shown
3. Clear search
4. Select category filter: "Language"
5. **Expected:** Only Language templates shown
6. Reset filter to "All Categories"

**✅ Pass:** Search and filters work

---

### Test 4: Clone Template 📋

1. Find your template card
2. Click the copy icon (bottom right)
3. **Expected:** 
   - Template cloned with "(Copy)" suffix
   - Clone is private (lock icon)
   - Both templates now visible

**✅ Pass:** Template cloned

---

### Test 5: Add Module from Template 🎯 **MAIN FEATURE**

1. Navigate to any course
2. Click "Manage Modules & Assignments" or direct URL: `/courses/{id}/modules`
3. Click "Add Module"
4. **Expected:** Dialog opens with TWO tabs:
   - "Create Custom"
   - "From Library"
5. Switch to "From Library" tab
6. Select your template from dropdown
7. **Expected:** Shows "({X} assignments)" count
8. Optionally enter custom title: "English 101 - Section A"
9. Check "Keep synced with template"
10. Click "Add from Template"
11. **Expected:**
    - Dialog closes
    - New module appears in accordion
    - Module shows correct assignment count
    - Expand module to verify assignments were copied

**✅ Pass:** Module created from template with assignments auto-copied!

---

### Test 6: Verify Assignments Copied 📚

1. In the modules list, find the module you just created
2. Expand the accordion
3. **Expected:** Shows assignment count
4. View the assignments section
5. **Expected:** Assignments from template are present

**✅ Pass:** Assignments successfully copied from template

---

### Test 7: Create Custom Module (Original Flow) 🔨

1. Click "Add Module"
2. Stay on "Create Custom" tab
3. Enter title and description
4. Click "Create Module"
5. **Expected:** Module created without template link

**✅ Pass:** Custom module creation still works

---

### Test 8: Template Card Actions 🎬

1. On Module Library, find a template **you created**
2. **Expected:** "Edit" button visible
3. Find a template **created by someone else**
4. **Expected:** NO "Edit" button (view only)
5. Click "View" on any template
6. **Expected:** Opens template detail page (route may not exist yet, that's OK)

**✅ Pass:** Proper permission checks

---

## 📊 Test Results

| Test # | Test Name | Status | Notes |
|--------|-----------|--------|-------|
| 1 | Access Module Library | ⬜ | |
| 2 | Create Template | ⬜ | |
| 3 | Search & Filter | ⬜ | |
| 4 | Clone Template | ⬜ | |
| 5 | **Add Module from Template** | ⬜ | **CRITICAL** |
| 6 | Verify Assignments Copied | ⬜ | |
| 7 | Custom Module Still Works | ⬜ | |
| 8 | Permission Checks | ⬜ | |

**Legend:** ⬜ Not Run | ✅ Pass | ❌ Fail

---

## 🐛 Common Issues & Solutions

### Issue: "Module Library" button not showing
**Solution:** 
- Make sure you're logged in as INSTRUCTOR or ADMIN
- Check localStorage: `auth-storage` → `user` → `role`
- Hard refresh: Ctrl+Shift+R

### Issue: Templates list is empty
**Solution:**
- Check backend is running on port 3000
- Open DevTools Console for errors
- Create a template first

### Issue: "From Library" tab shows no templates
**Solution:**
- Create at least one public template
- Check API call in Network tab: `/api/module-templates`

### Issue: Module created but no assignments
**Solution:**
- Make sure template has assignments before using it
- Check browser console for errors
- Verify backend API: `/api/courses/{id}/modules/from-template`

### Issue: Dialog doesn't open
**Solution:**
- Check browser console for errors
- Try hard refresh
- Clear browser cache

---

## 🎨 UI Features to Note

### Module Library Page:
- ✨ Search bar (live filtering)
- 🗂️ Category dropdown
- 🔒/🌐 Public/Private indicators
- 📊 Usage stats (assignments count, courses using)
- 📋 Clone button (copy icon)
- 👁️ View button
- ✏️ Edit button (only for your templates)

### Add Module Dialog:
- 📑 Two tabs: Custom vs Library
- 📝 Template selector dropdown
- 🎯 Custom title override
- 🔄 Sync checkbox with explanation
- ℹ️ Info alert about auto-copy

### Template Cards:
- 🏷️ Category chip
- 👤 Creator name
- 📊 Assignment and usage counts
- 🔒 Privacy indicator

---

## 🎉 Success Criteria

The feature is working if:
1. ✅ Can create templates with public/private visibility
2. ✅ Can search and filter templates
3. ✅ Can add module from template to course
4. ✅ **Assignments are automatically copied from template**
5. ✅ Custom module creation still works
6. ✅ Only template creators can edit their templates

---

## 🔄 Full Workflow Test

**End-to-End Test:**
1. Create template: "Web Development 101"
2. Add 2 assignments to template (via backend or future UI)
3. Navigate to a course
4. Add module from that template
5. Verify module has 2 assignments
6. Create another course
7. Add same template to second course
8. **Result:** Both courses now have identical modules with same assignments

---

## 📸 Screenshots to Capture

1. Module Library page with templates
2. Create Template dialog
3. Add Module dialog - "From Library" tab
4. Module list showing template-created module
5. Expanded module showing copied assignments

---

## 🚀 Next Steps After Testing

Once frontend tests pass:
1. Create template detail/edit pages
2. Add template assignment management UI
3. Implement sync functionality
4. Add template analytics
5. Build template version control

---

**Ready to test!** Start the frontend dev server and work through each test sequentially. Report any issues with test number and description.

```bash
cd frontend
npm run dev
```

Then open: `http://localhost:5173`
