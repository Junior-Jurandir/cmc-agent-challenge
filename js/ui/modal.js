// Janela única com foco preso, Esc e retorno de foco.
import { $, $$, icon } from '../core/util.js';
let last, onClose, onChange = () => { };
const root = $('#modal');
export const modalOpen = () => !root.hidden;
export function hookModal(f) { onChange = f; }
export function openModal({ title, sub = '', body, foot = '', size = '', close, locked, dept }) {
  if (root.hidden) last = document.activeElement; $('#toasts').innerHTML = ''; onClose = close; root.dataset.locked = locked ? 1 : '';
  root.style.cssText = dept ? `--dept:${dept.color};--deptd:${dept.dark};--depts:${dept.soft}` : '';
  root.innerHTML = `<div class="win ${size}" role="dialog" aria-modal="true" aria-labelledby="mt"><header><h2 id="mt" tabindex="-1">${title}</h2>${sub ? `<p>${sub}</p>` : ''}${locked ? '' : `<button class="x" data-x aria-label="Fechar">${icon('close', 24)}</button>`}</header><div class="body">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`;
  root.hidden = false; $('#mt').focus({ preventScroll: true }); onChange(true); return root.firstElementChild;
}
export function closeModal(silent) { if (root.hidden) return; root.hidden = true; root.innerHTML = ''; onChange(false); const f = onClose; onClose = null; if (last?.isConnected) last.focus?.({ preventScroll: true }); if (!silent) f?.(); }
root.addEventListener('click', e => { if ((e.target === root && !root.dataset.locked) || e.target.closest('[data-x]')) closeModal(); });
addEventListener('keydown', e => {
  if (root.hidden) return; if (e.key === 'Escape' && !root.dataset.locked) { e.stopImmediatePropagation(); closeModal(); }
  if (e.key === 'Tab') { const F = $$('button:not(:disabled),a[href],input,select,summary', root).filter(x => x.offsetParent); if (!F.length) return; const a = F[0], z = F[F.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement.id === 'mt')) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
}, true);
