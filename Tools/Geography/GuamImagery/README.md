# Andersen terrain colour

The 12,000 × 9,200 RGB raster combines measured airborne laser intensity and surface height with existing Sentinel-2 colour. Its north-up 0.50 m pixels resolve features such as pavement joints, roof outlines, vegetation and some runway paint. Colour originates in 10 m multispectral imagery. The result is a derived terrain texture. It does not provide half-metre photographic colour or survey accuracy.

## Sources

- NOAA Coastal Lidar Data accessed 24 December 2026. [2020 NOAA NGS Topobathy Lidar, Guam](https://www.fisheries.noaa.gov/inport/item/64811) via the [NOAA Digital Coast COPC archive](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid12b/9322/index.html). The [open data terms](https://registry.opendata.aws/noaa-coastal-lidar/) permit reuse. The scene is a derivative with no NOAA affiliation or endorsement.
- [NOAA's companion bare-earth DEM](../GuamElevation/README.md), 1 m. Subtracting ground elevation from the upper returns helps distinguish crowns, roofs and pavement.
- Contains modified Copernicus Sentinel data 2023–2026. The [original Watchfloor geographic inputs](../README.md) supply four Level-2A colour tiles. The [project credits](../../../ATTRIBUTION.md) document the original processing and providers.

[USDA's Guam Vivid imagery](https://apps.geo.fpac.usda.gov/nrcs-imagery/rest/services/ortho_imagery/guam_vivid_2024_30cm/ImageServer) has a 0.30 m grid. Its service describes a Maxar licence acquired by USDA. We could not verify permission for game redistribution, so this build contains none of those pixels.

## Rebuild from the project root

Use Python 3.14 and the original Watchfloor geo folder. The [parent guide](../README.md) covers extracting that folder. Set `geo` and `dem` to the input locations. The RGB and elevation products use separate output directories. Allow several GB for transfer and working files during preparation. The game needs no network access.

```sh
work="$(mktemp -d)"
geo=Saved/GeoInputs/watchfloor/web/assets/geo
dem=/private/tmp/wf_dem_guam/andersen.tif
tools=Tools/Geography/GuamImagery
python3.14 -m venv "$work/venv"
py="$work/venv/bin/python"
"$py" -m pip install laspy==2.7.0 lazrs==0.8.2 requests==2.34.2 \
  rasterio==1.5.2 numpy==2.5.5 scipy==1.18.1 Pillow==13.0.0
"$py" "$tools/airborne.py" "$work/returns"
"$py" "$tools/airborne.py" --offline "$work/returns"
"$py" "$tools/blend.py" "$work" --geo "$geo" --dem "$dem"
"$py" "$tools/blend.py" "$work" --check
```

The result is `$work/andersen.tif`. The [airfield terrain tool](../guam.py) reprojects it using `--colour`. The optional `--offline` and `--check` steps verify cached inputs and decoded RGB samples respectively.

## Processing and limits

The [tile list](tiles.csv) fixes 109 source filenames, selected COPC tree depths and SHA-256 digests of the decoded grids. We use levels 0–3 near the runway and 0–2 around the outer area, retaining 287,841,631 first returns labelled ground or unclassified. Each tile stores mean intensity in scanner channels 0 and 3 and maximum surface height in centimetres. Colours use a local contrast adjustment with overlap at tile borders and gain correction across an unusually bright flight strip. In open water and data gaps, the texture preserves Sentinel colour. One additional southern tile covers the southwest corner of the rotated Unreal image. The rest of that 100 m padding strip falls outside the game frame.

The projection is NAD83(MA11) / UTM zone 55N, EPSG 8693. The top-left pixel centre is 273000.75 m east and 1505000.25 m north. The scale describes raster spacing. Noise, acquisition seams, soft boundaries, historical parked aircraft and changes between survey dates can remain visible. The scene cannot establish present-day conditions or serve as navigation data.
