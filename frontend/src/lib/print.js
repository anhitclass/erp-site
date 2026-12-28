// Prints a single report. The report is copied into #print-root and print.css hides everything else,
// so the PDF contains only that report, with no blank pages.

export function printElement(element, documentTitle) {
  if (!element) return;

  let host = document.getElementById('print-root');
  if (!host) {
    host = document.createElement('div');
    host.id = 'print-root';
    host.setAttribute('aria-hidden', 'true');
    document.body.appendChild(host);
  }

  const copy = element.cloneNode(true);
  copy.querySelectorAll('[data-no-print]').forEach((node) => node.remove());
  host.replaceChildren(copy);

  const previousTitle = document.title;
  if (documentTitle) document.title = documentTitle; // Used as the default PDF file name.
  document.body.classList.add('is-printing');

  const cleanup = () => {
    document.body.classList.remove('is-printing');
    host.replaceChildren();
    document.title = previousTitle;
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
}
