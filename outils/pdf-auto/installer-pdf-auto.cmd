@echo off
rem Cree sur le bureau le raccourci "Kitab wa Hikmah PDF" : un Chrome a part, regle pour enregistrer
rem les impressions en PDF sans rien demander. A lancer une seule fois. Le Chrome habituel ne change pas.
set "KWH_FICHIER=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:KWH_FICHIER); & ([scriptblock]::Create($t.Substring($t.LastIndexOf('#SUITE#')+7)))"
echo.
pause
exit /b
#SUITE#
$ErrorActionPreference = 'Stop'
try {
  # 1. Chrome
  $chrome = $null
  foreach ($c in @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")) {
    if (-not $chrome -and (Test-Path -LiteralPath $c)) { $chrome = $c }
  }
  if (-not $chrome) { throw 'Google Chrome est introuvable sur cet ordinateur. Installez-le, puis relancez ce fichier.' }

  # 2. Dossier des PDF : Telechargements\PDF Kitab wa Hikmah
  $telechargements = (New-Object -ComObject Shell.Application).Namespace('shell:Downloads').Self.Path
  $dossier = Join-Path $telechargements 'PDF Kitab wa Hikmah'
  New-Item -ItemType Directory -Force -Path $dossier | Out-Null

  # 3. Chrome a part : ses reglages d'impression (PDF, fonds et couleurs, sans en-tete de navigateur)
  $profil = Join-Path $env:LOCALAPPDATA 'KitabWaHikmahPDF'
  $ouvert = Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -like '*KitabWaHikmahPDF*' }
  if ($ouvert) { throw 'Fermez d''abord la fenetre "Kitab wa Hikmah PDF", puis relancez ce fichier.' }
  $prefs = Join-Path $profil 'Default\Preferences'
  New-Item -ItemType Directory -Force -Path (Split-Path $prefs) | Out-Null
  $apercu = @{ version = 2; recentDestinations = @(@{ id = 'Save as PDF'; origin = 'local'; account = '' }); selectedDestinationId = 'Save as PDF'
    isHeaderFooterEnabled = $false; isCssBackgroundEnabled = $true } | ConvertTo-Json -Compress -Depth 5
  $p = New-Object PSObject
  if (Test-Path -LiteralPath $prefs) { try { $p = [IO.File]::ReadAllText($prefs) | ConvertFrom-Json } catch {} }
  $p | Add-Member -Force NoteProperty printing @{ print_preview_sticky_settings = @{ appState = $apercu } }
  $p | Add-Member -Force NoteProperty savefile @{ default_directory = $dossier }
  [IO.File]::WriteAllText($prefs, ($p | ConvertTo-Json -Compress -Depth 60))

  # 4. Raccourci sur le bureau
  $r = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Kitab wa Hikmah PDF.lnk'))
  $r.TargetPath = $chrome
  $r.Arguments = '--user-data-dir="' + $profil + '" --kiosk-printing --no-first-run --no-default-browser-check --start-maximized "https://qiraat.fr/accueil.html?pdf-auto=1"'
  $r.WorkingDirectory = $dossier
  $r.Description = 'Un PDF par eleve, enregistre sans question'
  # Icone du site (une image PNG dans un fichier .ico) ; a defaut, celle de Chrome
  try {
    $ico = Join-Path $profil 'kwh.ico'
    [Net.ServicePointManager]::SecurityProtocol = 'Tls12'
    $png = (New-Object Net.WebClient).DownloadData('https://qiraat.fr/icones/icone-192.png')
    $tete = [byte[]](0,0,1,0,1,0,192,192,0,0,1,0,32,0) + [BitConverter]::GetBytes([int]$png.Length) + [BitConverter]::GetBytes([int]22)
    [IO.File]::WriteAllBytes($ico, [byte[]]($tete + $png))
    $r.IconLocation = "$ico,0"
  } catch { $r.IconLocation = "$chrome,0" }
  $r.Save()

  Write-Host ''
  Write-Host 'C''est fait.' -ForegroundColor Green
  Write-Host 'Sur le bureau : "Kitab wa Hikmah PDF". Ouvrez-le, connectez-vous une fois, puis imprimez pour une classe.'
  Write-Host "Les PDF arrivent dans : $dossier"
} catch {
  Write-Host ''
  Write-Host $_.Exception.Message -ForegroundColor Red
}
