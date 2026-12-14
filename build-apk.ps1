$ErrorActionPreference = "Stop"

$SDK_DIR = Join-Path $PSScriptRoot "android-sdk-portable"
$BUILD_TOOLS = Join-Path $SDK_DIR "android-14"
$PLATFORM = Join-Path $SDK_DIR "android-13"

$AAPT2 = Join-Path $BUILD_TOOLS "aapt2.exe"
$D8 = Join-Path $BUILD_TOOLS "d8.bat"
$ZIPALIGN = Join-Path $BUILD_TOOLS "zipalign.exe"
$APKSIGNER = Join-Path $BUILD_TOOLS "apksigner.bat"
$ANDROID_JAR = Join-Path $PLATFORM "android.jar"

$APP_DIR = Join-Path $PSScriptRoot "android-app"
$BUILD_DIR = Join-Path $APP_DIR "build"
$OBJ_DIR = Join-Path $BUILD_DIR "obj"
$PUBLIC_DIR = Join-Path $PSScriptRoot "public"

Write-Host "=== Building Flousi Native Android APK ===" -ForegroundColor Cyan

# 1. Clean & create build directories
if (Test-Path $BUILD_DIR) { Remove-Item -Recurse -Force $BUILD_DIR }
New-Item -ItemType Directory -Path $BUILD_DIR -Force | Out-Null
New-Item -ItemType Directory -Path $OBJ_DIR -Force | Out-Null
New-Item -ItemType Directory -Path $PUBLIC_DIR -Force | Out-Null

Set-Location $BUILD_DIR

# 2. Compile resources
Write-Host "1. Compiling resources with aapt2..." -ForegroundColor Yellow
& $AAPT2 compile --dir (Join-Path $APP_DIR "res") -o compiled_res.zip
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed!" }

# 3. Link resources and generate R.java
Write-Host "2. Linking resources and generating R.java..." -ForegroundColor Yellow
$MANIFEST = Join-Path $APP_DIR "AndroidManifest.xml"
$SRC_DIR = Join-Path $APP_DIR "src"
& $AAPT2 link -I $ANDROID_JAR compiled_res.zip --manifest $MANIFEST -o unaligned.apk --java $SRC_DIR
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed!" }

# 4. Compile Java classes with javac
Write-Host "3. Compiling Java sources with javac..." -ForegroundColor Yellow
$JAVA_FILES = Get-ChildItem -Path $SRC_DIR -Filter "*.java" -Recurse | Select-Object -ExpandProperty FullName
& javac -encoding UTF-8 -source 8 -target 8 -cp $ANDROID_JAR -d $OBJ_DIR $JAVA_FILES
if ($LASTEXITCODE -ne 0) { throw "javac compilation failed!" }

# 5. Convert class files to classes.dex using d8
Write-Host "4. Converting bytecode to classes.dex with d8..." -ForegroundColor Yellow
$CLASS_FILES = Get-ChildItem -Path $OBJ_DIR -Filter "*.class" -Recurse | Select-Object -ExpandProperty FullName
& $D8 --release --min-api 24 --output . $CLASS_FILES
if ($LASTEXITCODE -ne 0) { throw "d8 conversion failed!" }

# 6. Add classes.dex into unaligned.apk using jar or powershell archive
Write-Host "5. Packaging classes.dex into APK..." -ForegroundColor Yellow
& jar -uf unaligned.apk classes.dex
if ($LASTEXITCODE -ne 0) { throw "Adding classes.dex failed!" }

# 7. Align APK with zipalign
Write-Host "6. Aligning APK with zipalign..." -ForegroundColor Yellow
& $ZIPALIGN -p -f -v 4 unaligned.apk aligned.apk
if ($LASTEXITCODE -ne 0) { throw "zipalign failed!" }

# 8. Create signing key if not exists
$KEYSTORE = Join-Path $PSScriptRoot "flousi.keystore"
if (-not (Test-Path $KEYSTORE)) {
    Write-Host "7. Generating release keystore..." -ForegroundColor Yellow
    & keytool -genkeypair -v -keystore $KEYSTORE -alias flousi -keyalg RSA -keysize 2048 -validity 10000 `
        -storepass flousi2026 -keypass flousi2026 -dname "CN=Flousi, OU=Mobile, O=Flousi, L=Cairo, ST=Cairo, C=EG"
    if ($LASTEXITCODE -ne 0) { throw "keytool failed!" }
}

# 9. Sign APK with apksigner
Write-Host "8. Signing APK with apksigner..." -ForegroundColor Yellow
$FINAL_APK = Join-Path $PUBLIC_DIR "flousi.apk"
& $APKSIGNER sign --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true `
    --ks $KEYSTORE --ks-pass "pass:flousi2026" --key-pass "pass:flousi2026" --out $FINAL_APK aligned.apk
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed!" }

# 10. Verify signature
Write-Host "9. Verifying APK signature..." -ForegroundColor Yellow
& $APKSIGNER verify --verbose $FINAL_APK
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed!" }

Set-Location $PSScriptRoot
$APK_INFO = Get-Item $FINAL_APK
Write-Host "`nSUCCESS! Built and signed APK:" -ForegroundColor Green
Write-Host "File: $($APK_INFO.FullName)" -ForegroundColor Green
Write-Host "Size: $([math]::Round($APK_INFO.Length / 1KB, 1)) KB" -ForegroundColor Green
