param(
    [Parameter(Mandatory=$true)][string]$Kubeconfig,
    [string]$Namespace = 'qatu',
    [string]$OutputDirectory = 'evidence',
    [string]$Phase = 'baseline'
)
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$captureFile = Join-Path $OutputDirectory ($Phase + '.txt')
('Recorded at ' + (Get-Date).ToUniversalTime().ToString('o')) | Set-Content -Encoding UTF8 $captureFile
foreach ($arguments in @(
    @('get','nodes','-o','wide'),
    @('get','deployments,pods,services,pvc,hpa','-n',$Namespace),
    @('top','pods','-n',$Namespace),
    @('describe','hpa','api','frontend','-n',$Namespace)
)) {
    ('> kubectl ' + ($arguments -join ' ')) | Add-Content -Encoding UTF8 $captureFile
    & kubectl --kubeconfig $Kubeconfig @arguments 2>&1 | Tee-Object -Variable commandOutput
    $commandOutput | Out-File -Append -Encoding UTF8 $captureFile
    if ($LASTEXITCODE -ne 0) { throw "kubectl failed: $($arguments -join ' ')" }
}
Write-Output "Evidence saved: $captureFile"
