document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const text = button.getAttribute('data-copy') || '';
    const copied = button.getAttribute('data-copied') || 'Copied';
    const failed = button.getAttribute('data-copy-failed') || 'Copy failed';
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = copied;
    } catch {
      button.textContent = failed;
    }
  });
});
