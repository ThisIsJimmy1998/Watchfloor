# Watchfloor on Apple silicon

These are unedited 1600 × 900 frames from the packaged Unreal game running on Metal. Each frame includes the camera and instrumentation visible to the player. The exercise is fictional. The imagery illustrates how the game currently looks, including areas where ground detail remains approximate.

## A departure from each airfield

The launch camera follows one runway alignment at each airfield. The countdown starts when the wheels lift off. At 60 simulated seconds the view switches to standby. Flight time continues to accrue.

![Basa five seconds after wheels-up](Basa.png)

![Basa looking across the fields at 42 seconds airborne](Climb.png)

![Basa at 54 seconds, looking across the fields and settlement](Farmland.png)

![Crop boundaries and a road at Basa, 46 seconds into the climb](Parcels.png)

![Basa shelters and aircraft at 16 seconds airborne](BasaRamp.png)

![Bautista looking back across the flight line](Bautista.png)

![Puerto Princesa passenger hall from the takeoff roll at Bautista](Terminal.png)

![Bautista runway seen from over the water at 37 seconds](Departure.png)

![Andersen runway and plateau](Andersen.png)

![Andersen hardstands and connecting taxiway](Apron.png)

![Southern service terrace at Andersen seen from the climb](Terrace.png)

![The Guam cliff edge and surf at 45 seconds](Shore.png)

![Looking back at Andersen from offshore at 58 seconds](Cliffs.png)

![White-hot navigation image during the night departure](Night.png)

## Sensor imagery

The same mission data drives the imagery, the worksheet and the assessment. Conditions depend on the watch, position, time and sensor. These images are rendered from game geometry.

![Daylight camera over the Bashi Channel](Channel.png)

![Fiery Cross under broken cloud](Reef.png)

![The Fiery Cross flight line during a Heavy watch](FlightLine.png)

![The lagoon works in a Heavy watch](Lagoon.png)

![Yulin harbour from a daytime satellite pass](Harbour.png)

![Radar view of the western basin](Radar.png)

## Planning and evidence

![Requirements on the watch desk](Requirements.png)

![Tasking an aircraft](Tasking.png)

![Chart in replay with optional layers](Chart.png)

![The receipt links to the saved frame](Capture.png)

![A captured exposure in the imagery library](Evidence.png)

![An original aircraft model in the Unreal hangar](Hangar.png)

## Scenery inspection

The north-up images of [Basa](Overviews/Basa.png), [Bautista](Overviews/Bautista.png) and [Andersen](Overviews/Andersen.png) use a separate clear-sky inspection camera. Open [the airfields](AirfieldViews.kml) or [the six coastal areas](CoastalViews.kml) in Google Earth Pro for a comparison. The bookmarks store camera positions only. Neither game footage nor Google Earth establishes the present state of a location.

### Comparing coastlines

Open **Airfield review** on the title screen and press **C**. The six views follow the order in [CoastalViews.kml](CoastalViews.kml). Press **Tab** to step through them, **R** to reset the view and **H** to clear the controls. [OffshoreViews.kml](OffshoreViews.kml) covers the open-water areas. The island backdrop used for the channel exercise is fictional.

## Reproducing the views

To reproduce the captures, run [the shipping test](../Tests/shipping.sh) from the project root after packaging. It extracts a separate copy of the player, uses an isolated save location and writes the path to `Saved/QA/PackageTest.txt`. The [pixel and replay checks](../Tests/frames.py) validate the frames and the saved imagery.

For a second pass at 3840 × 2160, use the same archived game and run the following from the project root. Both resolutions have separate saves and image folders. The review images above come from the 1600 × 900 run. Frame 47 disables the survey texture for comparison with frame 46 and is excluded from the gallery.

```sh
./Tests/shipping.sh --uhd --variants
python3 Tests/frames.py --uhd --variants "$(cat Saved/QA/PackageTest4K.txt)/Player/Saved/QA/Run"
```
