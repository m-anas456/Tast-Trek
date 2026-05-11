$added = $false
$names = @('mongod.exe','mongosh.exe')
$searchPaths = @('C:\Program Files\MongoDB\Server','C:\Program Files (x86)\MongoDB\Server','C:\ProgramData\MongoDB')
foreach($base in $searchPaths){
  if(Test-Path $base){
    $versions = Get-ChildItem $base -Directory -ErrorAction SilentlyContinue
    foreach($v in $versions){
      $bin = Join-Path $v.FullName 'bin'
      foreach($name in $names){
        if(Test-Path (Join-Path $bin $name)){
          $current = [Environment]::GetEnvironmentVariable('Path','User')
          if(-not $current){ $current = '' }
          if($current -notlike "*$bin*"){
            [Environment]::SetEnvironmentVariable('Path', ($current + ';' + $bin).Trim(';'), 'User')
            Write-Output "Added: $bin"
            $added = $true
          } else {
            Write-Output "Already present: $bin"
            $added = $true
          }
          break
        }
      }
      if($added){ break }
    }
    if($added){ break }
  }
}
if(-not $added){ Write-Output 'No MongoDB bin found in common locations.' }
