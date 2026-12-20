$root = $PSScriptRoot
$l = New-Object System.Net.HttpListener
$port = if ($env:PORT) { $env:PORT } else { 8780 }
$l.Prefixes.Add("http://localhost:$port/")
$l.Start()
Write-Output "Serving VQH / Alameda Transfer Candidate on http://localhost:$port/"
$page = if ($env:START_PAGE) { $env:START_PAGE } else { "" }
Start-Process "http://localhost:$port/$page"
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript'; '.css'='text/css'; '.json'='application/json'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.webp'='image/webp'; '.svg'='image/svg+xml'; '.webm'='video/webm'; '.glb'='model/gltf-binary' }
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'))
    if ($p -eq '') { $p = 'index.html' }
    if ($p -eq 'assets/wildlife/manifest.json') {
      $saved = Get-Content (Join-Path $root $p) -Raw | ConvertFrom-Json
      $ids = @($saved.species) + @(Get-ChildItem (Join-Path $root 'assets/wildlife/presets') -Filter '*.json' | ForEach-Object { $_.BaseName })
      $ids = @($ids | Select-Object -Unique | Where-Object { Test-Path (Join-Path $root ('assets/wildlife/presets/' + $_ + '.json')) })
      $b = [Text.Encoding]::UTF8.GetBytes((@{schemaVersion=1;species=$ids;realms=@{R1=@($ids | Where-Object { $_ -match '_R1_' });SEA_R2=@($ids | Where-Object { $_ -match '^SEA_R2_' });TOXIC=@($ids | Where-Object { $_ -match '^TOXIC_' });MONSTER=@($ids | Where-Object { $_ -match '^(INSECT|MONSTER)_' })}} | ConvertTo-Json -Compress))
      $c.Response.ContentType = 'application/json'; $c.Response.Headers.Add('Cache-Control','no-store'); $c.Response.OutputStream.Write($b,0,$b.Length); $c.Response.Close(); continue
    }
    $f = [IO.Path]::GetFullPath((Join-Path $root $p))
    if ($f.StartsWith($root.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase) -and (Test-Path $f -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($f)
      $t = $types[[IO.Path]::GetExtension($f)]
      if ($t) { $c.Response.ContentType = $t }
      $c.Response.Headers.Add('Cache-Control','no-store')
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch {}
  $c.Response.Close()
}
