/**
 * Reusable printing utility that bypasses sandbox constraints/iframe blocks
 * by opening a clean, top-level window, cloning stylesheets/styles, injecting a
 * <base> tag for relative paths, and triggering the print dialog directly on that clean root.
 */
export function printElement(element: HTMLElement | null, documentTitle: string = 'Documento') {
  if (!element) {
    console.error('Print utility: No element provided to print.');
    return false;
  }

  // Open a blank new top-level window
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    // If popups are blocked, return false so components can display fallback warnings
    return false;
  }

  // Get the HTML content of the target element
  const elementHtml = element.innerHTML;

  // Build the complete document HTML for the print window
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${documentTitle}</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <base href="${window.location.origin}/">
        <style>
          @media print {
            body {
              background-color: white !important;
              color: black !important;
              padding: 0 !important;
              margin: 0 !important;
            }
            .no-print {
              display: none !important;
            }
          }
          body {
            font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            margin: 0;
            padding: 24px;
            background-color: #f8fafc;
          }
        </style>
  `);

  // Clone all existing style and stylesheet link elements into our new document
  document.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
    printWindow.document.write(node.outerHTML);
  });

  printWindow.document.write(`
      </head>
      <body>
        <!-- Print Wrapper -->
        <div class="print-container w-full max-w-4xl mx-auto">
          ${elementHtml}
        </div>
        <script>
          // Trigger the printing process once all resources (stylesheets/images) are loaded
          window.addEventListener('load', () => {
            // Slight delay to ensure layout and fonts are warmed up
            setTimeout(() => {
              window.focus();
              window.print();
            }, 350);
          });
        </script>
      </body>
    </html>
  `);

  printWindow.document.close();
  return true;
}
