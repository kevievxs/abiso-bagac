# Run from the freshly extracted project folder in PowerShell.
$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $false
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root

foreach ($tool in @("git", "gh")) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw "Install $tool first, then reopen PowerShell."
    }
}
if (Test-Path -LiteralPath (Join-Path $root ".git")) {
    throw "This folder already has a Git repository. Use the manual steps in README.md."
}
if (-not (Test-Path -LiteralPath ".github/workflows/update.yml")) {
    throw "The workflow is missing. Extract the entire ZIP and try again."
}
& gh auth status
if ($LASTEXITCODE -ne 0) {
    & gh auth login
    if ($LASTEXITCODE -ne 0) { throw "GitHub sign-in did not complete." }
}
$owner = (& gh api user --jq .login).Trim()
if ($LASTEXITCODE -ne 0 -or -not $owner) { throw "Could not identify the GitHub account." }
$userId = (& gh api user --jq .id).Trim()
if ($LASTEXITCODE -ne 0 -or -not $userId) { throw "Could not identify the GitHub account." }
$repo = "$owner/abiso-bagac"
$names = @(& gh repo list $owner --limit 1000 --json name --jq '.[].name')
if ($LASTEXITCODE -ne 0) { throw "Could not list your repositories." }
if ($names -contains "abiso-bagac") { throw "$repo already exists. Use the manual steps in README.md." }
& gh auth setup-git
if ($LASTEXITCODE -ne 0) { throw "Could not connect Git to GitHub CLI." }

& git init -b main
if ($LASTEXITCODE -ne 0) { throw "Git initialization failed." }
& git add --all
if ($LASTEXITCODE -ne 0) { throw "Could not stage project files." }
$email = "$userId+$owner@users.noreply.github.com"
& git -c "user.name=$owner" -c "user.email=$email" commit -m "Initial Abiso Bagac release"
if ($LASTEXITCODE -ne 0) { throw "Initial commit failed." }
& gh repo create abiso-bagac --public --source . --remote origin --push
if ($LASTEXITCODE -ne 0) { throw "Repository creation or upload failed. Check GitHub before retrying." }
& gh api --method POST "repos/$repo/pages" -f build_type=workflow | Out-Null
if ($LASTEXITCODE -ne 0) {
    throw "Could not enable Pages. Open the repository Settings > Pages and choose GitHub Actions."
}
Start-Sleep -Seconds 8
$started = $false
for ($attempt = 0; $attempt -lt 6; $attempt++) {
    & gh workflow run update.yml --repo $repo --ref main
    if ($LASTEXITCODE -eq 0) { $started = $true; break }
    Start-Sleep -Seconds 5
}
Write-Output "Repository https://github.com/$repo"
Write-Output "Actions https://github.com/$repo/actions"
if ($started) {
    Write-Output "The first update was requested. Check the Actions page for the deployment result."
} else {
    Write-Output "Open Actions, select Update Abiso Bagac, and choose Run workflow."
}
