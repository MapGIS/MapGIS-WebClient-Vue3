@echo off
echo.
echo [信息] 部署
echo.

cd /d %~dp0

setlocal

set SERVER_IP=%1

if "%SERVER_IP%" == "" (
  echo "未传入参数！"
  exit /B 0 
) else ( 
  echo "传入的参数为：%SERVER_IP%"
)

set CURRENT_DIR=%cd%

set EXAMPLES_RELEASE_DIR=%CURRENT_DIR%/examples/dist
set DOCS_RELEASE_DIR=%CURRENT_DIR%/docs/.vitepress/dist
set STORYBOOK_RELEASE_DIR=%CURRENT_DIR%/storybook/storybook-static
set SERVER_DIR=\\%SERVER_IP%\MapGIS-Client-Vue3-Common

cd examples
call pnpm build

cd ../docs
call pnpm docs:build

cd ../storybook
call yarn storybook:build

xcopy /y /e "%EXAMPLES_RELEASE_DIR%\" "%SERVER_DIR%\examples\"

xcopy /y /e "%DOCS_RELEASE_DIR%\" "%SERVER_DIR%\mapgis-client-vue-common-docs\"

xcopy /y /e "%STORYBOOK_RELEASE_DIR%\" "%SERVER_DIR%\storybook\"

endlocal