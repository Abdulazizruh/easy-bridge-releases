; Easy Bridge as one program file. Everything it unpacks and keeps stays in one folder beside it, «EasyBridge-data»:
; the unpacked app (app\), the settings and pairings (data\), the backups (backups\) and the updates (core\).
; The first start unpacks the app once; later starts open it at once. Moving the file together with that folder
; moves everything; nothing is written anywhere else on the computer.
Unicode true
!include "FileFunc.nsh"
!define /ifndef VERSION "0.0.0"
!define /ifndef SHELL "shell"
Name "Easy Bridge"
OutFile "${OUT}"
Icon "${ICON}"
RequestExecutionLevel user
SilentInstall silent
SetCompressor /SOLID lzma
SetCompressorDictSize 64
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "Easy Bridge"
VIAddVersionKey "FileDescription" "Easy Bridge"
VIAddVersionKey "CompanyName" "Abdulazizruh"
VIAddVersionKey "LegalCopyright" "Copyright (c) 2026 Abdulazizruh. All rights reserved."
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"

Section
  ; Inside its own folder; only where that folder cannot be written to (for example under Program Files) the
  ; user's local app folder is used instead.
  StrCpy $4 "$EXEDIR\EasyBridge-data"
  ClearErrors
  CreateDirectory "$4\app"
  IfErrors 0 +4
    StrCpy $4 "$LOCALAPPDATA\EasyBridge"
    ClearErrors
    CreateDirectory "$4\app"
  StrCpy $0 "$4\app\${SHELL}"
  ; The one-file program of 0.1.29 unpacked into the user's local app folder: that copy is removed.
  StrCmp $4 "$LOCALAPPDATA\EasyBridge" +2 0
    RMDir /r "$LOCALAPPDATA\EasyBridge"
  ; The program itself (Electron and Node), once per version of them.
  IfFileExists "$0\EasyBridge.exe" core 0
    Banner::show "Easy Bridge - first start / التشغيل الأول"
    RMDir /r "$0.tmp"
    SetOutPath "$0.tmp"
    File /r "${STAGE}\shell\*.*"
    SetOutPath "$TEMP"
    Rename "$0.tmp" "$0"
    Banner::destroy
  core:
  ; The app's own core that came with this file, replaced when this file is newer.
  ClearErrors
  FileOpen $1 "$0\resources\core.version" r
  FileRead $1 $2
  FileClose $1
  StrCmp $2 "${VERSION}" run 0
    RMDir /r "$0\resources\core.tmp"
    SetOutPath "$0\resources\core.tmp"
    File /r "${STAGE}\core\*.*"
    SetOutPath "$TEMP"
    RMDir /r "$0\resources\core.old"
    Rename "$0\resources\core" "$0\resources\core.old"
    Rename "$0\resources\core.tmp" "$0\resources\core"
    IfErrors run 0
    FileOpen $1 "$0\resources\core.version" w
    FileWrite $1 "${VERSION}"
    FileClose $1
    RMDir /r "$0\resources\core.old"
  run:
  System::Call 'Kernel32::SetEnvironmentVariable(t "EB_DATA", t "$4")i'
  System::Call 'Kernel32::SetEnvironmentVariable(t "EB_LAUNCHER", t "$EXEPATH")i'
  System::Call 'Kernel32::SetEnvironmentVariable(t "EB_LAUNCHER_VERSION", t "${VERSION}")i'
  ${GetParameters} $3
  Exec '"$0\EasyBridge.exe" $3'
SectionEnd
