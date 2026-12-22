"""Full-body model for the two dry docks in the benign Yulin scenario.

Use the same visible markings, deck and game silhouettes as boats.py.
The origin remains on the exercise waterline so the original keel
block placement also seats the Blender model.
"""

from math import cos, sin, sqrt, tau
from pathlib import Path
import sys

import bpy
from boats import (
    BOATS,
    COLORS,
    TONES,
    Boat,
    V,
    X,
    Y,
    Z,
    SIDES,
    patch,
    solid,
    tube,
    rng,
    yard,
    deck,
    sail,
    flush,
)

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import export as pipeline


class DockedBoat(Boat):
    @property
    def axis(self):
        return self.freeboard - self.beam / 2

    def surface(self, x, y=0):
        return self.axis + sqrt(max(0.0, self.radius(x) ** 2 - y * y))

    def on_skin(self, x, angle, lift=0):
        return V((x, 0, self.axis)) + (self.radius(x) + lift) * (Y * cos(angle) + Z * sin(angle))


def plate_hull(b):
    # Closed circular sections in the dock. Leave the slimmer surfaced
    # shape to the afloat model, which is clipped at sea level.
    l = b.length
    xs = [l * (-0.5 + 0.9 * i / 96) for i in range(96)] + [
        l * (0.5 - 0.1 * (1 - i / 24) ** 2) for i in range(25)
    ]
    sectors = 56
    angles = [tau * j / sectors for j in range(sectors + 1)]
    for i, (x, q) in enumerate(zip(xs, xs[1:])):
        panel = rng.uniform(0.91, 1.07)
        for a, c in zip(angles, angles[1:]):
            mid = (a + c) / 2
            up = Y * cos(mid) + Z * sin(mid)
            z = b.on_skin(x, mid).z
            weather = (0.86 if z < -4 else 1.0) * panel * rng.uniform(0.88, 1.12)
            paint = "tile" if rng.random() < 0.023 else "hull"
            if z < -0.9 and i % 11 == 6:
                weather *= 0.81
            patch(
                [b.on_skin(u, t) for u, t in ((x, a), (x, c), (q, c), (q, a))], paint, up, weather, True
            )
        # The tide line follows the curved plating. It stops as the stern narrows.
        if min(b.radius(x), b.radius(q)) > -b.axis + 0.32:
            for s in SIDES:

                def contour(u, h):
                    a = -b.axis + h
                    return V((u, s * (sqrt(b.radius(u) ** 2 - a * a) + 0.019), h))

                for low, high, paint in [(-0.23, -0.03, "line"), (-0.03, 0.036, "tile")]:
                    patch(
                        [contour(u, h) for u, h in ((x, low), (x, high), (q, high), (q, low))],
                        paint,
                        s * Y,
                        rng.uniform(0.74, 1.11),
                    )
    for x, s in [(xs[0], -1), (xs[-1], 1)]:
        patch([b.on_skin(x, a) for a in angles[:-1]], "hull", s * X)
    # Repainted tile rectangles and short pale draught marks from the game.
    for s in SIDES:
        for i in range(28):
            x = rng.uniform(-28, 48)
            a = rng.uniform(-0.62, 1.0)

            def tag(dx, t):
                return b.on_skin(x + dx, t if s > 0 else tau / 2 - t, 0.011)

            patch(
                [tag(0, a), tag(1.12, a), tag(1.12, a + 0.095), tag(0, a + 0.095)], "tile", s * Y, 0.69
            )
        for x in (-l * 0.253, l * 0.361):
            for j in range(7):
                a = 0.39 + j * 0.048
                end = 0.37 if j % 2 else 0.57
                patch(
                    [
                        b.on_skin(x + dx, t if s > 0 else tau / 2 - t, 0.025)
                        for dx, t in ((0, a), (end, a), (end, a + 0.012), (0, a + 0.012))
                    ],
                    "mark",
                    s * Y,
                )
    flush("01  •  Exposed keel, plating, tide line and draught marks")


def stern(b):
    x = -b.length * 0.455

    def profile(at, span, chord, width):
        return [
            V((at + chord * cos(tau * i / 24), width * sin(tau * i / 24), b.axis + span))
            for i in range(24)
        ]

    for s in SIDES:
        solid(profile(x, 0, 2.4, 0.35), profile(x - 0.4, s * b.beam * 0.46, 1.6, 0.22), "sail")

        def plane(offset, chord):
            return [
                V((x + chord * cos(tau * i / 24), s * offset, b.axis + 0.175 * sin(tau * i / 24)))
                for i in range(24)
            ]

        solid(plane(0.33, 2), plane(b.beam * 0.475, 1.87), "sail")
    hub = V((-b.length * 0.5, 0, b.axis))
    tube(hub + X * 0.3, hub - X * 1.2, 0.7, "bronze", 24, 0.2)
    for i in range(7):
        phase = tau * i / 7
        along = Y * cos(phase) + Z * sin(phase)
        across = Z * cos(phase) - Y * sin(phase)
        blade = [
            hub + X * (-0.4 + t * 0.13) + along * h + across * t
            for h, t in [
                (0.29, -0.17),
                (1.42, -0.47),
                (2.54, -0.32),
                (3.01, 0.15),
                (3.11, 0.72),
                (2.62, 1.01),
                (1.45, 0.63),
                (0.29, 0.17),
            ]
        ]
        solid(blade, [v - X * 0.081 for v in blade], "bronze", 0.89)
    flush("05  •  Stern planes and cast bronze screw")


def build():
    yard.PAINT.update(COLORS, bronze="7a6a3c")
    yard.start()
    b = DockedBoat(**vars(BOATS["ssbn"]))
    rng.seed(945)
    plate_hull(b)
    deck(b)
    sail(b, dry=True)
    stern(b)
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE / "Docked.blend"), compress=True)


def export():
    name = "ssbn_dock"
    pipeline.ASSETS[name] = (
        "Boats/Docked.blend",
        {**TONES, "bronze": (0.7, 0.4)},
        ((-68.7, -8.9, -6.25645), (67.5, 13.2, 6.26024)),
    )
    blob = pipeline.encode(name)
    pipeline.validate(name, blob)
    (pipeline.OUTPUT / (name + ".wfr")).write_bytes(blob)


if __name__ == "__main__":
    build()
    export()
