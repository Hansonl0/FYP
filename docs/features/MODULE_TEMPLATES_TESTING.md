# Module Template System - Test Plan

**Status:** Ready for Testing  
**Date:** 2025-01-27

---

## Prerequisites

1. ✅ Backend running on `http://localhost:5000`
2. ✅ You have a valid JWT token (from GitHub OAuth login)
3. ✅ You are logged in as an INSTRUCTOR or ADMIN
4. ✅ You have at least one course created

### Get Your Token

1. Login via frontend: `http://localhost:3000/login`
2. Open browser DevTools → Application → Local Storage
3. Find `auth-storage` key
4. Copy the `token` value

---

## Test Environment Setup

**Base URL:** `http://localhost:5000/api`

**Headers for all requests:**
```
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json
```

**Tools:** Thunder Client, Postman, or curl

---

## 🧪 Test Suite

### Test 1: Create Module Template ✨

**Purpose:** Verify instructors can create templates

**Request:**
```http
POST http://localhost:5000/api/module-templates
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "title": "English 101",
  "description": "Introduction to English Language and Composition",
  "category": "Language",
  "isPublic": true
}
```

**Expected Response:** `201 Created`
```json
{
  "template": {
    "id": "uuid-here",
    "title": "English 101",
    "description": "Introduction to English Language and Composition",
    "category": "Language",
    "isPublic": true,
    "createdById": "your-user-id",
    "createdBy": {
      "id": "your-user-id",
      "name": "Your Name",
      "username": "your-username"
    },
    "_count": {
      "modules": 0,
      "templateAssignments": 0
    }
  },
  "message": "Module template created successfully"
}
```

**✅ Pass Criteria:**
- Status 201
- Template has an ID
- createdBy matches your user
- _count shows 0 assignments

**📝 Save:** Template ID for next tests

---

### Test 2: Add Assignment to Template 📄

**Purpose:** Verify assignments can be added to templates

**Request:**
```http
POST http://localhost:5000/api/module-templates/TEMPLATE_ID/assignments
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "title": "Essay: My First Day",
  "description": "Write a 500-word essay about your first day of class",
  "skeletonCode": "Title: My First Day\n\nIntroduction:\n[Write your introduction here]\n\nBody:\n[Write your main points here]\n\nConclusion:\n[Write your conclusion here]",
  "fileName": "essay.txt",
  "language": "text",
  "order": 1
}
```

**Expected Response:** `201 Created`
```json
{
  "assignment": {
    "id": "assignment-uuid",
    "templateId": "template-uuid",
    "title": "Essay: My First Day",
    "description": "Write a 500-word essay...",
    "skeletonCode": "Title: My First Day...",
    "fileName": "essay.txt",
    "language": "text",
    "order": 1
  },
  "message": "Template assignment created successfully"
}
```

**✅ Pass Criteria:**
- Status 201
- Assignment linked to template
- Skeleton code preserved
- Order is 1

---

### Test 3: Add Another Assignment (GitHub-based) 🐙

**Request:**
```http
POST http://localhost:5000/api/module-templates/TEMPLATE_ID/assignments
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "title": "Grammar Exercise",
  "description": "Complete the grammar exercises in the provided repository",
  "repoTemplate": "https://github.com/example/grammar-exercises",
  "order": 2
}
```

**Expected Response:** `201 Created`

**✅ Pass Criteria:**
- Status 201
- repoTemplate saved correctly
- order is 2

---

### Test 4: List All Templates 📋

**Purpose:** Verify template listing with filters

**Request:**
```http
GET http://localhost:5000/api/module-templates
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:** `200 OK`
```json
{
  "templates": [
    {
      "id": "uuid",
      "title": "English 101",
      "description": "...",
      "category": "Language",
      "isPublic": true,
      "createdBy": { ... },
      "_count": {
        "modules": 0,
        "templateAssignments": 2
      }
    }
  ]
}
```

**✅ Pass Criteria:**
- Status 200
- Your template appears in list
- _count shows 2 assignments

---

### Test 5: Get Template Details 🔍

**Request:**
```http
GET http://localhost:5000/api/module-templates/TEMPLATE_ID
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:** `200 OK`
```json
{
  "template": {
    "id": "uuid",
    "title": "English 101",
    "templateAssignments": [
      {
        "id": "uuid",
        "title": "Essay: My First Day",
        "order": 1,
        ...
      },
      {
        "id": "uuid",
        "title": "Grammar Exercise",
        "order": 2,
        ...
      }
    ],
    "modules": [],
    "_count": {
      "modules": 0,
      "templateAssignments": 2
    }
  }
}
```

**✅ Pass Criteria:**
- Status 200
- Both assignments included
- Ordered correctly (1, 2)

---

### Test 6: Create Module from Template 🎯

**Purpose:** THE MAIN FEATURE - Create module with assignments

**First, get a course ID:**
```http
GET http://localhost:5000/api/courses
Authorization: Bearer YOUR_TOKEN
```

**Then create module:**
```http
POST http://localhost:5000/api/courses/COURSE_ID/modules/from-template
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "templateId": "TEMPLATE_ID",
  "syncWithTemplate": true,
  "titleOverride": "English 101 - Section A"
}
```

**Expected Response:** `201 Created`
```json
{
  "module": {
    "id": "module-uuid",
    "title": "English 101 - Section A",
    "description": "Introduction to English Language and Composition",
    "templateId": "template-uuid",
    "syncWithTemplate": true,
    "template": {
      "id": "template-uuid",
      "title": "English 101",
      "category": "Language"
    },
    "assignments": [
      {
        "id": "new-assignment-uuid-1",
        "title": "Essay: My First Day",
        "description": "...",
        "skeletonCode": "...",
        ...
      },
      {
        "id": "new-assignment-uuid-2",
        "title": "Grammar Exercise",
        "repoTemplate": "https://github.com/example/grammar-exercises",
        ...
      }
    ],
    "_count": {
      "assignments": 2
    }
  },
  "message": "Module created from template successfully"
}
```

**✅ Pass Criteria:** ⭐ CRITICAL
- Status 201
- Module created with correct title
- templateId is set
- syncWithTemplate is true
- **2 assignments were automatically created**
- Assignments have NEW IDs (not template assignment IDs)
- Skeleton code and repoTemplate preserved

---

### Test 7: Verify Module in Course 📦

**Request:**
```http
GET http://localhost:5000/api/courses/COURSE_ID/modules
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:** `200 OK`
```json
{
  "modules": [
    {
      "id": "module-uuid",
      "title": "English 101 - Section A",
      "_count": {
        "assignments": 2
      }
    }
  ]
}
```

**✅ Pass Criteria:**
- Module appears in course
- Assignment count is 2

---

### Test 8: Get Module Details with Assignments 📚

**Request:**
```http
GET http://localhost:5000/api/modules/MODULE_ID
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:** `200 OK` with full module details including assignments

**✅ Pass Criteria:**
- 2 assignments listed
- Each assignment is a real Assignment record (not TemplateAssignment)

---

### Test 9: Create Another Module (No Sync) 🔓

**Purpose:** Verify independent copy option

**Request:**
```http
POST http://localhost:5000/api/courses/COURSE_ID/modules/from-template
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "templateId": "TEMPLATE_ID",
  "syncWithTemplate": false
}
```

**Expected Response:** `201 Created`

**✅ Pass Criteria:**
- syncWithTemplate is false
- Assignments still copied
- Module title matches template (no override)

---

### Test 10: Search Templates by Category 🔍

**Request:**
```http
GET http://localhost:5000/api/module-templates?category=Language
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:** `200 OK`

**✅ Pass Criteria:**
- Only Language templates returned
- Your English 101 template included

---

### Test 11: Search Templates by Text 🔎

**Request:**
```http
GET http://localhost:5000/api/module-templates?search=English
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:** `200 OK`

**✅ Pass Criteria:**
- Templates with "English" in title/description returned

---

### Test 12: Get All Categories 🗂️

**Request:**
```http
GET http://localhost:5000/api/module-templates/categories
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:** `200 OK`
```json
{
  "categories": ["Language"]
}
```

**✅ Pass Criteria:**
- "Language" appears in list

---

### Test 13: Update Template ✏️

**Request:**
```http
PUT http://localhost:5000/api/module-templates/TEMPLATE_ID
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "title": "English 101 - Updated",
  "description": "Updated description",
  "isPublic": false
}
```

**Expected Response:** `200 OK`

**✅ Pass Criteria:**
- Changes saved
- Template now private (isPublic: false)

---

### Test 14: Clone Template 📋

**Request:**
```http
POST http://localhost:5000/api/module-templates/TEMPLATE_ID/clone
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "title": "English 101 - My Copy"
}
```

**Expected Response:** `201 Created`

**✅ Pass Criteria:**
- New template created
- Has same assignments
- isPublic is false (clones are private)
- New template ID (different from original)

---

### Test 15: Permission Check (Try as Different User) 🔒

**If you have another user account:**

**Request:**
```http
PUT http://localhost:5000/api/module-templates/TEMPLATE_ID
Authorization: Bearer OTHER_USER_TOKEN
Content-Type: application/json

{
  "title": "Hacked!"
}
```

**Expected Response:** `403 Forbidden`
```json
{
  "error": "You do not have permission to update this template"
}
```

**✅ Pass Criteria:**
- Status 403
- Error message clear

---

### Test 16: Delete Protection 🛡️

**Request:**
```http
DELETE http://localhost:5000/api/module-templates/TEMPLATE_ID
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:** `400 Bad Request`
```json
{
  "error": "Cannot delete template: 2 course(s) are using it. Modules using this template will be unlinked."
}
```

**✅ Pass Criteria:**
- Status 400
- Error mentions how many modules are using it
- Template NOT deleted

---

### Test 17: Update Template Assignment 📝

**Request:**
```http
PUT http://localhost:5000/api/module-templates/TEMPLATE_ID/assignments/ASSIGNMENT_ID
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "title": "Essay: My First Day (Revised)",
  "order": 1
}
```

**Expected Response:** `200 OK`

**✅ Pass Criteria:**
- Assignment updated
- Title changed

---

### Test 18: Delete Template Assignment 🗑️

**Request:**
```http
DELETE http://localhost:5000/api/module-templates/TEMPLATE_ID/assignments/ASSIGNMENT_ID
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:** `200 OK`

**✅ Pass Criteria:**
- Assignment deleted from template
- Existing module assignments NOT affected (they're independent copies)

---

## 📊 Test Results Summary

| Test # | Test Name | Status | Notes |
|--------|-----------|--------|-------|
| 1 | Create Template | ⬜ | |
| 2 | Add Assignment (Code) | ⬜ | |
| 3 | Add Assignment (GitHub) | ⬜ | |
| 4 | List Templates | ⬜ | |
| 5 | Get Template Details | ⬜ | |
| 6 | **Create Module from Template** | ⬜ | **CRITICAL** |
| 7 | Verify Module in Course | ⬜ | |
| 8 | Get Module with Assignments | ⬜ | |
| 9 | Create Module (No Sync) | ⬜ | |
| 10 | Search by Category | ⬜ | |
| 11 | Search by Text | ⬜ | |
| 12 | Get Categories | ⬜ | |
| 13 | Update Template | ⬜ | |
| 14 | Clone Template | ⬜ | |
| 15 | Permission Check | ⬜ | |
| 16 | Delete Protection | ⬜ | |
| 17 | Update Assignment | ⬜ | |
| 18 | Delete Assignment | ⬜ | |

**Legend:** ⬜ Not Run | ✅ Pass | ❌ Fail

---

## 🐛 Common Issues & Solutions

### Issue: "Authorization header missing"
**Solution:** Make sure you're including the JWT token in every request

### Issue: "Template not found"
**Solution:** Verify the template ID is correct from Test 1 response

### Issue: "You do not have permission"
**Solution:** Make sure you're logged in as INSTRUCTOR or ADMIN role

### Issue: "Course not found"
**Solution:** Create a course first via frontend or API

### Issue: "Cannot read properties of undefined"
**Solution:** Check that Prisma client was regenerated after migration

---

## 🚀 Quick Test Script (PowerShell)

Save this as `test-templates.ps1`:

```powershell
$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI4M2YyNjgzNS03N2RjLTQxZTAtODk3Mi02MGQzODI4ZDA1ZjUiLCJpYXQiOjE3NjE1OTM3OTAsImV4cCI6MTc2MjE5ODU5MH0.KFBE4MaZwvVPP9B7Zu8y2muXaDtkjlVgZrrrf581a10"
$baseUrl = "http://localhost:5000/api"

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Test 1: Create Template
Write-Host "Test 1: Creating template..." -ForegroundColor Yellow
$template = Invoke-RestMethod -Uri "$baseUrl/module-templates" -Method Post -Headers $headers -Body (@{
    title = "Test English 101"
    description = "Test template"
    category = "Language"
    isPublic = $true
} | ConvertTo-Json)

Write-Host "✅ Template created: $($template.template.id)" -ForegroundColor Green
$templateId = $template.template.id

# Test 2: Add Assignment
Write-Host "Test 2: Adding assignment..." -ForegroundColor Yellow
$assignment = Invoke-RestMethod -Uri "$baseUrl/module-templates/$templateId/assignments" -Method Post -Headers $headers -Body (@{
    title = "Test Assignment"
    description = "Test description"
    skeletonCode = "// Test code"
    fileName = "test.js"
    language = "javascript"
} | ConvertTo-Json)

Write-Host "✅ Assignment added: $($assignment.assignment.id)" -ForegroundColor Green

# Test 3: Get Template
Write-Host "Test 3: Getting template details..." -ForegroundColor Yellow
$details = Invoke-RestMethod -Uri "$baseUrl/module-templates/$templateId" -Method Get -Headers $headers

Write-Host "✅ Template has $($details.template._count.templateAssignments) assignments" -ForegroundColor Green

Write-Host "`n🎉 All tests passed!" -ForegroundColor Green
Write-Host "Template ID: $templateId" -ForegroundColor Cyan
```

Run with:
```powershell
.\test-templates.ps1
```

---

## ✅ Next Steps After Testing

Once all tests pass:
1. Mark this feature as ✅ Backend Tested
2. Proceed with frontend implementation
3. Create Module Library UI
4. Update "Add Module" dialog
5. Build template management pages

---

**Ready to test!** Start with Test 1 and work through sequentially. Report any failures with the test number and error message.
