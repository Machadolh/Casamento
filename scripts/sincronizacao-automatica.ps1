$ErrorActionPreference = 'Stop'

$repository = [System.IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$gitDirectory = Join-Path $repository '.git'
$logPath = Join-Path $gitDirectory 'auto-sync.log'
$git = (Get-Command git.exe -ErrorAction Stop).Source
$mutex = New-Object System.Threading.Mutex($false, 'Local\CasamentoLuizCarolinaAutoPush')

if (-not $mutex.WaitOne(0)) {
    exit 0
}

function Write-SyncLog {
    param([string]$Message)
    $line = '{0:u} {1}' -f (Get-Date), $Message
    Add-Content -LiteralPath $logPath -Value $line -Encoding UTF8
}

function Test-IsGitInternalPath {
    param([string]$RelativePath)
    if ([string]::IsNullOrWhiteSpace($RelativePath)) {
        return $false
    }

    $fullPath = [System.IO.Path]::GetFullPath((Join-Path $repository $RelativePath))
    $gitPrefix = $gitDirectory.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
    return $fullPath.StartsWith($gitPrefix, [System.StringComparison]::OrdinalIgnoreCase)
}

function Get-RepositoryStatus {
    $output = @(& $git -C $repository status --porcelain=v1 --untracked-files=all)
    if ($LASTEXITCODE -ne 0) {
        throw 'git status failed.'
    }
    return ($output -join "`n")
}

function Wait-ForQuietPeriod {
    param(
        [System.IO.FileSystemWatcher]$Watcher,
        [System.DateTime]$LastChange,
        [int]$QuietSeconds
    )

    while (((Get-Date) - $LastChange).TotalSeconds -lt $QuietSeconds) {
        $change = $Watcher.WaitForChanged([System.IO.WatcherChangeTypes]::All, 1000)
        if (-not $change.TimedOut -and -not (Test-IsGitInternalPath $change.Name)) {
            $LastChange = Get-Date
        }
    }
}

function Push-LocalCommits {
    $branch = @(& $git -C $repository symbolic-ref --quiet --short HEAD)
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace(($branch -join ''))) {
        throw 'Could not determine the current branch.'
    }

    while ($true) {
        & $git -C $repository push origin ('HEAD:refs/heads/{0}' -f ($branch -join '').Trim())
        if ($LASTEXITCODE -eq 0) {
            return
        }

        Write-SyncLog 'Push failed; will retry in 30 seconds. Check network and GitHub authentication.'
        Start-Sleep -Seconds 30
    }
}

$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = $repository
$watcher.IncludeSubdirectories = $true
$watcher.NotifyFilter = [System.IO.NotifyFilters]::FileName `
    -bor [System.IO.NotifyFilters]::DirectoryName `
    -bor [System.IO.NotifyFilters]::LastWrite `
    -bor [System.IO.NotifyFilters]::Size
$watcher.InternalBufferSize = 32768
$watcher.EnableRaisingEvents = $true
Write-SyncLog 'Automatic sync monitor started.'

try {
    while ($true) {
        $change = $watcher.WaitForChanged([System.IO.WatcherChangeTypes]::All, 1000)
        if ($change.TimedOut -or (Test-IsGitInternalPath $change.Name)) {
            continue
        }

        Wait-ForQuietPeriod -Watcher $watcher -LastChange (Get-Date) -QuietSeconds 6
        $status = Get-RepositoryStatus
        if ([string]::IsNullOrWhiteSpace($status)) {
            continue
        }

        & $git -C $repository add --all
        if ($LASTEXITCODE -ne 0) {
            Write-SyncLog 'git add failed; changes remain in the working tree.'
            continue
        }

        & $git -C $repository diff --cached --quiet
        if ($LASTEXITCODE -eq 0) {
            continue
        }
        if ($LASTEXITCODE -ne 1) {
            Write-SyncLog 'Could not inspect staged changes.'
            continue
        }

        $message = 'Auto-sync: project update ({0})' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
        & $git -C $repository commit -m $message -m 'Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>'
        if ($LASTEXITCODE -ne 0) {
            Write-SyncLog 'git commit failed; inspect the working tree and Git configuration.'
            continue
        }

        Write-SyncLog ('Created commit: {0}' -f $message)
        try {
            Push-LocalCommits
            Write-SyncLog 'Push completed successfully.'
        }
        catch {
            Write-SyncLog ('Push error: {0}' -f $_.Exception.Message)
        }
    }
}
finally {
    $watcher.EnableRaisingEvents = $false
    $watcher.Dispose()
    $mutex.ReleaseMutex()
    $mutex.Dispose()
}
