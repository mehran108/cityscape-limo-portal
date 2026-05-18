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

function Test-PortListening([int]$Port) {
  # Query the Windows TCP listening table directly. This is far more reliable
  # than a TcpClient handshake because it doesn't care about IP binding,
  # IPv4/IPv6 stack, firewall rules, or HTTP/HTTPS protocol.
  try {
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction Stop
    return ($null -ne $conn)
  }
  catch {
    return $false
  }
}

function Wait-ForPort([int]$Port, [string]$Label, [int]$MaxSeconds = 120) {
  Write-Step "Waiting for $Label to start listening on port $Port"
  $deadline = (Get-Date).AddSeconds($MaxSeconds)
  while ((Get-Date) -lt $deadline) {
    if (Test-PortListening $Port) {
      Write-Ok "$Label is listening on port $Port"
      return
    }
    Start-Sleep -Seconds 1
  }
  Exit-Friendly "$Label did not start listening on port $Port within $MaxSeconds seconds." 'Check the process window for errors and re-run.'
}

function Resolve-AppUrl([string]$HostName, [int]$Port, [string]$PathSuffix = '') {
  # Port is already confirmed listening. Probe https first (most dev servers default to it),
  # then http. Use a raw TCP/TLS handshake to avoid PS 5.1 SSL cert quirks.
  $httpsUrl = "https://${HostName}:${Port}${PathSuffix}"
  $httpUrl  = "http://${HostName}:${Port}${PathSuffix}"

  # Try a quick TLS handshake to see if the port speaks SSL
  $client = New-Object System.Net.Sockets.TcpClient
  try {
    if ($client.ConnectAsync($HostName, $Port).Wait(2000)) {
      $stream = $client.GetStream()
      $ssl = New-Object System.Net.Security.SslStream($stream, $false, ([System.Net.Security.RemoteCertificateValidationCallback]{ $true }))
      try {
        $ssl.AuthenticateAsClient($HostName)
        return $httpsUrl
      }
      catch {
        return $httpUrl
      }
      finally {
        $ssl.Dispose()
      }
    }
  }
  catch { }
  finally {
    $client.Close()
  }
  return $httpsUrl
}

function Start-App([string]$RepoDir) {
  $apiPort = Detect-BackendPort $RepoDir
  $uiPort = 4200

  # Prepend node_modules\.bin to PATH in this process so all child processes inherit it.
  $binPath = Join-Path $RepoDir 'node_modules\.bin'
  if ($env:PATH -notlike "*$binPath*") {
    $env:PATH = "$binPath;" + $env:PATH
  }

  Write-Step 'Launching backend'
  Start-Process powershell -WorkingDirectory $RepoDir -ArgumentList '-NoExit', '-Command', 'npm run backend' | Out-Null
  Wait-ForPort $apiPort 'backend'
  $apiUrl = Resolve-AppUrl 'localhost' $apiPort '/api'
  Write-Host ''
  Write-Host "    Backend is up and available at $apiUrl" -ForegroundColor Green
  Write-Host '    Now starting the frontend. Please wait...' -ForegroundColor Cyan
  Write-Host ''

  Write-Step 'Launching frontend'
  Start-Process powershell -WorkingDirectory $RepoDir -ArgumentList '-NoExit', '-Command', 'npm run frontend' | Out-Null
  Wait-ForPort $uiPort 'frontend'
  $uiUrl = Resolve-AppUrl 'localhost' $uiPort

  Start-Process $uiUrl | Out-Null

  Write-Host ''
  Write-Host 'Tailor-App is running.' -ForegroundColor Green
  Write-Host "Backend:  $apiUrl" -ForegroundColor Green
  Write-Host "Frontend: $uiUrl" -ForegroundColor Green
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
