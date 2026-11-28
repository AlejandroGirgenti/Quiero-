/* Atajos para trabajar con el DOM. */

export function $(id) {
  return document.getElementById(id);
}

export function qsa(selector, root) {
  return Array.prototype.slice.call((root || document).querySelectorAll(selector));
}

// Crea un elemento con clase y texto opcionales.
export function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}
