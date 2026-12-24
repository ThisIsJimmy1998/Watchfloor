# Northern Guam elevation

The source for the Andersen area is the [2020 NOAA NGS Guam topobathymetric lidar DEM](https://www.fisheries.noaa.gov/inport/item/64812). NOAA's National Geodetic Survey, Remote Sensing Division, Coastal Mapping Program produced the 1 m bare-earth and submerged-terrain grid. Eleven tiles from the [NOAA Digital Coast archive](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/dem/NGS_Guam_topobathy_DEM_2020_9323/index.html) cover the departure area.

NOAA Coastal Lidar Data accessed December 24, 2026. The [NOAA Open Data Dissemination terms](https://registry.opendata.aws/noaa-coastal-lidar/) permit reuse. This mosaic and the game scenery are derivatives. NOAA has no affiliation with the game and does not endorse it. This survey reflects conditions at acquisition. The scenery is unsuitable for navigation or safety decisions.

## Rebuild the optional source mosaic

From the project root, choose a scratch directory outside the repository. The first run needs HTTPS access to the public NOAA archive, curl and roughly 1.2 GB of available storage. An offline rebuild can reuse the eleven cached TIFFs. All the commands below run during content preparation only.

```sh
work="$(mktemp -d)"
python3.13 -m venv "$work/venv"
"$work/venv/bin/python" -m pip install rasterio==1.5.2
tool=Tools/Geography/GuamElevation/acquire.py
"$work/venv/bin/python" "$tool" "$work"
"$work/venv/bin/python" "$tool" --check "$work"
```

Use `--offline` on the build command to prohibit downloads. The script verifies the input files against [the pinned checksums](tiles.sha256), joins them on their native grid and verifies the SHA-256 of the decoded samples before replacing `$work/andersen.tif`. The `--check` command verifies the grid and decoded samples without rebuilding.

## Interpreting the raster

The north-up mosaic is 14,712 by 16,469 float32 samples. Its coordinate system is NAD83(MA11) / UTM zone 55N (EPSG 8693). Pixel centres start at 265000.5 m east and 1511468.5 m north. Each pixel moves one metre east or one metre south. Heights are orthometric metres relative to GUVD04 using GEOID12B. Negative values include surveyed seabed. Exclude the missing-value sentinel `-999999` before interpolating or averaging. There are 166,105,038 valid samples, each preserved exactly from its source tile. The game can sample this raster more coarsely for its terrain mesh and grade the pavement separately.
