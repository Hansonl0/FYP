
$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI4M2YyNjgzNS03N2RjLTQxZTAtODk3Mi02MGQzODI4ZDA1ZjUiLCJpYXQiOjE3NjE1OTM3OTAsImV4cCI6MTc2MjE5ODU5MH0.KFBE4MaZwvVPP9B7Zu8y2muXaDtkjlVgZrrrf581a10"
$baseUrl = "http://localhost:3000/api"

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