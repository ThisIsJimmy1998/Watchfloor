# Watchfloor in play

These 1600 × 900 images come directly from the standalone Apple silicon build running the scripted watch. The scene, telemetry and controls are rendered in Unreal. The screenshots show the current level of detail, including the simplified vegetation, buildings and simulated sensor effects.

## One departure per airfield

![Basa on the initial climb, five seconds after liftoff](Basa.png)

The takeoff roll lasts 40 seconds. From wheels-up the display counts down 60 simulated seconds. The aircraft follows the same departure path even if its assignment changes. At 00:01:40Z on this flight the display changes to standby.

![Basa at 42 seconds airborne with 18 seconds left in the launch window](Climb.png)

![Bautista as seen looking back toward the tree line and the apron](Bautista.png)

![Andersen with its parallel runway and the plateau in the distance](Andersen.png)

## Collection

![Optical image of the Fiery Cross apron captured from a satellite pass](Apron.png)

The example pass opens at 00:02:00Z. The player takes an exposure at 00:03:00Z, assesses the count and sends the report. At 00:05:00Z it reaches the commander. The player can compare later exposures and revise the assessment.

![Yulin harbour, showing the ships and the piers](Harbour.png)

## Night operations

![Basa runway lighting during the night departure](Night.png)

## Repeat this watch

Run `./Tests/shipping.sh` after packaging. It prints the path to all 24 screenshots, the image file, the watch history and the debrief. The script uses seed 42 and a separate save directory. With NumPy and Pillow installed, use `python Tests/frames.py "$(cat Saved/QA/PackageTest.txt)/Player/Saved/QA/Run"` to check image dimensions, scene detail, day and night brightness, infrared response and the saved exposure.
