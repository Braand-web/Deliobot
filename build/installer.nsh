; Use the volume and file index, since junctions and hard links can give
; one executable different paths.
!macro odbFileId path result missing
  System::Call 'kernel32::CreateFileW(w "${path}", i 0, i 7, p 0, i 3, i 0, p 0) p.R0 ?e'
  Pop $R2
  ${If} $R0 == -1
    ; ERROR_FILE_NOT_FOUND or ERROR_PATH_NOT_FOUND
    StrCmp $R2 2 ${missing}
    StrCmp $R2 3 ${missing} odb_wait
  ${EndIf}
  System::Call 'kernel32::GetFileInformationByHandle(p R0, p R1) i.R2'
  System::Call 'kernel32::CloseHandle(p R0)'
  StrCmp $R2 0 odb_wait
  ; BY_HANDLE_FILE_INFORMATION: volume serial, file index high and low.
  System::Call '*$R1(i, i, i, i, i, i, i, i.R2, i, i, i, i.R3, i.R4)'
  StrCpy ${result} "$R2:$R3:$R4"
!macroend

!macro odbCheckDirectory directory next
  StrCmp ${directory} "" ${next}
  StrCmp $4 "${directory}\${APP_EXECUTABLE_FILENAME}" odb_wait
  !insertmacro odbFileId "${directory}\${APP_EXECUTABLE_FILENAME}" $9 ${next}
  StrCmp $8 $9 odb_wait
!macroend

; Older installations may register only an UninstallString.
!macro odbRegisteredDirectory root result
  ReadRegStr ${result} ${root} "${INSTALL_REGISTRY_KEY}" InstallLocation
  ${If} ${result} == ""
    ReadRegStr ${result} ${root} "${UNINSTALL_REGISTRY_KEY}" UninstallString
    !ifdef UNINSTALL_REGISTRY_KEY_2
      ${If} ${result} == ""
        ReadRegStr ${result} ${root} "${UNINSTALL_REGISTRY_KEY_2}" UninstallString
      ${EndIf}
    !endif
    !insertmacro GetInQuotes ${result} "${result}"
    ${If} ${result} != ""
      Push ${result}
      Call GetFileParent
      Pop ${result}
    ${EndIf}
  ${EndIf}
!macroend

!macro customCheckAppRunning
  System::Store S
  odb_check:
    !ifndef BUILD_UNINSTALLER
      !insertmacro odbRegisteredDirectory SHELL_CONTEXT $R5
      StrCpy $R6 ""
      ${If} $installMode == "all"
        !insertmacro odbRegisteredDirectory HKCU $R6
      ${EndIf}
    !endif
    System::Call 'kernel32::GetTickCount() i.r6'
    ; PROCESSENTRY32W in electron-builder's 32-bit Unicode NSIS process.
    ; Reserve another 52 bytes for BY_HANDLE_FILE_INFORMATION.
    System::Alloc 608
    Pop $0
    StrCmp $0 0 odb_busy
    System::Call '*$0(i 556)'
    IntOp $R1 $0 + 556

  odb_snapshot:
    System::Call 'kernel32::CreateToolhelp32Snapshot(i 2, i 0) p.r1'
    StrCmp $1 -1 odb_free
    System::Call 'kernel32::Process32FirstW(p r1, p r0) i.r2'
    StrCmp $2 0 odb_close

  odb_process:
    System::Call '*$0(i, i, i.r3, i, i, i, i, i, i, &w260.r4)'
    StrCmp $4 "${APP_EXECUTABLE_FILENAME}" odb_match
  odb_next:
    System::Call 'kernel32::Process32NextW(p r1, p r0) i.r2 ?e'
    Pop $5
    StrCmp $2 0 0 odb_process
    ; Process32NextW returns zero for both errors and the end of the snapshot.
    StrCmp $5 18 odb_clear odb_close

  odb_match:
    ; SYNCHRONIZE | PROCESS_QUERY_LIMITED_INFORMATION. A process may
    ; have exited between the snapshot and OpenProcess (87).
    System::Call 'kernel32::OpenProcess(i 0x00101000, i 0, i r3) p.r7 ?e'
    Pop $2
    StrCmp $7 0 0 odb_open
    StrCmp $2 87 0 odb_close
    System::Call 'kernel32::CloseHandle(p r1)'
    System::Call 'kernel32::GetTickCount() i.r5'
    IntOp $5 $5 - $6
    IntCmpU $5 30000 odb_free odb_snapshot odb_free
  odb_open:
    System::Call 'kernel32::QueryFullProcessImageNameW(p r7, i 0, w .r4, *i ${NSIS_MAX_STRLEN}) i.r2'
    StrCmp $2 0 odb_wait
    !insertmacro odbFileId "$4" $8 odb_wait
    !insertmacro odbCheckDirectory $INSTDIR odb_registered
  odb_registered:
    !ifndef BUILD_UNINSTALLER
      !insertmacro odbCheckDirectory $R5 odb_user
    odb_user:
      !insertmacro odbCheckDirectory $R6 odb_unrelated
    odb_unrelated:
    !endif
    System::Call 'kernel32::CloseHandle(p r7)'
    Goto odb_next

  odb_wait:
    System::Call 'kernel32::CloseHandle(p r1)'
    System::Call 'kernel32::GetTickCount() i.r5'
    IntOp $5 $5 - $6
    IntOp $5 30000 - $5
    IntCmp $5 0 odb_timeout odb_timeout 0
    System::Call 'kernel32::WaitForSingleObject(p r7, i r5) i.r2'
    System::Call 'kernel32::CloseHandle(p r7)'
    ; Re-enumerate after exit to cover children and a newly opened instance.
    StrCmp $2 0 odb_snapshot odb_free
  odb_timeout:
    System::Call 'kernel32::CloseHandle(p r7)'
    Goto odb_free

  odb_close:
    System::Call 'kernel32::CloseHandle(p r1)'
  odb_free:
    System::Free $0
  odb_busy:
    IfSilent odb_cancel
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(appCannotBeClosed)" IDRETRY odb_check
  odb_cancel:
    SetErrorLevel 1
    Quit

  odb_clear:
    System::Call 'kernel32::CloseHandle(p r1)'
    System::Free $0
    System::Store L
!macroend

; Electron 43 stops at launch (0x80000003) when the install folder's ACL names
; an AppContainer package but not ALL APPLICATION PACKAGES (S-1-15-2-1), which
; some Windows 11 machines pass down from %LOCALAPPDATA%. S-1-15-2-2 is
; ALL RESTRICTED APPLICATION PACKAGES. Windows applies an inheritable grant to
; the files already in the folder. The full path keeps an icacls.exe beside a
; downloaded setup.exe from running instead.
; https://github.com/milind-soni/Deliobot/issues/8592
!macro customInstall
  nsExec::ExecToLog '"$SYSDIR\icacls.exe" "$INSTDIR" /grant *S-1-15-2-1:(OI)(CI)(RX) *S-1-15-2-2:(OI)(CI)(RX) /C /Q'
  Pop $R0
!macroend
