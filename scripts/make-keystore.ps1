# One-time: creates the release signing key and android/keystore.properties (both git-ignored).
# Keep android/keystore/easygymtrack.jks and its password somewhere safe: Android only installs
# updates signed with the same key, so losing it means uninstalling (and losing data) to update.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$dir = Join-Path $root 'android\keystore'
$jks = Join-Path $dir 'easygymtrack.jks'
$props = Join-Path $root 'android\keystore.properties'
if (Test-Path $jks) { Write-Host "Keystore already exists: $jks"; exit 0 }
New-Item -ItemType Directory -Force $dir | Out-Null

$sec = Read-Host 'Choose a keystore password (6+ characters)' -AsSecureString
$pw = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
if ($pw.Length -lt 6) { throw 'Password must be at least 6 characters.' }

& keytool -genkeypair -v -keystore $jks -alias easygymtrack -keyalg RSA -keysize 2048 -validity 10000 `
  -storepass $pw -keypass $pw -dname 'CN=Easy Gym Track'
if ($LASTEXITCODE -ne 0) { throw 'keytool failed. Is JAVA_HOME\bin on your PATH?' }

@"
storeFile=keystore/easygymtrack.jks
storePassword=$pw
keyAlias=easygymtrack
keyPassword=$pw
"@ | Set-Content -Encoding ascii $props
Write-Host "Created $jks and $props. Now run: npm run apk:release"
