# Shared Module System Design

## Overview

Enable instructors to create reusable module templates that can be added to multiple courses. For example, "English 101" can be used across Computer Science, Engineering, and Business courses with different instructors.

---

## Database Schema Changes

### New Model: `ModuleTemplate`
```prisma
model ModuleTemplate {
  id          String   @id @default(uuid())
  title       String
  description String?  @db.Text
  category    String?  // e.g., "Language", "Math", "Science"
  isPublic    Boolean  @default(false) // Public templates visible to all
  createdById String
  createdBy   User     @relation(fields: [createdById], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  // Modules that use this template
  modules     Module[]
  
  // Template assignments (defaults for new instances)
  templateAssignments TemplateAssignment[]
  
  @@index([category])
  @@index([createdById])
}

model TemplateAssignment {
  id               String         @id @default(uuid())
  templateId       String
  template         ModuleTemplate @relation(fields: [templateId], references: [id], onDelete: Cascade)
  title            String
  description      String         @db.Text
  repoTemplate     String?
  skeletonCode     String?        @db.Text
  fileName         String?
  language         String?
  order            Int
  createdAt        DateTime       @default(now())
  updatedAt        DateTime       @updatedAt
  
  @@index([templateId])
}
```

### Updated Model: `Module`
```prisma
model Module {
  id          String          @id @default(uuid())
  title       String
  description String?         @db.Text
  order       Int
  courseId    String
  course      Course          @relation(fields: [courseId], references: [id], onDelete: Cascade)
  
  // NEW: Link to template (optional)
  templateId  String?
  template    ModuleTemplate? @relation(fields: [templateId], references: [id])
  
  // If true, this module syncs with template updates
  syncWithTemplate Boolean     @default(false)
  
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
  
  lessons     Lesson[]
  assignments Assignment[]
  
  @@index([courseId])
  @@index([templateId])
}
```

---

## User Flows

### Flow 1: Create Module Template
```
Instructor → "Module Library" → "Create Template"
→ Enter: Title, Description, Category
→ Add template assignments (optional)
→ Choose visibility: Private or Public
→ Save Template
```

### Flow 2: Add Template to Course
```
Instructor → Course → "Manage Modules" → "Add from Library"
→ Browse/Search module templates
→ Select template
→ Choose: "Create independent copy" or "Sync with template"
→ Confirm → Module added to course
```

### Flow 3: Update Template
```
Template Creator → "Module Library" → Select Template → Edit
→ Update title/description/assignments
→ Save
→ All synced modules receive updates automatically
→ Independent copies remain unchanged
```

---

## API Endpoints

### Module Templates

#### `POST /api/module-templates`
Create a new module template
```json
{
  "title": "English 101",
  "description": "Introduction to English Language",
  "category": "Language",
  "isPublic": true
}
```

#### `GET /api/module-templates`
List all templates (public + user's private)
```json
{
  "templates": [
    {
      "id": "uuid",
      "title": "English 101",
      "description": "...",
      "category": "Language",
      "isPublic": true,
      "createdBy": { "name": "Dr. Smith" },
      "usageCount": 5
    }
  ]
}
```

#### `GET /api/module-templates/:id`
Get template details with assignments

#### `PUT /api/module-templates/:id`
Update template (only creator or admin)

#### `DELETE /api/module-templates/:id`
Delete template (only creator or admin, warns if used in courses)

#### `POST /api/module-templates/:id/assignments`
Add assignment to template

---

### Course Modules (Updated)

#### `POST /api/courses/:courseId/modules`
**Option 1:** Create from scratch (existing behavior)
```json
{
  "title": "Custom Module",
  "description": "..."
}
```

**Option 2:** Add from template
```json
{
  "templateId": "uuid",
  "syncWithTemplate": true  // or false
}
```

#### `POST /api/courses/:courseId/modules/from-template`
Explicitly add module from template
```json
{
  "templateId": "uuid",
  "syncWithTemplate": false,
  "customizations": {
    "title": "English 101 - CS Section"  // Optional override
  }
}
```

#### `PUT /api/modules/:id/sync`
Manually sync module with its template (if syncing enabled)

#### `POST /api/modules/:id/detach-template`
Detach from template (make independent copy)

---

## Implementation Plan

### Phase 1: Database & Backend (Priority)
1. ✅ Update Prisma schema
2. ✅ Run migration
3. ✅ Create `ModuleTemplateService`
4. ✅ Create `TemplateAssignmentService`
5. ✅ Add template routes
6. ✅ Update module creation to support templates

### Phase 2: Frontend UI
1. **Module Library Page**
   - List all templates (grid/table view)
   - Search and filter by category
   - "Create Template" button

2. **Create Template Dialog**
   - Title, description, category
   - Public/private toggle
   - Add template assignments

3. **"Add Module" Dialog Update**
   - Tab 1: "Create New"
   - Tab 2: "Add from Library"
   - Template browser with search
   - Sync toggle

4. **Template Detail Page**
   - View template info
   - List of assignments
   - Edit/delete (if owner)
   - "Courses using this" list

### Phase 3: Advanced Features
1. **Template Versions**
   - Track changes
   - Allow courses to pin to specific version

2. **Assignment Customization**
   - Override due dates per course
   - Modify descriptions while keeping core content

3. **Template Analytics**
   - Usage statistics
   - Success rates across courses

---

## Example Scenarios

### Scenario 1: Standard English Course
**Setup:**
1. Dr. Smith creates "English 101" template
2. Marks as public
3. Adds 5 standard assignments

**Usage:**
- CS Department: Add English 101 to "CS Fundamentals" course
- Engineering: Add English 101 to "Engineering Basics" course
- Business: Add English 101 to "Business Communication" course

**Benefit:** All 3 courses use same standardized content, but each has own instructor and students.

### Scenario 2: Department-Specific Modules
**Setup:**
1. CS Department creates "Data Structures" template
2. Keeps private (only CS instructors can use)
3. All CS courses add from same template with sync enabled

**Usage:**
- Professor updates template with new assignment
- All CS courses automatically get the update
- Consistent curriculum across all sections

### Scenario 3: Customized Fork
**Setup:**
1. Instructor finds "Python Basics" template
2. Adds to course without sync
3. Customizes assignments for their specific needs

**Benefit:** Quick start with proven content, but full flexibility to adapt.

---

## UI Mockup Structure

### Module Library Page (`/module-library`)
```
┌─────────────────────────────────────────────────┐
│ Module Library                  [+ Create Template] │
├─────────────────────────────────────────────────┤
│ Search: [___________]  Category: [All ▼]         │
├─────────────────────────────────────────────────┤
│ ┌──────────────┐ ┌──────────────┐ ┌──────────┐ │
│ │ English 101  │ │ Math 101     │ │ Python   │ │
│ │ Language     │ │ Mathematics  │ │ CS       │ │
│ │ 5 assignments│ │ 8 assignments│ │ 12 assgn │ │
│ │ Used in 12   │ │ Used in 8    │ │ Used in  │ │
│ │ courses      │ │ courses      │ │ 5 courses│ │
│ │ [View] [Add] │ │ [View] [Add] │ │ [View]   │ │
│ └──────────────┘ └──────────────┘ └──────────┘ │
└─────────────────────────────────────────────────┘
```

### Add Module Dialog (Updated)
```
┌──────────────────────────────────────┐
│ Add Module                      [X]  │
├──────────────────────────────────────┤
│ [Create New] [From Library]          │
├──────────────────────────────────────┤
│ Search Library: [_________________]  │
│                                       │
│ ┌──────────────────────────────────┐ │
│ │ ○ English 101                    │ │
│ │   5 assignments • Used in 12     │ │
│ ├──────────────────────────────────┤ │
│ │ ○ Python Basics                  │ │
│ │   12 assignments • Used in 5     │ │
│ └──────────────────────────────────┘ │
│                                       │
│ ☑ Keep synced with template          │
│ (You'll receive updates automatically)│
│                                       │
│ [Cancel]           [Add Module]      │
└──────────────────────────────────────┘
```

---

## Migration Strategy

### For Existing Modules
1. Run migration to add new fields
2. Existing modules have `templateId = null` (independent modules)
3. No breaking changes to existing functionality

### Gradual Adoption
1. Phase 1: Backend only (soft launch)
2. Phase 2: Add UI for template creation
3. Phase 3: Add UI for using templates
4. Phase 4: Promote feature to instructors

---

## Database Migration Script

```sql
-- Add ModuleTemplate table
CREATE TABLE "ModuleTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP NOT NULL,
    FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT
);

-- Add TemplateAssignment table
CREATE TABLE "TemplateAssignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "templateId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "repoTemplate" TEXT,
    "skeletonCode" TEXT,
    "fileName" TEXT,
    "language" TEXT,
    "order" INTEGER NOT NULL,
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP NOT NULL,
    FOREIGN KEY ("templateId") REFERENCES "ModuleTemplate"("id") ON DELETE CASCADE
);

-- Update Module table
ALTER TABLE "Module" ADD COLUMN "templateId" TEXT;
ALTER TABLE "Module" ADD COLUMN "syncWithTemplate" BOOLEAN NOT NULL DEFAULT false;

-- Add indexes
CREATE INDEX "ModuleTemplate_category_idx" ON "ModuleTemplate"("category");
CREATE INDEX "ModuleTemplate_createdById_idx" ON "ModuleTemplate"("createdById");
CREATE INDEX "TemplateAssignment_templateId_idx" ON "TemplateAssignment"("templateId");
CREATE INDEX "Module_templateId_idx" ON "Module"("templateId");
```

---

## Benefits Summary

✅ **Consistency** - Standardized modules across courses  
✅ **Efficiency** - No need to recreate common modules  
✅ **Maintenance** - Update once, apply to all synced modules  
✅ **Flexibility** - Choose sync or independent copy  
✅ **Collaboration** - Share best practices between instructors  
✅ **Quality** - Proven module templates improve course quality

---

## Next Steps

1. Review and approve design
2. Update Prisma schema
3. Implement backend services and routes
4. Create frontend components
5. Test with pilot instructors
6. Document for end users
7. Roll out feature

---

**Implementation Time Estimate:**
- Backend: 4-6 hours
- Frontend: 6-8 hours
- Testing: 2-3 hours
- **Total: ~15 hours**
