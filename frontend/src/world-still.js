import { Vector2 } from 'three';

// Capture only the current scene. DOM labels stay out of the image, and the
// caller can omit decorative overlays without changing the player's view.
export async function saveWorldStill(renderer, scene, camera, filename, overlays = []) {
  const gl = renderer.getContext();
  const size = renderer.getSize(new Vector2());
  const ratio = renderer.getPixelRatio();
  if (gl.isContextLost() || size.x < 1 || size.y < 1) {
    throw new Error('The 3D view is unavailable.');
  }

  const edge = Math.min(2560, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  const viewport = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  const fit = (w, h) => {
    const scale = Math.min(w / size.x, h / size.y, Math.sqrt(4_000_000 / (size.x * size.y)));
    return [Math.max(1, Math.floor(size.x * scale)), Math.max(1, Math.floor(size.y * scale))];
  };
  let [width, height] = fit(Math.min(edge, viewport?.[0] ?? edge), Math.min(edge, viewport?.[1] ?? edge));
  const still = document.createElement('canvas');
  const ctx = still.getContext('2d', {alpha: false});
  if (!ctx) throw new Error('Could not create the image canvas.');

  const visible = overlays.filter(object => object?.visible);
  try {
    for (const object of visible) object.visible = false;
    renderer.setDrawingBufferSize(width, height, 1);
    // A browser can grant a smaller default framebuffer even within its
    // advertised limits. Refit both axes before drawing to avoid a crop.
    if (gl.isContextLost() || !gl.drawingBufferWidth || !gl.drawingBufferHeight) {
      throw new Error('The 3D view is unavailable.');
    }
    if (gl.drawingBufferWidth < width || gl.drawingBufferHeight < height) {
      [width, height] = fit(gl.drawingBufferWidth, gl.drawingBufferHeight);
      renderer.setDrawingBufferSize(width, height, 1);
    }
    renderer.render(scene, camera);
    if (gl.isContextLost() || gl.drawingBufferWidth !== width || gl.drawingBufferHeight !== height) {
      throw new Error('Could not render the full image.');
    }
    // WebGL may discard the frame once control returns to the browser.
    still.width = width;
    still.height = height;
    ctx.drawImage(renderer.domElement, 0, 0);
  } finally {
    for (const object of visible) object.visible = true;
    renderer.setDrawingBufferSize(size.x, size.y, ratio);
    if (!gl.isContextLost()) renderer.render(scene, camera);
  }

  await downloadPNG(still, filename);
  return {width, height};
}

export async function downloadPNG(still, filename) {
  const blob = await new Promise(resolve => still.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not encode the PNG.');
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  try {
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    // Allow the browser to start the download before releasing the PNG.
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

export function mountStillButton(tools, onClick) {
  const button = document.createElement('button');
  const label = 'Save view PNG';
  button.type = 'button';
  button.className = 'wf-tool wf-save-view';
  button.title = label;
  button.setAttribute('aria-label', label);
  button.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
  </svg>`;
  button.addEventListener('click', async () => {
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.title = 'Saving view…';
    try {
      await onClick();
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.title = label;
    }
  });
  tools.append(button);
  return button;
}
