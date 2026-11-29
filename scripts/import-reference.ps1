param([switch]$Force)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$origin = [Uri]'https://www.math.uwaterloo.ca/~edupont/math115/practice/'
$queue = [Collections.Generic.Queue[string]]::new()
$seen = [Collections.Generic.HashSet[string]]::new()
$manifest = [Collections.Generic.List[object]]::new()
$queue.Enqueue('index.html')
$queue.Enqueue('js/app.js')
$queue.Enqueue('css/style.css')

while ($queue.Count) {
  $relative = $queue.Dequeue()
  if (!$seen.Add($relative)) { continue }
  $destination = Join-Path $projectRoot $relative
  if ((Test-Path -LiteralPath $destination) -and !$Force) { throw "File already exists: $relative. This importer is for initial setup; use -Force only to intentionally restore the reference." }
  $url = if ($relative -eq 'index.html') { $origin } else { [Uri]::new($origin, $relative) }
  $response = Invoke-WebRequest -Uri $url -UseBasicParsing
  $content = $response.Content
  [IO.Directory]::CreateDirectory((Split-Path -Parent $destination)) | Out-Null
  [IO.File]::WriteAllText($destination, $content, [Text.UTF8Encoding]::new($false))
  $manifest.Add(@{path=$relative; source=$url.AbsoluteUri; sha256=(Get-FileHash -LiteralPath $destination -Algorithm SHA256).Hash.ToLower()})
  Write-Output "Downloaded $relative"
  if ($relative.EndsWith('.js')) {
    $dependencies = [regex]::Matches($content, '(?:from\s*|import\s*)[''"](?<path>\.[^''"]+)[''"]')
    foreach ($dependency in $dependencies) {
      $resolved = [Uri]::new($url, $dependency.Groups['path'].Value)
      if (!$resolved.AbsoluteUri.StartsWith($origin.AbsoluteUri)) { throw 'Unexpected module origin' }
      $queue.Enqueue($origin.MakeRelativeUri($resolved).ToString())
    }
  }
}

$assets = @{
  'vendor/katex/katex.min.css'='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css'
  'vendor/katex/katex.min.js'='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js'
  'vendor/katex/auto-render.min.js'='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js'
  'vendor/mathjs/math.min.js'='https://cdnjs.cloudflare.com/ajax/libs/mathjs/12.4.1/math.min.js'
  'vendor/seedrandom/seedrandom.min.js'='https://cdnjs.cloudflare.com/ajax/libs/seedrandom/3.0.5/seedrandom.min.js'
  'vendor/jsxgraph/jsxgraph.css'='https://cdnjs.cloudflare.com/ajax/libs/jsxgraph/1.8.0/jsxgraph.css'
  'vendor/jsxgraph/jsxgraphcore.js'='https://cdnjs.cloudflare.com/ajax/libs/jsxgraph/1.8.0/jsxgraphcore.js'
}
foreach ($entry in $assets.GetEnumerator()) {
  $destination = Join-Path $projectRoot $entry.Key
  [IO.Directory]::CreateDirectory((Split-Path -Parent $destination)) | Out-Null
  Invoke-WebRequest -Uri $entry.Value -OutFile $destination -UseBasicParsing
  $manifest.Add(@{path=$entry.Key;source=$entry.Value;sha256=(Get-FileHash -LiteralPath $destination -Algorithm SHA256).Hash.ToLower()})
  Write-Output "Downloaded $($entry.Key)"
  if ($entry.Key.EndsWith('.css')) {
    $css = [IO.File]::ReadAllText($destination)
    # Modern browsers use WOFF2. The upstream CDN does not ship all legacy TTFs.
    $css = [regex]::Replace($css, ',url\([^)]+\.(?:woff|ttf)\) format\("[^"]+"\)', '')
    [IO.File]::WriteAllText($destination, $css, [Text.UTF8Encoding]::new($false))
    foreach ($match in [regex]::Matches($css, 'url\((?<path>[^)]+)\)')) {
      $font = $match.Groups['path'].Value.Trim('"', "'")
      if ($font.StartsWith('data:')) { continue }
      $fontUrl = [Uri]::new([Uri]$entry.Value, $font)
      $fontDestination = [IO.Path]::GetFullPath((Join-Path (Split-Path -Parent $destination) $font))
      if (!$fontDestination.StartsWith($projectRoot + [IO.Path]::DirectorySeparatorChar)) { throw 'Asset outside project' }
      [IO.Directory]::CreateDirectory((Split-Path -Parent $fontDestination)) | Out-Null
      Invoke-WebRequest -Uri $fontUrl -OutFile $fontDestination -UseBasicParsing
    }
  }
}
@{source=$origin.AbsoluteUri;capturedAt=[DateTime]::UtcNow.ToString('o');files=$manifest} | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $projectRoot 'reference-manifest.json') -Encoding utf8
