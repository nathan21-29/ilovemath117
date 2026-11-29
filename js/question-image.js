// Question-only image export. Clipboard support is progressive enhancement;
// the same PNG can be downloaded if a browser denies image clipboard access.
export function setupQuestionImage({ material, answer, button, status }) {
  let downloadUrl = null;
  let revision = 0;

  function reset() {
    revision++;
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = null;
    status.replaceChildren();
    status.hidden = true;
    button.textContent = 'Copy question image';
  }

  async function capture() {
    const renderer = window.htmlToImage;
    if (!renderer) throw new Error('The image renderer did not load. Refresh the page and try again.');
    // Snapshot immediately: advancing a question during capture cannot change it.
    const width = Math.ceil(Math.max(material.getBoundingClientRect().width, ...[...material.querySelectorAll('.prompt, .katex-display')].map(element => element.scrollWidth))) + 48;
    const background = getComputedStyle(document.documentElement).getPropertyValue('--panel').trim();
    const stage = document.createElement('div');
    stage.className = 'question-material';
    stage.style.cssText = `position:fixed;left:-100000px;top:0;width:${width}px;padding:24px;box-sizing:border-box;pointer-events:none;background:${background};color:var(--ink);`;
    stage.style.setProperty('--cat', getComputedStyle(material).getPropertyValue('--cat'));
    stage.setAttribute('aria-hidden', 'true');
    stage.appendChild(material.cloneNode(true));
    // Choice text and interactive diagrams are part of the question. Numeric
    // answer boxes, selected/correct highlights, and worked solutions are omitted.
    const extra = answer.querySelector('.mc, .jxgbox');
    if (extra) {
      const clone = extra.cloneNode(true);
      clone.classList.remove('locked');
      clone.style.marginTop = '20px';
      clone.querySelectorAll('.opt').forEach(option => { option.classList.remove('sel', 'right'); option.setAttribute('aria-checked', 'false'); });
      stage.appendChild(clone);
    }
    for (const element of stage.querySelectorAll('[id]')) {
      if (!element.closest('.jxgbox')) element.removeAttribute('id');
    }
    stage.querySelectorAll('.prompt, .katex-display').forEach(element => { element.style.overflow = 'visible'; });
    document.body.appendChild(stage);
    try {
      await document.fonts.ready;
      const height = Math.ceil(stage.getBoundingClientRect().height);
      const blob = await renderer.toBlob(stage, {
        pixelRatio: 2, backgroundColor: background, width, height,
        style: { position: 'static', left: 'auto', top: 'auto', pointerEvents: 'auto', margin: '0', overflow: 'visible' },
      });
      if (!blob) throw new Error('The question image could not be rendered. Try again.');
      return blob;
    } finally { stage.remove(); }
  }

  button.addEventListener('click', async () => {
    if (button.disabled) return;
    reset();
    const current = revision;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Copying image…';
    status.hidden = false;
    status.textContent = 'Preparing question image…';
    const blobPromise = capture();
    // Handle generation failures even when clipboard support is absent.
    blobPromise.catch(() => {});
    try {
      if (!navigator.clipboard?.write || !window.ClipboardItem) throw new Error('Image clipboard unavailable');
      // Pass a promise immediately to preserve the original click's user gesture.
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
      if (current === revision) {
        button.textContent = 'Copied image';
        status.textContent = 'Question image copied. Paste it into your notes.';
      }
    } catch {
      try {
        const blob = await blobPromise;
        if (current !== revision) return;
        downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `question-${document.querySelector('#q-id').textContent.replace(/[^\w.-]+/g, '-')}.png`;
        link.textContent = 'Download the question image';
        status.replaceChildren(document.createTextNode('This browser could not copy the image. '), link, document.createTextNode(' instead.'));
        button.textContent = 'Copy question image';
      } catch (error) {
        if (current === revision) {
          status.textContent = error.message;
          button.textContent = 'Try copying image again';
        }
      }
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  });

  return { reset };
}
