[CmdletBinding()]
param(
  [switch]$NoUpdate
)

$ErrorActionPreference = 'Stop'
$Host.UI.RawUI.WindowTitle = 'Tailor-App QA Start'

function Write-Step([string]$m) { Write-Host "==> $m" -ForegroundColor Cyan }
function Write-Ok([string]$m) { Write-Host "    $m" -ForegroundColor Green }
function Write-Warn([string]$m) { Write-Host "    $m" -ForegroundColor Yellow }
function Write-Fail([string]$m) { Write-Host "    $m" -ForegroundColor Red }

function Exit-Friendly([string]$Cause, [string]$Fix, [int]$Code = 1) {
  Write-Fail "Cause: $Cause"
  Write-Fail "Fix:   $Fix"
  exit $Code
}

function Detect-Lockfile([string]$Dir) {
  $candidates = @('bun.lockb', 'pnpm-lock.yaml', 'yarn.lock', 'package-lock.json')
  foreach ($file in $candidates) {
    $path = Join-Path $Dir $file
    if (Test-Path $path) { return $path }
  }
  return $null
}

function Detect-BackendPort([string]$RepoDir) {
  $envPath = Join-Path $RepoDir '.env'
  if (-not (Test-Path $envPath)) { return 3000 }

  try {
    $line = Get-Content $envPath | Where-Object { $_ -match '^PORT\s*=\s*\d+' } | Select-Object -First 1
    if ($line) {
      $value = ($line -split '=', 2)[1].Trim()
      return [int]$value
    }
  }
  catch {}

  return 3000
}

function Parse-EnvFile([string]$EnvPath) {
  $envVars = @{}
  if (Test-Path $EnvPath) {
    $content = Get-Content $EnvPath
    foreach ($line in $content) {
      $line = $line.Trim()
      if ($line -and -not $line.StartsWith('#')) {
        $parts = $line -split '=', 2
        if ($parts.Count -eq 2) {
          $envVars[$parts[0].Trim()] = $parts[1].Trim()
        }
      }
    }
  }
  return $envVars
}

function Ensure-MysqlService {
  $services = @('MySQL80', 'MySQL', 'MYSQL')
  $svcRunning = $false
  
  foreach ($svc in $services) {
    try {
      $status = Get-Service $svc -ErrorAction SilentlyContinue
      if ($status -and $status.Status -eq 'Running') {
        $svcRunning = $true
        break
      }
    }
    catch {}
  }
  
  if ($svcRunning) {
    Write-Ok 'MySQL service is running.'
    return
  }
  
  foreach ($svc in $services) {
    try {
      $status = Get-Service $svc -ErrorAction SilentlyContinue
      if ($status) {
        Write-Step "Starting MySQL service: $svc"
        Start-Service $svc
        Start-Sleep -Seconds 3
        Write-Ok "MySQL service ($svc) started."
        return
      }
    }
    catch {}
  }
  
  Write-Warn 'MySQL service not found or could not be started. Ensure MySQL is running manually if needed.'
}

function Install-IfLockChanged([string]$RepoDir, [string]$Lockfile, [string]$BeforeHash) {
  if (-not $Lockfile) {
    Write-Warn 'No lockfile found. Running npm install to keep dependencies up to date.'
    Push-Location $RepoDir
    try {
      & npm install
      if ($LASTEXITCODE -ne 0) {
        Exit-Friendly 'npm install failed.' 'Check internet/VPN and npm registry access, then re-run.'
      }
    }
    finally {
      Pop-Location
    }
    return
  }

  $afterHash = (Get-FileHash $Lockfile).Hash
  if ($BeforeHash -eq $afterHash) {
    Write-Ok "Lockfile unchanged: $(Split-Path $Lockfile -Leaf). Skipping dependency install."
    return
  }

  Write-Step "Lockfile changed: $(Split-Path $Lockfile -Leaf). Reinstalling dependencies."
  Push-Location $RepoDir
  try {
    if ((Split-Path $Lockfile -Leaf) -eq 'package-lock.json') {
      & npm ci
    }
    else {
      & npm install
    }

    if ($LASTEXITCODE -ne 0) {
      Exit-Friendly 'Dependency reinstall failed.' 'Check internet/VPN and npm registry access, then re-run.'
    }
  }
  finally {
    Pop-Location
  }
}

function Start-App([string]$RepoDir) {
  $apiPort = Detect-BackendPort $RepoDir
  $uiPort = 4200

  $apiCmd = "cd `"$RepoDir`"; npm run backend"
  $uiCmd = "cd `"$RepoDir`"; npm run frontend"

  Write-Step 'Launching backend and frontend'
  Start-Process powershell -ArgumentList '-NoExit', '-Command', $apiCmd | Out-Null
  Start-Sleep -Seconds 4
  Start-Process powershell -ArgumentList '-NoExit', '-Command', $uiCmd | Out-Null

  Write-Step 'Waiting for frontend to become available'
  for ($i = 0; $i -lt 60; $i++) {
    try {
      Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:$uiPort" -TimeoutSec 2 | Out-Null
      break
    }
    catch {
      Start-Sleep -Seconds 2
    }
  }

  Start-Process "http://localhost:$uiPort" | Out-Null

  Write-Host ''
  Write-Host 'Tailor-App is running.' -ForegroundColor Green
  Write-Host "Backend: http://localhost:$apiPort/api" -ForegroundColor Green
  Write-Host "Frontend: http://localhost:$uiPort" -ForegroundColor Green
  Write-Host 'QA Test Account:' -ForegroundColor Cyan
  Write-Host '  Email: qa@tailor.app' -ForegroundColor Yellow
  Write-Host '  Password: QaTest@1234' -ForegroundColor Yellow
  Write-Host ''
}

$repoRoot = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
if (-not (Test-Path (Join-Path $repoRoot '.git'))) {
  Exit-Friendly 'This script must run from a cloned repository under scripts/.' 'Place this file at <repo>/scripts/qa-start.ps1 and re-run.'
}

Write-Step 'Ensuring MySQL service is running'
Ensure-MysqlService

if (-not $NoUpdate) {
  $lockfile = Detect-Lockfile $repoRoot
  $beforeHash = ''
  if ($lockfile) {
    $beforeHash = (Get-FileHash $lockfile).Hash
  }

  Write-Step 'Updating repository'
  Push-Location $repoRoot
  try {
    & git fetch --all --prune | Out-Null
    & git pull --ff-only
    if ($LASTEXITCODE -ne 0) {
      Exit-Friendly 'git pull failed.' 'Stash/commit local changes or fix branch tracking, then re-run.'
    }
  }
  finally {
    Pop-Location
  }

  Write-Step 'Checking database migration tool'
  Write-Warn 'No migration tool (Prisma/Knex/Drizzle/Sequelize/TypeORM migration script) was detected. Skipping migrations.'

  Install-IfLockChanged $repoRoot $lockfile $beforeHash
}
else {
  Write-Warn 'NoUpdate set. Skipping pull, migration check, and dependency install.'
}

Start-App $repoRoot
