import {captureCaption, photoName} from './photo-history.js';
import {clockText} from './timeline.js';

export function reviewTones(gain, contrast) {
  return Uint8ClampedArray.from({length:256}, (_, value) => {
    // CSS brightness() clips highlights before contrast() can soften them.
    const exposed = Math.min(255, value * gain);
    return (exposed - 127.5) * contrast + 127.5;
  });
}

// Apply the same brightness and contrast as review, including on browsers
// without canvas filters. Only the copy receives these adjustments.
function drawPhoto(ctx, frame, edge, gain, contrast) {
  ctx.drawImage(frame, edge, edge);
  if (gain === 1 && contrast === 1) return;
  const photo = ctx.getImageData(edge, edge, frame.width, frame.height);
  const tones = reviewTones(gain, contrast);
  const {data} = photo;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = tones[data[i]];
    data[i+1] = tones[data[i+1]];
    data[i+2] = tones[data[i+2]];
  }
  ctx.putImageData(photo, edge, edge);
}

export function photoPrint(frame, {alias, mode, t, quality, conditions, gain = 1, contrast = 1}) {
  const print = document.createElement('canvas');
  const caption = captureCaption({quality, conditions});
  const edge = Math.round(frame.width * .035);
  print.width = frame.width + 2 * edge;
  print.height = edge + frame.height + Math.round(frame.width * (caption ? .145 : .11));
  const ctx = print.getContext('2d', {alpha:false});
  ctx.fillStyle = '#f7f5ed';
  ctx.fillRect(0, 0, print.width, print.height);
  drawPhoto(ctx, frame, edge, gain, contrast);

  // Lay out the caption in a 1000-unit column aligned with the photograph.
  ctx.translate(edge, edge + frame.height);
  ctx.scale(frame.width / 1000, frame.width / 1000);
  ctx.fillStyle = '#286965';
  ctx.font = '600 13px "Helvetica Neue", Arial, sans-serif';
  ctx.letterSpacing = '3px';
  ctx.fillText('WATCHFLOOR', 0, 39);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = '#142e38';
  ctx.font = '34px Georgia, serif';
  ctx.fillText(alias, 0, 79, 680);
  ctx.textAlign = 'right';
  ctx.font = '19px ui-monospace, monospace';
  ctx.fillText(clockText(t) + ' UTC', 1000, 77);
  ctx.fillStyle = '#286965';
  ctx.font = '600 14px "Helvetica Neue", Arial, sans-serif';
  ctx.letterSpacing = '2px';
  ctx.fillText(mode + ' FILTER', 1000, 39, 280);
  if (caption) {
    ctx.textAlign = 'left';
    ctx.font = '16px ui-monospace, monospace';
    ctx.letterSpacing = '0px';
    ctx.fillText(caption, 0, 115, 1000);
  }
  return print;
}

export async function downloadPrint(frame, details) {
  const print = photoPrint(frame, details);
  const png = await new Promise(resolve => print.toBlob(resolve, 'image/png'));
  if (!png) throw new Error('Could not encode the print');
  const link = document.createElement('a');
  link.download = photoName(details) + '.png';
  link.href = URL.createObjectURL(png);
  try {
    link.click();
  } finally {
    // Give the browser time to open the URL before releasing the PNG.
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
}
