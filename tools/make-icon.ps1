# Renders the MobilePC-AR icon (same design as the Android launcher icon) as a multi-size .ico.
# Usage: pwsh tools/make-icon.ps1  ->  agent/PhoneBox.Agent/phonebox.ico
Add-Type -AssemblyName System.Drawing
$outDir = Join-Path $PSScriptRoot '..\agent\PhoneBox.Agent'
$out = Join-Path (Resolve-Path -LiteralPath $outDir).Path 'phonebox.ico'

function New-RoundRect([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
    $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $p.CloseFigure()
    return $p
}

function New-Brush([string]$hex) { New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml($hex)) }

function New-IconPng([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'
    $g.Clear([System.Drawing.Color]::Transparent)
    $s = $size / 256.0

    # background
    $g.FillPath((New-Brush '#0F1318'), (New-RoundRect 0 0 ($size - 1) ($size - 1) (57 * $s)))
    # phone on its side (same artwork as android/.../drawable/ic_launcher_fg.xml, 108 units -> 256)
    $u = $size / 108.0
    $phone = New-RoundRect (22 * $u) (32 * $u) (64 * $u) (44 * $u) (9 * $u)
    $g.FillPath((New-Brush '#1B2230'), $phone)
    $pen = New-Object System.Drawing.Pen ([System.Drawing.ColorTranslator]::FromHtml('#E8ECF1')), ([Math]::Max(1.2, 3.5 * $u))
    $g.DrawPath($pen, $phone)
    # tiles
    $g.FillPath((New-Brush '#2DD4BF'), (New-RoundRect (29.5 * $u) (39.5 * $u) (22 * $u) (29 * $u) (4 * $u)))
    $g.FillPath((New-Brush '#A78BFA'), (New-RoundRect (54.5 * $u) (39.5 * $u) (11 * $u) (13 * $u) (3 * $u)))
    $g.FillPath((New-Brush '#F59E0B'), (New-RoundRect (68 * $u) (39.5 * $u) (11 * $u) (13 * $u) (3 * $u)))
    $g.FillPath((New-Brush '#76B900'), (New-RoundRect (54.5 * $u) (55.5 * $u) (24.5 * $u) (13 * $u) (3 * $u)))
    # bars on the big tile
    $bar = New-Object System.Drawing.Pen ([System.Drawing.ColorTranslator]::FromHtml('#0F1318')), ([Math]::Max(1, 3 * $u))
    $bar.StartCap = 'Round'; $bar.EndCap = 'Round'
    foreach ($b in @(@(36.5, 55.5), @(40.5, 49.5), @(44.5, 53.5))) { $g.DrawLine($bar, $b[0] * $u, 61.5 * $u, $b[0] * $u, $b[1] * $u) }

    $g.Dispose()
    $ms = New-Object System.IO.MemoryStream
    $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    return , $ms.ToArray()
}

$sizes = 16, 24, 32, 48, 64, 128, 256
$images = foreach ($sz in $sizes) { , (New-IconPng $sz) }

$fs = [System.IO.File]::Create($out)
$bw = New-Object System.IO.BinaryWriter $fs
$bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $sz = $sizes[$i]; $len = $images[$i].Length
    $dim = if ($sz -ge 256) { 0 } else { $sz }
    $bw.Write([byte]$dim); $bw.Write([byte]$dim)
    $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([uint16]1); $bw.Write([uint16]32)
    $bw.Write([uint32]$len); $bw.Write([uint32]$offset)
    $offset += $len
}
foreach ($img in $images) { $bw.Write([byte[]]$img) }
$bw.Close()
"icon written: $out ($((Get-Item $out).Length) bytes)"
