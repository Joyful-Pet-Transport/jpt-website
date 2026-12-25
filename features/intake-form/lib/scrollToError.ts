// Scrolls to the first field that shows an error
export function scrollToFirstError() {
    // wait a moment so React has drawn the error messages first
    setTimeout(() => {
      const target = document.querySelector<HTMLElement>(
        '[data-error="true"], [aria-invalid="true"]',
      );
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  }