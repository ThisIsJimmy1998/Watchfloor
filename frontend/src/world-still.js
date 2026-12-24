// Render the clean planet in an isolated Unreal view. The live map,
// including its 2D symbols and clickable labels, is never resized.
export async function saveWorldStill(renderer, scene, camera, filename, width, height, options) {
  if (!(width > 0 && height > 0)) throw Error('The map has no visible area.');
  const scale = Math.min(1920/Math.max(width,height),Math.sqrt(2100000/(width*height)));
  renderer.setSize(Math.max(16,Math.floor(width*scale)),Math.max(16,Math.floor(height*scale)),false);
  renderer.render(scene,camera.clone(),options);
  const still = await renderer.flush();
  await downloadPNG(still, filename);
  return {width:still.width, height:still.height};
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
