export type ToastType = 'success' | 'error' | 'info';

let container: HTMLElement | null = null;

function getContainer(): HTMLElement {
  if (!container) {
    container = document.getElementById('toast-container') as HTMLElement;
  }
  return container;
}

export function showToast(message: string, type: ToastType = 'info', durationMs = 4000): void {
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  getContainer().appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity .25s';
    setTimeout(() => toast.remove(), 250);
  }, durationMs);
}

export function showInlineError(containerId: string, message: string): void {
  clearInlineError(containerId);
  const parent = document.getElementById(containerId);
  if (!parent) return;
  const el = document.createElement('div');
  el.className = 'alert alert--error';
  el.id = `${containerId}-error`;
  el.textContent = message;
  parent.prepend(el);
}

export function clearInlineError(containerId: string): void {
  document.getElementById(`${containerId}-error`)?.remove();
}
