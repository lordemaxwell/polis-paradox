@echo off
chcp 65001 >nul
cd /d "%~dp0"
if exist "D:\NodeJS\node.exe" (
 "D:\NodeJS\node.exe" liberty-table\launch.cjs stop
) else (
 node liberty-table\launch.cjs stop
)
if errorlevel 1 pause
