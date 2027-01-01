document.addEventListener("DOMContentLoaded", () => {
  const homeScreen = document.getElementById("home-screen");
  const modeSelectScreen = document.getElementById("mode-select-screen");
  const artStyleScreen = document.getElementById("art-style-select-screen");
  const gameScreen = document.getElementById("game-screen");

  if (
    !(homeScreen instanceof HTMLElement) ||
    !(modeSelectScreen instanceof HTMLElement) ||
    !(artStyleScreen instanceof HTMLElement) ||
    !(gameScreen instanceof HTMLElement)
  ) {
    throw new Error("All ColorBattle screens must be present");
  }

  const showModeSelect = () => {
    if (homeScreen.hidden) return;

    homeScreen.hidden = true;
    modeSelectScreen.hidden = false;
  };

  const showArtStyleSelect = () => {
    if (modeSelectScreen.hidden || !artStyleScreen.hidden) return;

    modeSelectScreen.hidden = true;
    artStyleScreen.hidden = false;
  };

  homeScreen.addEventListener("click", showModeSelect);
  window.addEventListener("keydown", (event) => {
    if (!event.repeat) showModeSelect();
  });

  for (const option of modeSelectScreen.querySelectorAll(".mode-option")) {
    const button = option.querySelector(".mode-option-hit-area");
    const image = option.querySelector(".mode-option-illustration");

    if (
      !(button instanceof HTMLButtonElement) ||
      !(image instanceof HTMLImageElement)
    ) {
      throw new Error(
        "Each mode option must have a button and an illustration",
      );
    }

    let pressAnimation;
    button.addEventListener("click", () => {
      if (modeSelectScreen.hidden) return;

      pressAnimation?.cancel();
      const hoverScale = button.matches(":hover") ? 1.035 : 1;
      const pressedScale = 0.95 / hoverScale;

      pressAnimation = image.animate(
        [
          { transform: "scale(1)" },
          { transform: `scale(${pressedScale})` },
          { transform: "scale(1)" },
        ],
        { duration: 180, easing: "ease-in-out" },
      );

      if (option.classList.contains("mode-option--solo")) {
        pressAnimation.addEventListener("finish", showArtStyleSelect, {
          once: true,
        });
      }
    });
  }

  const artStyleOptions = artStyleScreen.querySelectorAll(".art-style-option");
  const artStyleStartButton = artStyleScreen.querySelector(
    ".art-style-start-hit-area",
  );
  const artStyleStartImage = artStyleScreen.querySelector(
    ".art-style-start-illustration",
  );

  if (
    artStyleOptions.length !== 2 ||
    !(artStyleStartButton instanceof HTMLButtonElement) ||
    !(artStyleStartImage instanceof HTMLImageElement)
  ) {
    throw new Error("The art style selection controls must be present");
  }

  let selectedStyle = null;

  const updateArtStyleSelection = () => {
    artStyleScreen.dataset.selectedStyle = selectedStyle ?? "";
    artStyleStartButton.disabled = selectedStyle !== "japanese";

    for (const option of artStyleOptions) {
      const button = option.querySelector(".art-style-hit-area");

      if (!(button instanceof HTMLButtonElement)) {
        throw new Error("Each art style option must have a button");
      }

      const isSelected = button.dataset.artStyle === selectedStyle;
      option.dataset.selected = String(isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    }
  };

  for (const option of artStyleOptions) {
    const button = option.querySelector(".art-style-hit-area");
    const image = option.querySelector(".art-style-option-illustration");

    if (
      !(button instanceof HTMLButtonElement) ||
      !(image instanceof HTMLImageElement)
    ) {
      throw new Error(
        "Each art style option must have a button and an illustration",
      );
    }

    let pressAnimation;

    button.addEventListener("click", () => {
      if (artStyleScreen.hidden) return;

      selectedStyle = button.dataset.artStyle ?? null;
      updateArtStyleSelection();

      pressAnimation?.cancel();
      pressAnimation = image.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(0.95)" },
          { transform: "scale(1)" },
        ],
        { duration: 180, easing: "ease-in-out" },
      );
    });
  }

  // 色の選択機能
  const gameColorButtons = gameScreen.querySelectorAll(".game-color-hit-area");

  if (gameColorButtons.length !== 4) {
    throw new Error("The game screen must have four color buttons");
  }

  const drawingColors = {
    1: "#FFFFFF",
    2: "#E4CAA5",
    3: "#DACA75",
    4: "#1D227E",
  };

  let selectedColor = null;

  const updateSelectedColor = () => {
    gameScreen.dataset.selectedColor =
      selectedColor === null ? "" : String(selectedColor);

    for (const button of gameColorButtons) {
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.color) === selectedColor),
      );
    }
  };

  const resetSelectedColor = () => {
    selectedColor = null;
    updateSelectedColor();
  };

  for (const button of gameColorButtons) {
    const color = Number(button.dataset.color);

    if (
      !(button instanceof HTMLButtonElement) ||
      !Number.isInteger(color) ||
      color < 1 ||
      color > 4
    ) {
      throw new Error(
        "Each game color button must have a color number from 1 to 4",
      );
    }

    button.addEventListener("click", () => {
      if (gameScreen.hidden) return;

      selectedColor = color;
      updateSelectedColor();
    });
  }

  // 筆の選択機能
  const brushImages = [...gameScreen.querySelectorAll("[data-brush-image]")];

  const brushButtons = [...gameScreen.querySelectorAll(".game-brush-hit-area")];

  if (brushImages.length !== 3 || brushButtons.length !== 3) {
    throw new Error("The game screen must have three brush images and buttons");
  }

  let selectedBrush = null;

  const updateSelectedBrush = () => {
    gameScreen.dataset.selectedBrush = selectedBrush ?? "";

    for (const image of brushImages) {
      image.dataset.selected = String(
        image.dataset.brushImage === selectedBrush,
      );
    }

    for (const button of brushButtons) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.brush === selectedBrush),
      );
    }
  };

  const resetSelectedBrush = () => {
    selectedBrush = null;
    updateSelectedBrush();
  };

  for (const button of brushButtons) {
    const brush = button.dataset.brush;

    if (!["thick", "medium", "thin"].includes(brush)) {
      throw new Error("Invalid brush type");
    }

    button.addEventListener("click", () => {
      if (gameScreen.hidden) return;

      selectedBrush = brush;
      updateSelectedBrush();
    });
  }

  updateSelectedBrush();

  // 描画機能
  const drawingCanvas = gameScreen.querySelector("#drawing-canvas");

  if (!(drawingCanvas instanceof HTMLCanvasElement)) {
    throw new Error("The drawing canvas must be present");
  }

  const drawingContext = drawingCanvas.getContext("2d");

  if (!drawingContext) {
    throw new Error("Could not create the drawing canvas context");
  }

  // 筆の太さ（Canvas内部の7800px幅を基準に設定）
  const brushWidths = {
    thick: 180,
    medium: 90,
    thin: 35,
  };

  drawingContext.lineCap = "round";
  drawingContext.lineJoin = "round";

  let isDrawing = false;
  let activePointerId = null;

  // 画面上の座標をCanvas内部の座標に変換
  const getCanvasPosition = (event) => {
    const rect = drawingCanvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (drawingCanvas.width / rect.width),
      y: (event.clientY - rect.top) * (drawingCanvas.height / rect.height),
    };
  };

  // 描画を開始
  drawingCanvas.addEventListener("pointerdown", (event) => {
    if (gameScreen.hidden) return;
    if (selectedColor === null || selectedBrush === null) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;

    event.preventDefault();

    const position = getCanvasPosition(event);

    drawingContext.strokeStyle = drawingColors[selectedColor];
    drawingContext.fillStyle = drawingColors[selectedColor];
    drawingContext.lineWidth = brushWidths[selectedBrush];

    drawingContext.beginPath();
    drawingContext.arc(
      position.x,
      position.y,
      drawingContext.lineWidth / 2,
      0,
      Math.PI * 2,
    );
    drawingContext.fill();

    drawingContext.beginPath();
    drawingContext.moveTo(position.x, position.y);

    isDrawing = true;
    activePointerId = event.pointerId;

    drawingCanvas.setPointerCapture(event.pointerId);
  });

  // 描画中の移動
  drawingCanvas.addEventListener("pointermove", (event) => {
    if (!isDrawing || event.pointerId !== activePointerId) return;

    event.preventDefault();

    const position = getCanvasPosition(event);

    drawingContext.lineTo(position.x, position.y);
    drawingContext.stroke();

    drawingContext.beginPath();
    drawingContext.moveTo(position.x, position.y);
  });

  // 描画終了
  const stopDrawing = (event) => {
    if (!isDrawing || event.pointerId !== activePointerId) return;

    isDrawing = false;
    activePointerId = null;
    drawingContext.beginPath();
  };

  drawingCanvas.addEventListener("pointerup", stopDrawing);
  drawingCanvas.addEventListener("pointercancel", stopDrawing);
  drawingCanvas.addEventListener("lostpointercapture", stopDrawing);

  // ゲーム画面から離れるときに描画状態を解除
  const resetDrawingState = () => {
    isDrawing = false;
    activePointerId = null;
    drawingContext.beginPath();
  };

  window.ColorBattleGame = Object.freeze({
    get selectedColor() {
      return selectedColor;
    },
    get selectedBrush() {
      return selectedBrush;
    },
    get selectedStyle() {
      return selectedStyle;
    },
  });

  // ゲーム開始
  let startAnimation;

  artStyleStartButton.addEventListener("click", () => {
    if (
      artStyleScreen.hidden ||
      selectedStyle !== "japanese" ||
      artStyleStartButton.disabled
    ) {
      return;
    }

    startAnimation?.cancel();

    startAnimation = artStyleStartImage.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(0.95)" },
        { transform: "scale(1)" },
      ],
      { duration: 180, easing: "ease-in-out" },
    );

    startAnimation.addEventListener(
      "finish",
      () => {
        if (artStyleScreen.hidden || selectedStyle !== "japanese") return;

        resetSelectedColor();
        resetSelectedBrush();
        resetDrawingState();

        artStyleScreen.hidden = true;
        gameScreen.hidden = false;
      },
      { once: true },
    );
  });
});
