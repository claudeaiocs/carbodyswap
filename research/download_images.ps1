# Download side-profile car images from Wikimedia Commons
# All images are Creative Commons licensed

$outDir = "C:\source\carbodyswap\public\images\cars"

$images = @{
    # Existing database cars
    "porsche-924"    = "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/1981_Porsche_924_2.0_Side.jpg/1280px-1981_Porsche_924_2.0_Side.jpg"
    "porsche-944"    = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/1983_Porsche_944_2.5.jpg/1280px-1983_Porsche_944_2.5.jpg"
    "mr2-sw20"       = "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/2000_Toyota_MR2_SW20_EU_Rev5_orange_mica_top_side_view.jpg/1280px-2000_Toyota_MR2_SW20_EU_Rev5_orange_mica_top_side_view.jpg"
    "vw-beetle"      = "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/VW_K%C3%A4fer_Baujahr_1966.jpg/1280px-VW_K%C3%A4fer_Baujahr_1966.jpg"
    "mx5-na"         = "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Eunos.jpg/1280px-Eunos.jpg"
}

foreach ($car in $images.Keys) {
    $outPath = "$outDir\$car.jpg"
    if (Test-Path $outPath) {
        Write-Output "SKIP: $car (already exists)"
        continue
    }
    try {
        Invoke-WebRequest -Uri $images[$car] -OutFile $outPath -UseBasicParsing
        Write-Output "OK: $car"
    } catch {
        Write-Output "FAIL: $car - $_"
    }
}
Write-Output "Done. Files:"
Get-ChildItem $outDir -Name
