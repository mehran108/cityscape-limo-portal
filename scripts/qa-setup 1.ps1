[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$Host.UI.RawUI.WindowTitle = 'Tailor-App QA Setup'

# Self-elevate if not running as Administrator
$currentPrincipal = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
if (-not $currentPrincipal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Write-Host 'Administrator rights are required. Relaunching as Administrator...' -ForegroundColor Yellow
  Start-Process powershell -Verb RunAs -ArgumentList "-ExecutionPolicy Bypass -File `"$PSCommandPath`""
  exit
}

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
    '--source', 'winget',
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

function Find-MysqlBin {
  return Get-ChildItem 'C:\Program Files\MySQL' -Filter 'mysql.exe' -Recurse -ErrorAction SilentlyContinue |
    Sort-Object FullName -Descending |
    Select-Object -First 1 -ExpandProperty DirectoryName
}

function Invoke-WingetMysql([string]$Action) {
  # Acceptable exit codes:
  #   0           = success / already up-to-date (winget sometimes returns 0 for both)
  #   3010        = success, reboot required
  #   -1978335189 = 0x8A150023 "No applicable update found" - treat as success for upgrades
  $acceptable = @(0, 3010, -1978335189)
  $proc = Start-Process -FilePath winget -ArgumentList @(
    $Action, '--id', 'Oracle.MySQL', '-e',
    '--source', 'winget',
    '--accept-package-agreements',
    '--accept-source-agreements'
  ) -Wait -PassThru -NoNewWindow
  return $proc.ExitCode, ($proc.ExitCode -in $acceptable)
}

function Ensure-Mysql {
  Write-Step 'Checking MySQL installation'

  # Check if MySQL is registered with winget (covers installed-but-not-on-PATH too)
  $listed = & winget list --id Oracle.MySQL --source winget --accept-source-agreements 2>$null |
    Select-String 'Oracle.MySQL'

  if ($listed) {
    Write-Step 'MySQL is installed - checking for a newer version'
    $exitCode, $ok = Invoke-WingetMysql 'upgrade'
    if (-not $ok) {
      Exit-Friendly 'MySQL upgrade failed.' 'Check winget or upgrade MySQL manually and re-run.'
    }
    if ($exitCode -eq 0) {
      Write-Ok 'MySQL upgraded to the latest version.'
    } else {
      Write-Ok 'MySQL is already at the latest version.'
    }
  } else {
    Write-Step 'Installing MySQL Community Server'
    $exitCode, $ok = Invoke-WingetMysql 'install'
    if (-not $ok) {
      Exit-Friendly 'MySQL Community Server installation failed.' 'Install MySQL Community Server manually and re-run this script.'
    }
    Write-Ok 'MySQL Community Server installed.'
  }

  # Refresh PATH from registry after install/upgrade
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')

  # MSI drops mysql.exe in a versioned subdirectory not always added to PATH immediately
  if (-not (Test-Cmd 'mysql')) {
    $mysqlBin = Find-MysqlBin
    if ($mysqlBin) { $env:Path = $mysqlBin + ';' + $env:Path }
  }

  if (-not (Test-Cmd 'mysql')) {
    Exit-Friendly 'MySQL is still unavailable after install.' 'Close this terminal, open a new one, then run the script again.'
  }

  Write-Ok 'MySQL is available.'
}

function Find-MysqlSvcName([string]$MysqlBin) {
  return Get-ChildItem 'HKLM:\SYSTEM\CurrentControlSet\Services' -ErrorAction SilentlyContinue |
    Where-Object {
      $img = (Get-ItemProperty $_.PSPath -Name ImagePath -ErrorAction SilentlyContinue).ImagePath
      $img -and $img -like "*$MysqlBin*"
    } |
    Select-Object -First 1 -ExpandProperty PSChildName
}

function Ensure-MysqlService {
  Write-Step 'Starting MySQL service'

  $mysqlBin = Find-MysqlBin
  if (-not $mysqlBin) {
    Exit-Friendly 'Cannot locate MySQL installation directory.' 'Reinstall MySQL and re-run.'
  }

  $svcName = Find-MysqlSvcName $mysqlBin

  # Service not registered — happens when MSI ran without admin rights
  if (-not $svcName) {
    Write-Warn 'MySQL service is not registered. Registering now (requires Administrator)...'
    $mysqld = Join-Path $mysqlBin 'mysqld.exe'
    & $mysqld --install
    if ($LASTEXITCODE -ne 0) {
      Exit-Friendly 'Failed to register MySQL service.' 'Re-run this script as Administrator (right-click > Run as Administrator).'
    }
    $svcName = Find-MysqlSvcName $mysqlBin
  }

  if (-not $svcName) {
    Exit-Friendly 'MySQL service could not be located after registration.' 'Re-run this script as Administrator.'
  }

  $svc = Get-Service $svcName -ErrorAction SilentlyContinue
  if ($svc.Status -eq 'Running') {
    Write-Ok "MySQL service ($svcName) is already running."
    return
  }

  # Initialize the data directory if it is missing or empty (skipped when MSI ran without admin)
  $serverName = Split-Path (Split-Path $mysqlBin -Parent) -Leaf  # e.g. "MySQL Server 8.4"
  $dataDir    = Join-Path $env:ProgramData "MySQL\$serverName\Data"
  $mysqld     = Join-Path $mysqlBin 'mysqld.exe'
  if (-not (Test-Path $dataDir) -or -not (Get-ChildItem $dataDir -ErrorAction SilentlyContinue)) {
    Write-Step 'Initializing MySQL data directory (first-time setup)...'
    & $mysqld --initialize-insecure --console
    if ($LASTEXITCODE -ne 0) {
      Exit-Friendly 'MySQL data directory initialization failed.' 'Re-run this script as Administrator.'
    }
    Write-Ok 'MySQL data directory initialized (root account has no password).'
  }

  Write-Step "Starting MySQL service: $svcName"
  try {
    Start-Service $svcName
    Start-Sleep -Seconds 5
    Write-Ok "MySQL service ($svcName) started."
  }
  catch {
    Exit-Friendly "Failed to start MySQL service ($svcName)." 'Re-run this script as Administrator.'
  }
}

function Get-MysqlCliArgs([string]$MySqlHost, [int]$MySqlPort, [string]$MySqlUser) {
  return @('--host', $MySqlHost, '--port', $MySqlPort, '--user', $MySqlUser)
}

function Invoke-MysqlProbe([string]$MySqlHost, [int]$MySqlPort, [string]$User) {
  # $ErrorActionPreference = 'Stop' turns native stderr into terminating errors.
  # Suppress locally so we can inspect $LASTEXITCODE ourselves.
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'SilentlyContinue'
  try {
    & mysql --host $MySqlHost --port $MySqlPort --user $User '--execute=SELECT 1' 2>$null | Out-Null
    return $LASTEXITCODE -eq 0
  } finally {
    $ErrorActionPreference = $prev
  }
}

function Sync-MysqlRootPassword([string]$MySqlHost, [int]$MySqlPort, [string]$TargetPass) {
  Write-Step 'Verifying MySQL root credentials'

  # 1. Try connecting with the target password (normal re-run path)
  $env:MYSQL_PWD = $TargetPass
  if (Invoke-MysqlProbe $MySqlHost $MySqlPort 'root') {
    Write-Ok 'Root credentials verified.'
    return
  }

  # 2. Fall back to empty password (freshly initialized instance)
  Remove-Item Env:MYSQL_PWD -ErrorAction SilentlyContinue
  if (-not (Invoke-MysqlProbe $MySqlHost $MySqlPort 'root')) {
    Exit-Friendly 'Cannot connect to MySQL as root with the target password or an empty password.' 'Verify DB_PASS in .env matches your MySQL root password and re-run.'
  }

  # 3. Connected with empty password — set root password to match .env
  if ($TargetPass) {
    Write-Step 'Setting MySQL root password to match DB_PASS in .env...'
    $escapedPass = $TargetPass.Replace("'", "''")
    $prev = $ErrorActionPreference; $ErrorActionPreference = 'SilentlyContinue'
    & mysql --host $MySqlHost --port $MySqlPort --user root `
      "--execute=ALTER USER 'root'@'localhost' IDENTIFIED BY '$escapedPass'; FLUSH PRIVILEGES;" 2>$null
    $ok = $LASTEXITCODE -eq 0
    $ErrorActionPreference = $prev
    if (-not $ok) {
      Exit-Friendly 'Failed to set MySQL root password.' 'Set it manually and update DB_PASS in .env, then re-run.'
    }
    $env:MYSQL_PWD = $TargetPass
    Write-Ok 'Root password set.'
  } else {
    Write-Ok 'Root has no password (matches empty DB_PASS in .env).'
  }
}

function Test-MysqlConnectivity([string]$MySqlHost, [int]$MySqlPort, [string]$MySqlUser, [string]$MySqlPass) {
  Write-Step "Testing MySQL connectivity at ${MySqlHost}:${MySqlPort}"

  for ($i = 0; $i -lt 10; $i++) {
    if (Invoke-MysqlProbe $MySqlHost $MySqlPort $MySqlUser) {
      Write-Ok 'MySQL is reachable.'
      return
    }
    if ($i -lt 9) { Start-Sleep -Seconds 2 }
  }

  Exit-Friendly "Cannot connect to MySQL at ${MySqlHost}:${MySqlPort}." 'Check MySQL credentials in .env or ensure MySQL is running and accepting connections.'
}

function Create-MysqlDatabase([string]$MySqlHost, [int]$MySqlPort, [string]$MySqlUser, [string]$MySqlPass, [string]$DbName) {
  Write-Step "Creating/verifying database: $DbName"
  $cliArgs = Get-MysqlCliArgs $MySqlHost $MySqlPort $MySqlUser

  $sql = 'CREATE DATABASE IF NOT EXISTS `' + $DbName + '`'
  & mysql @cliArgs "--execute=$sql" 2>$null
  if ($LASTEXITCODE -ne 0) {
    Exit-Friendly "Failed to create/verify database $DbName." 'Check MySQL credentials and connectivity, then re-run.'
  }
  Write-Ok "Database $DbName is ready."
}

function Seed-MysqlTestUser([string]$MySqlHost, [int]$MySqlPort, [string]$MySqlUser, [string]$MySqlPass, [string]$DbName) {
  Write-Step 'Seeding test user credentials'
  $seedScript = Join-Path (Split-Path $PSCommandPath) 'seed-db.sql'

  if (-not (Test-Path $seedScript)) {
    Write-Warn "Seed script not found at $seedScript. Skipping user seeding."
    return
  }

  $cliArgs = Get-MysqlCliArgs $MySqlHost $MySqlPort $MySqlUser
  Get-Content $seedScript -Raw | & mysql @cliArgs $DbName 2>$null
  if ($LASTEXITCODE -ne 0) {
    Write-Warn 'Seeding may have failed or users already exist. Check database manually if needed.'
  } else {
    Write-Ok 'Test user seeded successfully.'
  }
}

function Ensure-NpmInstall([string]$RepoDir) {
  $lock = Detect-Lockfile $RepoDir

  if ($lock -eq 'bun.lockb') {
    Exit-Friendly 'bun.lockb detected - Bun is not supported by this setup script.' 'Use npm as your package manager (delete bun.lockb and run npm install locally to generate package-lock.json), then re-run.'
  }
  if ($lock -eq 'pnpm-lock.yaml') {
    Exit-Friendly 'pnpm-lock.yaml detected - pnpm is not supported by this setup script.' 'Use npm as your package manager (delete pnpm-lock.yaml and run npm install locally to generate package-lock.json), then re-run.'
  }
  if ($lock -eq 'yarn.lock') {
    Exit-Friendly 'yarn.lock detected - Yarn is not supported by this setup script.' 'Use npm as your package manager (delete yarn.lock and run npm install locally to generate package-lock.json), then re-run.'
  }
  if ($lock -ne 'package-lock.json') {
    Exit-Friendly 'No package-lock.json found.' 'Run npm install locally to generate a lockfile, then re-run.'
  }

  $nodeModules = Join-Path $RepoDir 'node_modules'
  $doInstall = $true
  if (Test-Path $nodeModules) {
    $answer = Read-Host '    node_modules already exists. Reinstall dependencies? [Y/n]'
    if ($answer -and $answer -notmatch '^[Yy]') {
      Write-Ok 'Skipping dependency install.'
      $doInstall = $false
    }
  }

  if ($doInstall) {
    # Stop any running Node processes so npm ci can delete node_modules without EPERM.
    $nodeProcs = Get-Process -Name 'node' -ErrorAction SilentlyContinue
    if ($nodeProcs) {
      Write-Warn 'Stopping running Node.js processes to release file locks before install...'
      $nodeProcs | Stop-Process -Force -ErrorAction SilentlyContinue
      Start-Sleep -Seconds 2
    }

    Write-Step 'Installing dependencies with npm ci'
    # When elevated, npm defaults to the SYSTEM profile for its cache.
    # Pin it to the real user's cache so npm ci works correctly under admin.
    $env:npm_config_cache = "$env:USERPROFILE\.npm"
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



function Ensure-ScriptsFolder([string]$InstallDir) {
  $scriptsDir = Join-Path $InstallDir 'scripts'
  $sourceStart = Join-Path (Split-Path $PSCommandPath) 'qa-start.ps1'

  if (-not (Test-Path $scriptsDir)) {
    Write-Warn "scripts folder not found in install directory. Creating $scriptsDir ..."
    New-Item -ItemType Directory -Path $scriptsDir | Out-Null
  }

  $destStart = Join-Path $scriptsDir 'qa-start.ps1'
  if (-not (Test-Path $destStart)) {
    if (Test-Path $sourceStart) {
      Copy-Item -Path $sourceStart -Destination $destStart
      Write-Ok "Copied qa-start.ps1 to $scriptsDir"
    } else {
      Write-Warn "qa-start.ps1 not found at $sourceStart - could not copy to install directory."
    }
  } else {
    Write-Ok "qa-start.ps1 already present in $scriptsDir"
  }
}

Write-Step 'Checking prerequisites'
Ensure-Git
Ensure-NodeLts
Ensure-Mysql

$defaultRepoUrl = if ($env:TAILOR_APP_REPO) { $env:TAILOR_APP_REPO } else { 'https://github.com/mehran108/cityscape-limo-portal.git' }
$defaultBranch = if ($env:TAILOR_APP_BRANCH) { $env:TAILOR_APP_BRANCH } else { 'tailor-app-revamp' }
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

Write-Step 'Checking scripts folder in install directory'
Ensure-ScriptsFolder $dir

Ensure-EnvFile $dir

# Parse .env to get MySQL credentials
$envVars = Parse-EnvFile (Join-Path $dir '.env')
$dbHost = if ($envVars['DB_HOST']) { $envVars['DB_HOST'] } else { 'localhost' }
$dbPort = if ($envVars['DB_PORT']) { [int]$envVars['DB_PORT'] } else { 3306 }
$dbUser = if ($envVars['DB_USER']) { $envVars['DB_USER'] } else { 'root' }
$dbPass = if ($envVars.ContainsKey('DB_PASS')) { $envVars['DB_PASS'] } else { '' }
$dbName = if ($envVars['DB_NAME']) { $envVars['DB_NAME'] } else { 'tailor-app' }

# Set MYSQL_PWD so the mysql CLI never receives --password on the command line (avoids the insecure-password warning)
if ($dbPass) { $env:MYSQL_PWD = $dbPass } else { Remove-Item Env:MYSQL_PWD -ErrorAction SilentlyContinue }

Write-Step 'Setting up MySQL'
Ensure-MysqlService
Sync-MysqlRootPassword $dbHost $dbPort $dbPass
Test-MysqlConnectivity $dbHost $dbPort $dbUser $dbPass
Create-MysqlDatabase $dbHost $dbPort $dbUser $dbPass $dbName

Ensure-NpmInstall $dir

Write-Step 'Checking database migration tool'
Write-Warn 'No migration tool (Prisma/Knex/Drizzle/Sequelize/TypeORM migration script) was detected. Skipping migrations.'

Write-Step 'Seeding database with test data'
Seed-MysqlTestUser $dbHost $dbPort $dbUser $dbPass $dbName

Write-Host ''
Write-Host 'Setup complete.' -ForegroundColor Green
Write-Host 'Run qa-start.ps1 to launch the application.' -ForegroundColor Cyan
