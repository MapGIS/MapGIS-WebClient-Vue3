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

set CURRENT_DIR=%cd%

set EXAMPLES_RELEASE_DIR=%CURRENT_DIR%/examples/dist
set DOCS_RELEASE_DIR=%CURRENT_DIR%/docs/.vitepress/dist
set STORYBOOK_RELEASE_DIR=%CURRENT_DIR%/storybook/storybook-static
set SERVER_DIR=\\%SERVER_IP%\MapGIS-WebClient-Vue3-MapboxGL

cd examples
call pnpm build

cd ../docs
call pnpm docs:build

cd ../storybook
call yarn storybook:build

robocopy "%EXAMPLES_RELEASE_DIR%" "%SERVER_DIR%\examples" /E /MIR /IT

robocopy "%DOCS_RELEASE_DIR%" "%SERVER_DIR%\mapgis-webclient-vue3-mapboxgl-docs" /E /MIR /IT

robocopy "%STORYBOOK_RELEASE_DIR%" "%SERVER_DIR%\storybook" /E /MIR /IT

endlocal