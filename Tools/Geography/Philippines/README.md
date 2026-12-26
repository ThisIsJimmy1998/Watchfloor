# Canopy estimates and Philippine imagery

The build uses open geospatial files independently of Google Earth and the local screenshot references. Downloads are optional during scenery preparation. No game session fetches these data.

## Canopy model

[Meta and World Resources Institute (WRI), Version 2 High Resolution Canopy Height Maps (CHMv2), 2026](https://registry.opendata.aws/dataforgood-fb-forestsv2/). Source imagery for CHM © 2016 Vantor. Accessed 24 December 2026. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The regional extracts crop and join the model’s public predictions in their original pixel grid. The source photographs are absent.

Each output is an EPSG:3857 GeoTIFF with one unsigned byte per pixel. Values estimate canopy height above ground in metres. Pixel pitch is 1.19433 projected metres, or roughly 1.1 to 1.2 metres on the ground here. The predictions describe vegetation, so keep the terrain model for ground elevation. Building edges and sea walls can produce false positives. Treat the sparse reef detections with particular caution.

Run from the project root with Python 3.13, NumPy 2.5.5 and rasterio 1.5.2. To limit the download, append space-separated site names such as `Basa Bautista`.

```sh
work="$(mktemp -d)"
python Tools/Geography/Philippines/canopy.py "$work"
(cd "$work" && shasum -a 256 -c -) < Tools/Geography/Philippines/CHM.sha256
```

The checksums identify the reference build. Different GDAL and compression library versions may change TIFF file bytes.

| Site | Source quadkeys | Pixels, width × height |
|---|---|---|
| Basa | 1323030310, 1323030312 | 11186 × 13508 |
| Bautista | 1323210201, 1323210210 | 14169 × 7093 |
| Andersen | 1332033100, 1332033102 | 14448 × 12467 |
| Batanes | 1323011210, 1323011211 | 15287 × 17107 |
| Yulin | 1322112133 | 11279 × 9322 |
| Yalong | 1322112133, 1322113022 | 6805 × 6674 |
| Fiery-Cross | 1323200201 | 5314 × 4538 |
| Subi | 1323200100 | 6712 × 8069 |

## Pampanga aerial reference

[Michael Andrew Manalili (UP TCAGP / DA-SRA), Sugarcane_LAREC_Mill_District](https://api.imagery.hotosm.org/stac/collections/openaerialmap/items/5b518afc4bda9e648eedbd9d), 30 March 2017, [contributors of Open Imagery Network via OpenAerialMap](https://registry.opendata.aws/openaerialmap/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This 5 cm RGB orthophoto covers farm plots east of Basa. Its footprint excludes the runway and the departure corridor. It can guide the appearance of nearby crops and soils. It has no direct survey value for the airfield.

```sh
curl --fail --location 'https://oin-hotosm-temp.s3.amazonaws.com/5b518a604bda9e1a1dedbd99/0/5b518a604bda9eba01edbd9a.tif' -o "$work/Sugarcane.tif"
echo "663f00180b7c57cb4e4ea54be70d883fd2a561ef097f43ba04f187e400435f4f  $work/Sugarcane.tif" | shasum -a 256 -c -
```

Neither Philippine airfield nor the Basco scenery area had direct drone coverage in the [OpenAerialMap catalogue](https://docs.imagery.hotosm.org/usage/using-imagery/) at the time of review. The [Philippine LiPAD portal](https://lipad.dream.upd.edu.ph/) requires manual registration and a request for data. These sources supply no new ground elevations here.


Run `python Tools/Geography/Philippines/measure_crop.py "$work/Sugarcane.tif"` to rebuild the [crop profile](../../Art/crop_profile.json). Twelve 51.2 m windows resolve crop rows with median spacing 1.378 m and median linear contrast 9.84%. [farmland.py](../../Art/farmland.py) uses the profile only for Basa cropland and filters the rows by their projected width. Satellite colour, mapped land cover and generated parcel boundaries determine the distribution. This is an estimate of crop texture at the departure site.
