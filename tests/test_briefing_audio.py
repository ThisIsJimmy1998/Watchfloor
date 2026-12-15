"""Check the shipped briefing recordings without a decoder or playback device."""
import math
from pathlib import Path
import struct
import unittest
import wave


ASSETS = Path(__file__).resolve().parents[1] / "watchfloor" / "web" / "assets"
TRACKS = ("watch-director.wav", "flight-lead.wav", "meteorologist.wav")


class BriefingAudioTest(unittest.TestCase):
    def test_recordings_have_clean_sustained_audio(self):
        for name in TRACKS:
            with self.subTest(track=name), wave.open(str(ASSETS / name), "rb") as clip:
                self.assertEqual(clip.getcomptype(), "NONE")
                self.assertEqual((clip.getnchannels(), clip.getsampwidth()), (1, 2))
                rate, frames = clip.getframerate(), clip.getnframes()
                self.assertIn(rate, (16000, 22050, 24000, 32000, 44100, 48000))
                self.assertGreaterEqual(frames / rate, 8, "Briefing line is too short")
                raw = clip.readframes(frames)
                self.assertEqual(len(raw), frames * 2, "Truncated PCM payload")
                samples = struct.unpack(f"<{frames}h", raw)
                self.assertLess(max(map(abs, samples)), 32767, "Peak reaches full scale")

                # Count 100 ms windows after removing DC. A click or a constant
                # offset in an otherwise silent file must not pass as speech.
                width = rate // 10
                levels = []
                for start in range(0, frames - width + 1, width):
                    block = samples[start:start + width]
                    offset = sum(block) / width
                    rms = math.sqrt(sum((v - offset) ** 2 for v in block) / width)
                    levels.append(rms / 32768)
                self.assertGreater(sum(v > .015 for v in levels), len(levels) / 2,
                                   "Too little audible material")
                self.assertGreater(sum(v < .01 for v in levels), len(levels) * .05,
                                   "Expected pauses between spoken phrases")
