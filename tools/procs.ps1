Get-CimInstance Win32_Process -Filter "Name='node.exe'" | ForEach-Object {
  $c = $_.CommandLine
  if ($c -and $c.Length -gt 100) { $c = $c.Substring(0,100) }
  "{0}`t{1}`t{2}" -f $_.ProcessId, $_.CreationDate, $c
}