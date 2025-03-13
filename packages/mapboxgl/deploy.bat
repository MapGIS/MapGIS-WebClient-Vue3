@echo off
echo.
echo [��Ϣ] ����
echo.

cd /d %~dp0

setlocal

set SERVER_IP=%1

if "%SERVER_IP%" == "" (
  echo "δ���������"
  exit /B 0 
) else ( 
  echo "����Ĳ���Ϊ��%SERVER_IP%"
)

set CURRENT_DIR=%cd%

set EXAMPLES_RELEASE_DIR=%CURRENT_DIR%/examples/dist
set DOCS_RELEASE_DIR=%CURRENT_DIR%/docs/.vitepress/dist
set STORYBOOK_RELEASE_DIR=%CURRENT_DIR%/storybook/storybook-static
set SERVER_DIR=\\%SERVER_IP%\MapGIS-Client-Vue3-MapboxGL

cd examples
call pnpm build

cd ../docs
call pnpm docs:build

cd ../storybook
call yarn storybook:build

xcopy /y /e "%EXAMPLES_RELEASE_DIR%\" "%SERVER_DIR%\examples\"

xcopy /y /e "%DOCS_RELEASE_DIR%\" "%SERVER_DIR%\mapgis-client-vue-mapboxgl-docs\"

xcopy /y /e "%STORYBOOK_RELEASE_DIR%\" "%SERVER_DIR%\storybook\"

endlocal