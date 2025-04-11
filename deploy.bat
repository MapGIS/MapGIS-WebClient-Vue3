@echo off
echo.
echo [信息] 部署
echo.

cd /d %~dp0

setlocal

set SERVER_IP=%1
set SERVER_IP=%SERVER_IP:"=%

if "%SERVER_IP%" == "" (
  echo "未传入参数！"
  exit /B 0 
) else ( 
  echo "传入的参数为：%SERVER_IP%"
)

call pnpm ui:build
@REM call pnpm common:build
@REM call pnpm leaflet:build
@REM call pnpm mapboxgl:build
call pnpm cesium:build

call pnpm ui:deploy %SERVER_IP%
@REM call pnpm common:deploy %SERVER_IP%
@REM call pnpm leaflt:deploy %SERVER_IP%
@REM call pnpm mapboxgl:deploy %SERVER_IP%
call pnpm cesium:deploy %SERVER_IP%

endlocal