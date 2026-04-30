const observer = new MutationObserver(() => scanImages());

function scanImages() {
  document.querySelectorAll("img").forEach((img) => {
    const imageUrl = img.currentSrc || img.src;
    if (!imageUrl || img.dataset.filteringScanned === "1") {
      return;
    }

    img.dataset.filteringScanned = "1";
    chrome.runtime.sendMessage({ type: "ANALYZE_IMAGE", imageUrl }, (response) => {
      if (!response?.ok || !response.result?.shouldBlur) {
        return;
      }

      img.style.filter = "blur(28px)";
    });
  });
}

observer.observe(document.documentElement, { childList: true, subtree: true });
scanImages();
