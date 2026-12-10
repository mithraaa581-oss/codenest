# make-icons.ps1: draws the CodeNest app icons (the white </> on indigo) as PNG files.
#
# Phones and computers need PNG pictures of several sizes to show the installed app's icon.
# They are made from the same drawing as public/favicon.svg. You only need to run this again
# if the logo changes:
#
#   powershell -ExecutionPolicy Bypass -File scripts/make-icons.ps1
#
# It writes:
#   public/icons/icon-192.png, icon-512.png  - rounded square, for the app list and install dialog
#   public/icons/maskable-512.png            - full square: Android cuts it into a circle or squircle,
#                                              so the </> is drawn smaller to stay inside the safe zone
#   public/icons/apple-touch-icon.png        - 180x180 for iPhone home screens (iOS rounds the corners itself)
Add-Type -AssemblyName System.Drawing

$outDir = Join-Path $PSScriptRoot '..\public\icons'
New-Item -ItemType Directory -Force $outDir | Out-Null

$indigo = [System.Drawing.Color]::FromArgb(255, 0x4f, 0x46, 0xe5)

function New-Icon([int]$size, [string]$file, [bool]$fullBleed, [double]$artScale) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)
  $brush = New-Object System.Drawing.SolidBrush $indigo

  if ($fullBleed) {
    $g.FillRectangle($brush, 0, 0, $size, $size)
  } else {
    # Rounded square: radius 8 on the 32-unit grid of favicon.svg.
    $r = $size * 8 / 32
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc(0, 0, 2 * $r, 2 * $r, 180, 90)
    $path.AddArc($size - 2 * $r, 0, 2 * $r, 2 * $r, 270, 90)
    $path.AddArc($size - 2 * $r, $size - 2 * $r, 2 * $r, 2 * $r, 0, 90)
    $path.AddArc(0, $size - 2 * $r, 2 * $r, 2 * $r, 90, 90)
    $path.CloseFigure()
    $g.FillPath($brush, $path)
  }

  # The two chevrons, using the same points as favicon.svg (a 32 x 32 grid),
  # scaled by $artScale around the centre (16, 16).
  $unit = $size / 32
  $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::White), (2.5 * $unit * $artScale)
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  function P([double]$x, [double]$y) {
    New-Object System.Drawing.PointF ([float]((16 + ($x - 16) * $artScale) * $unit)), ([float]((16 + ($y - 16) * $artScale) * $unit))
  }
  $g.DrawLines($pen, [System.Drawing.PointF[]]@((P 12 10), (P 6 16), (P 12 22)))
  $g.DrawLines($pen, [System.Drawing.PointF[]]@((P 20 10), (P 26 16), (P 20 22)))

  $bmp.Save((Join-Path $outDir $file), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
  Write-Host "made icons/$file"
}

New-Icon 192 'icon-192.png' $false 1.0
New-Icon 512 'icon-512.png' $false 1.0
New-Icon 512 'maskable-512.png' $true 0.75
New-Icon 180 'apple-touch-icon.png' $true 0.85
