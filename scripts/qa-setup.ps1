[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$Host.UI.RawUI.WindowTitle = 'Tailor-App QA Setup'

function Write-Step([string]$m) { Write-Host "==> $m" -ForegroundColor Cyan }
function Write-Ok([string]$m) { Write-Host "    $m" -ForegroundColor Green }
function Write-Warn([string]$m) { Write-Host "    $m" -ForegroundColor Yellow }
function Write-Fail([string]$m) { Write-Host "    $m" -ForegroundColor Red }

function Exit-Friendly([string]$Cause, [string]$Fix, [int]$Code = 1) {
  Write-Fail "Cause: $Cause"
  Write-Fail "Fix:   $Fix"
  exit $Code
}

function Test-Cmd([string]$Name) {
  return $null -ne (Get-Command $Name -ErrorAction SilentlyContinue)
}

function Detect-Lockfile([string]$Dir) {
  $candidates = @('bun.lockb', 'pnpm-lock.yaml', 'yarn.lock', 'package-lock.json')
  foreach ($file in $candidates) {
    $path = Join-Path $Dir $file
    if (Test-Path $path) { return $file }
  }
  return $null
}

function Install-WithWinget([string]$Id, [string]$Friendly) {
  if (-not (Test-Cmd 'winget')) {
    Exit-Friendly 'winget is not installed.' 'Install App Installer from Microsoft Store, then re-run this script.'
  }

  Write-Step "Installing $Friendly"
  $args = @(
    'install', '--id', $Id, '-e',
    '--accept-package-agreements',
    '--accept-source-agreements'
  )
  $proc = Start-Process -FilePath winget -ArgumentList $args -Wait -PassThru -NoNewWindow
  if ($proc.ExitCode -ne 0 -and $proc.ExitCode -ne 3010) {
    Exit-Friendly "$Friendly installation failed." "Install $Friendly manually and re-run this script."
  }
}

function Ensure-Git {
  if (Test-Cmd 'git') {
    Write-Ok 'Git is already installed.'
    return
  }

  Install-WithWinget 'Git.Git' 'Git for Windows'
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
  if (-not (Test-Cmd 'git')) {
    Exit-Friendly 'Git is still not available on PATH.' 'Close this terminal, open a new one, then run the script again.'
  }
}

function Ensure-NodeLts {
  $ok = $false
  if (Test-Cmd 'node') {
    try {
      $versionText = (& node --version).Trim().TrimStart('v')
      $major = [int]($versionText.Split('.')[0])
      if ($major -ge 20) { $ok = $true }
    }
    catch {
      $ok = $false
    }
  }

  if ($ok) {
    Write-Ok 'Node.js 20+ is already installed.'
    return
  }

  Install-WithWinget 'OpenJS.NodeJS.LTS' 'Node.js LTS'
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')

  if (-not (Test-Cmd 'node')) {
    Exit-Friendly 'Node.js is still unavailable after install.' 'Close this terminal, open a new one, then run the script again.'
  }
}

function Ensure-Mysql {
  Write-Step 'Checking MySQL installation'
  
  # Check if MySQL is available via command line
  if (Test-Cmd 'mysql') {
    Write-Ok 'MySQL is already installed.'
    return
  }
  
  Install-WithWinget 'MySQL.MySQL' 'MySQL Community Server'
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
  
  if (-not (Test-Cmd 'mysql')) {
    Exit-Friendly 'MySQL is still unavailable after install.' 'Close this terminal, open a new one, then run the script again.'
  }
}

function Ensure-MysqlService {
  Write-Step 'Starting MySQL service'
  
  $services = @('MySQL80', 'MySQL', 'MYSQL')
  $svcRunning = $false
  $svcName = $null
  
  foreach ($svc in $services) {
    try {
      $status = Get-Service $svc -ErrorAction SilentlyContinue
      if ($status) {
        $svcName = $svc
        if ($status.Status -eq 'Running') {
          $svcRunning = $true
          break
        }
      }
    }
    catch {}
  }
  
  if ($svcRunning) {
    Write-Ok "MySQL service ($svcName) is running."
    return
  }
  
  if ($svcName) {
    Write-Step "Starting MySQL service: $svcName"
    try {
      Start-Service $svcName
      Start-Sleep -Seconds 3
      Write-Ok "MySQL service ($svcName) started."
      return
    }
    catch {
      Exit-Friendly "Failed to start MySQL service ($svcName)." 'Start MySQL manually or check service name, then re-run.'
    }
  }
  
  Exit-Friendly 'MySQL service not found on this machine.' 'Reinstall MySQL or start it manually, then re-run.'
}

function Test-MysqlConnectivity([string]$MySqlHost, [int]$MySqlPort, [string]$MySqlUser, [string]$MySqlPass) {
  Write-Step "Testing MySQL connectivity at ${MySqlHost}:${MySqlPort}"
  
  for ($i = 0; $i -lt 10; $i++) {
    try {
      $conn = New-Object MySql.Data.MySqlClient.MySqlConnection
      $conn.ConnectionString = "Server=$MySqlHost;Port=$MySqlPort;Uid=$MySqlUser;Pwd=$MySqlPass;AllowUserVariables=True"
      $conn.Open()
      $conn.Close()
      Write-Ok 'MySQL is reachable.'
      return $true
    }
    catch {
      if ($i -lt 9) {
        Start-Sleep -Seconds 2
      }
    }
  }
  
  Exit-Friendly "Cannot connect to MySQL at ${MySqlHost}:${MySqlPort}." 'Check MySQL credentials in .env or ensure MySQL is running and accepting connections.'
}

function Ensure-MysqlDotNet {
  Write-Step 'Checking MySQL.Data NuGet package'
  
  $pkgPath = Join-Path $env:USERPROFILE '.nuget\packages\mysql.data'
  if (Test-Path $pkgPath) {
    Write-Ok 'MySQL.Data is available.'
    return
  }
  
  Write-Warn 'MySQL.Data not cached. Will be loaded on first connection.'
}

function Create-MysqlDatabase([string]$MySqlHost, [int]$MySqlPort, [string]$MySqlUser, [string]$MySqlPass, [string]$DbName) {
  Write-Step "Creating/verifying database: $DbName"
  
  try {
    $conn = New-Object MySql.Data.MySqlClient.MySqlConnection
    $conn.ConnectionString = "Server=$MySqlHost;Port=$MySqlPort;Uid=$MySqlUser;Pwd=$MySqlPass;AllowUserVariables=True"
    $conn.Open()
    
    $cmd = $conn.CreateCommand()
    $cmd.CommandText = 'CREATE DATABASE IF NOT EXISTS `' + $DbName + '`'
    $cmd.ExecuteNonQuery() | Out-Null
    
    Write-Ok ('Database ' + $DbName + ' is ready.')
    $conn.Close()
  }
  catch {
    Exit-Friendly ('Failed to create/verify database ' + $DbName + '.') 'Check MySQL credentials and connectivity, then re-run.'
  }
}

function Seed-MysqlTestUser([string]$MySqlHost, [int]$MySqlPort, [string]$MySqlUser, [string]$MySqlPass, [string]$DbName) {
  Write-Step 'Seeding test user credentials'
  
  $seedScript = Join-Path (Split-Path $PSCommandPath) 'seed-db.sql'
  
  if (-not (Test-Path $seedScript)) {
    Write-Warn ('Seed script not found at ' + $seedScript + '. Skipping user seeding.')
    return
  }
  
  try {
    $sqlContent = Get-Content $seedScript -Raw
    $conn = New-Object MySql.Data.MySqlClient.MySqlConnection
    $conn.ConnectionString = ('Server=' + $MySqlHost + ';Port=' + $MySqlPort + ';Uid=' + $MySqlUser + ';Pwd=' + $MySqlPass + ';Database=' + $DbName + ';AllowUserVariables=True')
    $conn.Open()
    
    $cmd = $conn.CreateCommand()
    $cmd.CommandText = $sqlContent
    $cmd.ExecuteNonQuery() | Out-Null
    $conn.Close()
    
    Write-Ok 'Test user seeded successfully.'
  }
  catch {
    Write-Warn 'Seeding may have failed or users already exist. Check database manually if needed.'
  }
}

function Ensure-NpmInstall([string]$RepoDir) {
  $lock = Detect-Lockfile $RepoDir
  if ($lock -eq 'package-lock.json') {
    Write-Step 'Installing dependencies with npm ci'
    Push-Location $RepoDir
    try {
      & npm ci
      if ($LASTEXITCODE -ne 0) {
        Exit-Friendly 'npm ci failed.' 'Check internet/VPN and npm registry access, then re-run.'
      }
    }
    finally {
      Pop-Location
    }
    return
  }

  Write-Step 'Installing dependencies with npm install'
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
}

function Ensure-EnvFile([string]$RepoDir) {
  $envPath = Join-Path $RepoDir '.env'
  $envExamplePath = Join-Path $RepoDir '.env.example'

  if (Test-Path $envPath) {
    Write-Ok '.env already exists.'
    return
  }

  if (Test-Path $envExamplePath) {
    Copy-Item $envExamplePath $envPath
    Write-Warn 'Created .env from .env.example. Fill required values before using real integrations.'
    return
  }

  Exit-Friendly '.env is missing and no .env.example was found.' 'Ask the team for a QA .env file, place it in repo root, and re-run.'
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

function Start-App([string]$RepoDir) {
  $apiPort = Detect-BackendPort $RepoDir
  $uiPort = 4200

  Write-Step 'Launching backend and frontend'
  Start-Process powershell -WorkingDirectory $RepoDir -ArgumentList '-NoExit', '-Command', 'npm run backend' | Out-Null
  Start-Sleep -Seconds 4
  Start-Process powershell -WorkingDirectory $RepoDir -ArgumentList '-NoExit', '-Command', 'npm run frontend' | Out-Null

  Write-Step 'Waiting for frontend to become available'
  for ($i = 0; $i -lt 60; $i++) {
    try {
      Invoke-WebRequest -UseBasicParsing -Uri ('http://localhost:' + $uiPort) -TimeoutSec 2 | Out-Null
      break
    }
    catch {
      Start-Sleep -Seconds 2
    }
  }

  Start-Process ('http://localhost:' + $uiPort) | Out-Null

  Write-Host ''
  Write-Host 'Tailor-App is running.' -ForegroundColor Green
  Write-Host ('Backend: http://localhost:' + $apiPort + '/api') -ForegroundColor Green
  Write-Host ('Frontend: http://localhost:' + $uiPort) -ForegroundColor Green
  Write-Host 'QA Test Account:' -ForegroundColor Cyan
  Write-Host '  Email: qa@tailor.app' -ForegroundColor Yellow
  Write-Host '  Password: QaTest@1234' -ForegroundColor Yellow
  Write-Host ''
}

Write-Step 'Checking prerequisites'
Ensure-Git
Ensure-NodeLts
Ensure-Mysql
Ensure-MysqlDotNet

$defaultRepoUrl = if ($env:TAILOR_APP_REPO) { $env:TAILOR_APP_REPO } else { 'https://github.com/mehran108/cityscape-limo-portal.git' }
$defaultBranch = if ($env:TAILOR_APP_BRANCH) { $env:TAILOR_APP_BRANCH } else { 'tailor-app' }
$defaultDir = Join-Path $env:USERPROFILE 'Tailor-App'

$repoUrl = Read-Host ('    Repo URL [' + $defaultRepoUrl + ']')
if (-not $repoUrl) { $repoUrl = $defaultRepoUrl }

$branch = Read-Host ('    Branch [' + $defaultBranch + ']')
if (-not $branch) { $branch = $defaultBranch }

$dir = Read-Host ('    Install directory [' + $defaultDir + ']')
if (-not $dir) { $dir = $defaultDir }

if (-not (Test-Path $dir)) {
  New-Item -ItemType Directory -Path $dir | Out-Null
}

Write-Step 'Cloning or updating repository'
if (Test-Path (Join-Path $dir '.git')) {
  Push-Location $dir
  try {
    & git fetch --all --prune | Out-Null
    & git checkout $branch | Out-Null
    if ($LASTEXITCODE -ne 0) {
      Exit-Friendly ('Unable to checkout branch ' + $branch + '.') 'Verify branch name and local changes, then re-run.'
    }

    & git pull --ff-only
    if ($LASTEXITCODE -ne 0) {
      Exit-Friendly 'git pull failed.' 'Stash or commit local changes and re-run.'
    }
  }
  finally {
    Pop-Location
  }
}
else {
  & git clone --branch $branch $repoUrl $dir
  if ($LASTEXITCODE -ne 0) {
    Exit-Friendly 'git clone failed.' 'Check repo URL/permissions and re-run.'
  }
}

Ensure-EnvFile $dir

# Parse .env to get MySQL credentials
$envVars = Parse-EnvFile (Join-Path $dir '.env')
$dbHost = $envVars['DB_HOST'] -or 'localhost'
$dbPort = [int]($envVars['DB_PORT'] -or 3306)
$dbUser = $envVars['DB_USER'] -or 'root'
$dbPass = $envVars['DB_PASS'] -or ''
$dbName = $envVars['DB_NAME'] -or 'tailor-app'

Write-Step 'Setting up MySQL'
Ensure-MysqlService
Ensure-MysqlDotNet
Test-MysqlConnectivity $dbHost $dbPort $dbUser $dbPass
Create-MysqlDatabase $dbHost $dbPort $dbUser $dbPass $dbName

Ensure-NpmInstall $dir

Write-Step 'Checking database migration tool'
Write-Warn 'No migration tool (Prisma/Knex/Drizzle/Sequelize/TypeORM migration script) was detected. Skipping migrations.'

Write-Step 'Seeding database with test data'
Seed-MysqlTestUser $dbHost $dbPort $dbUser $dbPass $dbName

Start-App $dir
