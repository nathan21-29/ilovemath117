$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$html = [IO.File]::ReadAllText((Join-Path $projectRoot 'index.html'))
$url = [regex]::Match($html, 'href="(https://fonts.googleapis.com/css2[^"]+)"').Groups[1].Value
if (!$url) { throw 'No upstream Google Fonts stylesheet found. Fonts have already been vendored or the reference has changed.' }
$agent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
$css = (Invoke-WebRequest -Uri $url -UserAgent $agent -UseBasicParsing).Content
$faces = [regex]::Matches($css, '/\* latin \*/\s*(@font-face\s*\{[^}]+\})')
if (!$faces.Count) { throw 'No Latin font faces returned' }
$fontRoot = Join-Path $projectRoot 'vendor/fonts'
[IO.Directory]::CreateDirectory($fontRoot) | Out-Null
$seen = [Collections.Generic.HashSet[string]]::new()
$output = ''
foreach ($face in $faces) {
  $block = $face.Groups[1].Value
  foreach ($match in [regex]::Matches($block, 'url\((https://fonts.gstatic.com/[^)]+)\)')) {
    $remote = $match.Groups[1].Value
    $name = [Uri]::new($remote).AbsolutePath.TrimStart('/').Replace('/', '-')
    if ($seen.Add($remote)) { Invoke-WebRequest -Uri $remote -OutFile (Join-Path $fontRoot $name) -UseBasicParsing }
    $block = $block.Replace($remote, './' + $name)
  }
  $output += $block + "`n"
}
[IO.File]::WriteAllText((Join-Path $fontRoot 'fonts.css'), $output, [Text.UTF8Encoding]::new($false))
Write-Output "Saved $($seen.Count) font files for $($faces.Count) font faces."
