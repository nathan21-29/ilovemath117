param([switch]$Test, [switch]$Build)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$node = Get-Command node -ErrorAction SilentlyContinue
$nodePath = if ($node) { $node.Source } else { $null }
# NVM for Windows can have an installed runtime without an active global version.
$runtimeRoots = @((Join-Path $env:LOCALAPPDATA 'Author Software\nvm\installs'))
if ($nodePath) { $runtimeRoots += [IO.Path]::GetFullPath((Join-Path (Split-Path -Parent $nodePath) '..\installs')) }
foreach ($nvmRoot in $runtimeRoots) {
  if (!(Test-Path -LiteralPath $nvmRoot)) { continue }
  $installed = Get-ChildItem -LiteralPath $nvmRoot -Directory | Sort-Object { try { [version]$_.Name.TrimStart('v') } catch { [version]'0.0' } } -Descending | ForEach-Object { Join-Path $_.FullName 'node.exe' } | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
  if ($installed) { $nodePath = $installed; break }
}
if (!$nodePath) { throw 'Install Node.js 20 or newer, then run this launcher again.' }
Push-Location -LiteralPath $projectRoot
try {
  if ($Test) { & $nodePath --test tests/*.test.mjs }
  elseif ($Build) { & $nodePath scripts/build.mjs }
  else { & $nodePath scripts/serve.mjs }
  if ($LASTEXITCODE) { throw "Node exited with status $LASTEXITCODE" }
} finally { Pop-Location }
