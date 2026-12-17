param([string]$Source = 'dist', [string]$Target = 'pirogovx-ui.zip')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = (Resolve-Path $Source).Path.TrimEnd('\') + '\'
$destination = Join-Path (Get-Location) $Target
if (Test-Path $destination) { Remove-Item $destination -Force }
$archive = [System.IO.Compression.ZipFile]::Open($destination, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    Get-ChildItem $root -Recurse -File | ForEach-Object {
        $entry = $_.FullName.Substring($root.Length).Replace('\', '/')
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $entry, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally { $archive.Dispose() }
$zip = [System.IO.Compression.ZipFile]::OpenRead($destination)
try {
    $names = @($zip.Entries | ForEach-Object FullName)
    if ('pirogovx-ui.js' -notin $names) { throw 'JavaScript missing' }
    if (@($names | Where-Object { $_ -like 'pirogovx-icons/*.svg' }).Count -ne 12) { throw 'Icon pack invalid' }
    Write-Output "PACKAGED $destination : $($names.Count) entries"
} finally { $zip.Dispose() }

