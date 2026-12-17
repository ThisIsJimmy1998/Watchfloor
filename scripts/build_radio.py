"""Regenerate the optional voice bank. Game builds use the committed files.

Use Python with kokoro-onnx, lameenc, scipy, numpy and misaki[zh]==0.7.4. Give the directory
containing kokoro-v1.0.int8.onnx and voices-v1.0.bin from the kokoro-onnx
model-files-v1.0 release. No audio is sent to a service.
"""
from pathlib import Path
import json
import sys

import lameenc
import numpy as np
from kokoro_onnx import Kokoro
from scipy.signal import butter, resample_poly, sosfilt

ROOT = Path(__file__).resolve().parents[1] / 'frontend' / 'src'
# Radio identifiers are local to this fictional watch. Keep visitors in
# sync with the flying programme and collectors with the exercise roster.
CREWS = {
    'F35': ('Lightning 31', 'am_michael'), 'F16': ('Viper 21', 'am_eric'),
    'F22': ('Raptor 11', 'af_kore'), 'KC130': ('Raider 62', 'am_fenrir'),
    'E3': ('Magic 51', 'af_heart'), 'C17': ('Reach 41', 'am_onyx'),
    'MQ9-1': ('Reaper 01', 'am_echo'), 'MQ9-2': ('Reaper 02', 'af_nova'),
    'MQ9-3': ('Reaper 03', 'am_echo'), 'MQ4C-1': ('Triton 01', 'af_kore'),
    'RQ4-1': ('Hawk 01', 'am_michael'), 'RQ170-1': ('Sentinel 01', 'am_eric'),
    'RQ180-1': ('Ghost 01', 'am_fenrir'),
}
FIELDS = {'BASA': ('Basa', ('03', '21')), 'BAUTISTA': ('Bautista', ('09', '27')),
          'ANDERSEN': ('Andersen', ('06R', '24L'))}
TOWER = 'af_bella'
GROUND = 'am_liam'
DIGITS = dict(zip('0123456789LR', 'zero one two three four five six seven eight niner left right'.split()))


def lines():
    for key, (call, voice) in CREWS.items():
        # Record each flight number in the voice of the person speaking.
        # A visitor keeps the same call from approach through departure.
        collector = key.startswith(('MQ', 'RQ'))
        stem, number = call.split()
        for visit in range(1 if collector else 24):
            label = key if not visit else f'{key}.{visit}'
            address = f'{stem} {int(number) + visit:02},'
            yield label, TOWER, address
            yield label + '.ground', GROUND, address
            yield label + '.pilot', voice, address
        yield key + '.ready', voice, 'ready for departure.'
        yield key + '.inbound', voice, 'inbound, full stop.'
        yield key + '.air', voice, 'switching departure.'
        yield key + '.clear', voice, 'clear of the active, request taxi.'
        if collector:
            yield key + '.holding', voice, 'holding short.'
    for field, (name, runways) in FIELDS.items():
        yield field + '.check', GROUND, f'{name} ground, radio check.'
        yield field + '.tower', TOWER, f'{name} tower, loud and clear.'
        for rw in runways:
            yield rw + '.go', TOWER, f'{name} tower, runway {rw}, cleared for takeoff.'
            yield rw + '.land', TOWER, f'{name} tower, runway {rw}, cleared to land.'
            yield rw + '.depart', TOWER, f'Runway {rw}, cleared for takeoff.'
            yield rw + '.arrive', TOWER, f'Runway {rw}, cleared to land.'
            yield rw + '.wait', TOWER, f'Hold short of runway {rw}, traffic on the runway.'
            yield rw + '.line', TOWER, f'Runway {rw}, line up and wait.'
    yield 'hold', TOWER, 'Hold short, expect a short delay for traffic.'
    yield 'contact', TOWER, 'Contact departure, good day.'
    yield 'continue', TOWER, 'Continue approach, expect landing clearance on final.'
    yield 'vacate', TOWER, 'Turn off when able, contact ground off the runway.'
    yield 'departure', TOWER, 'Contact departure.'
    yield 'approach', TOWER, 'Continue approach.'
    yield 'exit', TOWER, 'Exit when able, then contact ground.'
    yield 'taxi', GROUND, 'Taxi to parking.'
    yield 'monitor', GROUND, 'Monitor tower at the hold line.'
    yield 'J20.warning', 'zm_yunjian', '前方无人机，你正在进入限制空域。立即转向，离开该空域！'


def render(model, voice, text):
    words = ' '.join(' '.join(DIGITS[c] for c in word.rstrip(',.')) + word[len(word.rstrip(',.')):]
                     if word[0].isdigit() else word for word in text.split())
    if voice.startswith('zm_'):
        from misaki.zh import ZHG2P
        phones = ZHG2P()(text.translate(str.maketrans('，。！', ',.!')))
        samples, hz = model.create(phones, voice=voice, speed=1.03, is_phonemes=True)
    else:
        samples, hz = model.create(words.replace('Basa', 'Bah sah'), voice=voice, speed=1.19)
    # Narrow the voice to a radio channel, trim silence and compress peaks
    # before encoding. Squelch and signal level are applied at playback.
    a = sosfilt(butter(4, [310, 3450], btype='bandpass', fs=hz, output='sos'), samples)
    a = resample_poly(a, 16000, hz)
    active = np.flatnonzero(np.abs(a) > .012 * np.max(np.abs(a)))
    a = a[max(0, active[0]-480):active[-1]+1000]
    a = np.tanh(.31 * a / max(1e-6, np.std(a)))
    encoder = lameenc.Encoder()
    encoder.set_in_sample_rate(16000)
    encoder.set_channels(1)
    encoder.set_bit_rate(32)
    encoder.set_quality(2)
    return encoder.encode(np.asarray(a * 27000, dtype='<i2').tobytes()) + encoder.flush()


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    model = Kokoro(str(folder/'kokoro-v1.0.int8.onnx'), str(folder/'voices-v1.0.bin'))
    bank, index = bytearray(), {}
    for key, voice, text in lines():
        clip = render(model, voice, text)
        print(key, len(clip), flush=True)
        index[key] = [len(bank), len(clip), text]
        bank.extend(clip)
    (ROOT/'radio-bank.mp3').write_bytes(bank)
    (ROOT/'radio-lines.js').write_text(
        '// Generated by scripts/build_radio.py. Byte offset, byte length and caption.\n'
        'export const lines = {\n' + ''.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},\n'
                                            for k, v in index.items()) + '};\n')
