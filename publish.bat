@echo off
echo.
echo [信息] 发布
echo.

cd /d %~dp0

setlocal

call pnpm ui:publish
@REM call pnpm common:publish
@REM call pnpm leaflet:publish
call pnpm mapboxgl:publish
call pnpm cesium:publish

endlocal