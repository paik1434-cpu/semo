# 웹(GitHub Pages)용 정적 복사본 만들기: .\build-web.ps1 [출력폴더]
# app\dist 를 빌드한 뒤 실행. 서버 없이 열리도록 절대경로(/data, /img)를 상대경로로 바꾼다.
param([string]$Out = "$env:TEMP\semo_web")
$ErrorActionPreference = 'Stop'
$src = Join-Path $PSScriptRoot 'app'; $utf8 = New-Object Text.UTF8Encoding $false
if (Test-Path $Out) { Remove-Item $Out -Recurse -Force }
Copy-Item "$src\dist" $Out -Recurse
New-Item "$Out\data" -ItemType Directory | Out-Null
foreach ($f in 'geo.js', 'lessons.js', 'basics.js') { Copy-Item "$src\$f" "$Out\data\$f" }
Copy-Item "$src\img" "$Out\img" -Recurse; Copy-Item "$src\scripts" "$Out\scripts" -Recurse
$h = [IO.File]::ReadAllText("$Out\index.html", [Text.Encoding]::UTF8).Replace('src="/data/', 'src="./data/')
[IO.File]::WriteAllText("$Out\index.html", $h, $utf8); Copy-Item "$Out\index.html" "$Out\404.html"
foreach ($f in Get-ChildItem "$Out\assets\*.js") { $c = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8); $n = $c.Replace('`/img/e', '`./img/e').Replace('"/img/e', '"./img/e'); if ($n -ne $c) { [IO.File]::WriteAllText($f.FullName, $n, $utf8) } }
Set-Content "$Out\.nojekyll" ""
"웹 복사본: $Out"
