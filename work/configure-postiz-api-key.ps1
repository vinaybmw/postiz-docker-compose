$ErrorActionPreference = 'Stop'

$secureKey = Read-Host 'Paste the existing Postiz API key (input hidden)' -AsSecureString
if ($secureKey.Length -eq 0) {
  throw 'No API key entered.'
}

$keyBuffer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
$apiKey = $null
try {
  $apiKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($keyBuffer)
  [Environment]::SetEnvironmentVariable('POSTIZ_API_KEY', $apiKey, 'User')
  $env:POSTIZ_API_KEY = $apiKey
  [Environment]::SetEnvironmentVariable('POSTIZ_API_URL', 'https://postiz.bodiqo.com/api', 'User')
  $env:POSTIZ_API_URL = 'https://postiz.bodiqo.com/api'
} finally {
  if ($keyBuffer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($keyBuffer)
  }
  $apiKey = $null
  $secureKey.Dispose()
}

Write-Output 'Postiz API key stored in the current user environment; value was not displayed.'
