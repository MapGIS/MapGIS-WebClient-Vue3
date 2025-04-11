@echo off
echo.
echo [信息] 发布
echo.

cd /d %~dp0

setlocal

call pnpm ui:publish:private
@REM call pnpm common:publish:private
@REM call pnpm leaflet:publish:private
@REM call pnpm mapboxgl:publish:private
call pnpm cesium:publish:private

endlocal