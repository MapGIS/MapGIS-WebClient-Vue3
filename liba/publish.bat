@echo off
echo.
echo [信息] 发布
echo.

cd /d %~dp0

setlocal

set REGISTRY_TYPE=%1
set REGISTRY_RUL=https://registry.npmjs.org/

echo "传入的源参数为：%REGISTRY_TYPE%"

if "%REGISTRY_TYPE%" == "private" set REGISTRY_RUL=http://192.168.11.130:4873/

cd entrance
call pnpm build

call npm publish --registry=%REGISTRY_RUL% --access=public

endlocal