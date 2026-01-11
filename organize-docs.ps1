# Script to organize documentation into categorized folders

Write-Host "Organizing documentation files..." -ForegroundColor Green

# Create directory structure
$folders = @(
    "docs/setup",
    "docs/guides",
    "docs/development",
    "docs/features",
    "docs/history",
    "docs/deployment"
)

foreach ($folder in $folders) {
    if (!(Test-Path $folder)) {
        New-Item -ItemType Directory -Path $folder -Force | Out-Null
        Write-Host "Created $folder" -ForegroundColor Yellow
    }
}

# Move files to appropriate folders
$fileMapping = @{
    # Setup
    "SETUP.md" = "docs/setup/SETUP.md"
    "SETUP_ROLES.md" = "docs/setup/ROLES.md"
    
    # Guides
    "INSTRUCTOR_GUIDE.md" = "docs/guides/INSTRUCTOR_GUIDE.md"
    
    # Development
    "API_ENDPOINTS.md" = "docs/development/API_REFERENCE.md"
    "CORE_FUNCTIONALITY.md" = "docs/development/CORE_FUNCTIONALITY.md"
    "FRONTEND_TESTING_GUIDE.md" = "docs/development/TESTING.md"
    "TESTING_GUIDE.md" = "docs/development/TESTING_BACKEND.md"
    "UI_PAGES_NEEDED.md" = "docs/development/UI_PAGES.md"
    
    # Features
    "ENROLLMENT_IMPLEMENTATION.md" = "docs/features/ENROLLMENT.md"
    "MODULE_TEMPLATES_COMPLETE.md" = "docs/features/MODULE_TEMPLATES.md"
    "SHARED_MODULES_DESIGN.md" = "docs/features/MODULE_TEMPLATES_DESIGN.md"
    "SHARED_MODULES_CHANGELOG.md" = "docs/features/MODULE_TEMPLATES_CHANGELOG.md"
    "SKELETON_CODE_OPTIONS.md" = "docs/features/SKELETON_CODE.md"
    "MIGRATION_SKELETON_CODE.md" = "docs/features/SKELETON_CODE_MIGRATION.md"
    "TEST_MODULE_TEMPLATES.md" = "docs/features/MODULE_TEMPLATES_TESTING.md"
    
    # History
    "IMPLEMENTATION_SUMMARY.md" = "docs/history/IMPLEMENTATION_SUMMARY.md"
    "FINAL_IMPLEMENTATION_SUMMARY.md" = "docs/history/FINAL_SUMMARY.md"
    "FIXES_COMPLETED.md" = "docs/history/FIXES.md"
    
    # Deployment
    "DEPLOYMENT_GUIDE.md" = "docs/deployment/DEPLOYMENT_GUIDE.md"
}

foreach ($file in $fileMapping.Keys) {
    if (Test-Path $file) {
        Move-Item -Path $file -Destination $fileMapping[$file] -Force
        Write-Host "Moved $file → $($fileMapping[$file])" -ForegroundColor Cyan
    } else {
        Write-Host "File not found: $file" -ForegroundColor Red
    }
}

Write-Host "`nDocumentation reorganization complete!" -ForegroundColor Green
Write-Host "View the index at: docs/INDEX.md" -ForegroundColor Yellow
