# Publishes the CRM factory pieces to the Observal registry (Flux).
# Run from this folder in PowerShell:  powershell -ExecutionPolicy Bypass -File .\publish-to-observal.ps1
$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot

if (-not (Get-Command observal -ErrorAction SilentlyContinue)) {
  Write-Host "Observal CLI not found. Install it with one of:" -ForegroundColor Yellow
  Write-Host "  uv tool install observal-cli"
  Write-Host "  pipx install observal-cli"
  Write-Host "  pip install --user observal-cli"
  exit 1
}

Write-Host "`n== 1. Sign in (complete it in the browser/terminal) ==" -ForegroundColor Cyan
observal auth login
Write-Host "`n== 2. Connect your coding agent and enable traces ==" -ForegroundColor Cyan
observal doctor --patch

Write-Host "`n== 3. Submit skills for review ==" -ForegroundColor Cyan
foreach ($s in "crm-spec","crm-ui-system","crm-build-workflow","crm-qa-gate") {
  Write-Host "Submitting $s"
  observal registry skill submit --from-file "skills\$s\SKILL.md"
}
Write-Host "Submitting build-crm prompt"
observal registry prompt submit --from-file "prompts\build-crm.md"

Write-Host "`n== Next ==" -ForegroundColor Green
Write-Host "a) Open https://flux.observal.io and approve the 5 submitted items."
Write-Host "b) Run:  observal agent create   (name: crm-factory, prompt: paste agent\AGENTS.md, attach the 4 skills + build-crm prompt)"
Write-Host "c) Then: cd ..\crm-run-observal ; observal agent pull crm-factory --ide claude-code --dir ."
Write-Host "d) Start your agent there (claude) and paste ONE-SHOT-PROMPT.txt from ..\crm-run"
Write-Host "If any command errors, run it with --help and follow the starter pack's syntax."
