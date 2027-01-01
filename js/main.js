document.addEventListener("DOMContentLoaded", () => {
  const screen = document.getElementById("game-screen");
  const assetSlots = window.ColorBattleAssets?.slots ?? {};

  document.querySelectorAll("[data-asset-key]").forEach((slot) => {
    const assetPath = assetSlots[slot.dataset.assetKey];

    if (slot instanceof HTMLImageElement && assetPath) {
      slot.src = assetPath;
    }
  });

  const resizeGameScreen = () => {
    if (!screen) return;

    const scale = Math.min(
      window.innerWidth / 1920,
      window.innerHeight / 1080
    );

    screen.style.transform = `scale(${scale})`;
  };

  resizeGameScreen();
  window.addEventListener("resize", resizeGameScreen);

  console.info("ColorBattle initialized");
});
