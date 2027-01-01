document.addEventListener("DOMContentLoaded", () => {
  const homeScreen = document.getElementById("home-screen");
  const modeSelectScreen = document.getElementById("mode-select-screen");
  const artStyleScreen = document.getElementById("art-style-select-screen");
  const gameScreen = document.getElementById("game-screen");
  const resultScreen = document.getElementById("result-screen");
  const resultOverlay = resultScreen?.querySelector(".result-overlay");

  if (
    !(homeScreen instanceof HTMLElement) ||
    !(modeSelectScreen instanceof HTMLElement) ||
    !(artStyleScreen instanceof HTMLElement) ||
    !(gameScreen instanceof HTMLElement) ||
    !(resultScreen instanceof HTMLElement) ||
    !(resultOverlay instanceof HTMLElement)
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
  const answerMaskPaths = [
    "./assets/game/正解_色1.png",
    "./assets/game/正解_色2.png",
    "./assets/game/正解_色3.png",
    "./assets/game/正解_色4.png",
  ];
  const classificationCodes = Object.freeze({
    ignored: 0,
    correct: 1,
    incorrect: 2,
    unpainted: 3,
  });
  const classificationNames = Object.freeze([
    null,
    "correct",
    "incorrect",
    "unpainted",
  ]);
  const colorByRgb = new Map(
    Object.entries(drawingColors).map(([color, hex]) => [
      Number.parseInt(hex.slice(1), 16),
      Number(color),
    ]),
  );
  const palette = Object.entries(drawingColors).map(([color, hex]) => ({
    color: Number(color),
    red: Number.parseInt(hex.slice(1, 3), 16),
    green: Number.parseInt(hex.slice(3, 5), 16),
    blue: Number.parseInt(hex.slice(5, 7), 16),
  }));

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

  const resultArtworkCanvas = resultOverlay.querySelector(
    ".result-artwork-canvas",
  );

  if (!(resultArtworkCanvas instanceof HTMLCanvasElement)) {
    throw new Error("The result artwork canvas must be present");
  }

  const resultArtworkContext = resultArtworkCanvas.getContext("2d");

  if (!resultArtworkContext) {
    throw new Error("Could not create the result artwork canvas context");
  }

  const renderResultArtwork = () => {
    const sourceBounds = {
      x: 1952,
      y: 1169,
      width: 3712,
      height: 2787,
    };
    const targetBounds = {
      x: 347,
      y: 1381,
      width: 2535,
      height: 1903,
    };
    const scale = Math.min(
      targetBounds.width / sourceBounds.width,
      targetBounds.height / sourceBounds.height,
    );
    const width = sourceBounds.width * scale;
    const height = sourceBounds.height * scale;
    const x = targetBounds.x + (targetBounds.width - width) / 2;
    const y = targetBounds.y + (targetBounds.height - height) / 2;

    resultArtworkContext.clearRect(
      0,
      0,
      resultArtworkCanvas.width,
      resultArtworkCanvas.height,
    );
    resultArtworkContext.drawImage(
      drawingCanvas,
      sourceBounds.x,
      sourceBounds.y,
      sourceBounds.width,
      sourceBounds.height,
      x,
      y,
      width,
      height,
    );
  };

  let gameStartedAt = null;
  let gameTimerInterval = null;
  let gameEnded = false;

  const startGameTimer = () => {
    if (gameStartedAt !== null) return;

    const gameTimer = document.getElementById("game-timer");

    if (!(gameTimer instanceof HTMLElement)) {
      throw new Error("The game timer must be present");
    }

    const timerDigitPaths = {
      0: "./assets/game/0.png",
      1: "./assets/game/１.png",
      2: "./assets/game/２.png",
      3: "./assets/game/３.png",
      4: "./assets/game/４.png",
      5: "./assets/game/５.png",
      6: "./assets/game/６.png",
      7: "./assets/game/７.png",
      8: "./assets/game/８.png",
      9: "./assets/game/9.png",
    };
    const timerDigitBounds = {
      0: { x: 7274, y: 316, width: 338, height: 579 },
      1: { x: 7274, y: 316, width: 338, height: 579 },
      2: { x: 7273, y: 315, width: 339, height: 580 },
      3: { x: 7274, y: 316, width: 338, height: 579 },
      4: { x: 7273, y: 315, width: 339, height: 580 },
      5: { x: 7274, y: 316, width: 338, height: 579 },
      6: { x: 7274, y: 316, width: 338, height: 579 },
      7: { x: 7273, y: 315, width: 339, height: 580 },
      8: { x: 7274, y: 316, width: 338, height: 579 },
      9: { x: 7274, y: 316, width: 338, height: 579 },
    };
    const timerColonImage = gameTimer.querySelector(
      ".game-timer-glyph--colon img",
    );

    if (!(timerColonImage instanceof HTMLImageElement)) {
      throw new Error("The game timer must have a colon image");
    }

    const timerDigitSlots = [
      ...gameTimer.querySelectorAll("[data-timer-digit]"),
    ].map((image) => {
      const place = image.dataset.timerDigit;

      if (
        !(image instanceof HTMLImageElement) ||
        !["tens-minutes", "minutes", "tens-seconds", "seconds"].includes(
          place,
        )
      ) {
        throw new Error("Each timer digit must have a valid place and image");
      }

      return { place, image };
    });

    if (timerDigitSlots.length !== 4) {
      throw new Error("The game timer must have four digit positions");
    }

    const configureTimerGlyph = (image, path, bounds) => {
      image.src = new URL(path, document.baseURI).href;
      image.style.width = `${(7800 / bounds.width) * 100}%`;
      image.style.height = `${(4875 / bounds.height) * 100}%`;
      image.style.left = `${(-bounds.x / bounds.width) * 100}%`;
      image.style.top = `${(-bounds.y / bounds.height) * 100}%`;
    };

    const configureTimerDigit = (image, digit) => {
      configureTimerGlyph(
        image,
        timerDigitPaths[digit],
        timerDigitBounds[digit],
      );
      image.dataset.digit = String(digit);
    };

    configureTimerGlyph(timerColonImage, "./assets/game/：.png", {
      x: 6773,
      y: 420,
      width: 92,
      height: 372,
    });

    const renderGameTimer = (remainingSeconds) => {
      const minutes = Math.floor(remainingSeconds / 60);
      const seconds = remainingSeconds % 60;
      const digits = {
        "tens-minutes": Math.floor(minutes / 10),
        minutes: minutes % 10,
        "tens-seconds": Math.floor(seconds / 10),
        seconds: seconds % 10,
      };

      for (const { place, image } of timerDigitSlots) {
        const digit = digits[place];

        if (image.dataset.digit !== String(digit)) {
          configureTimerDigit(image, digit);
        }
      }

      gameTimer.setAttribute(
        "aria-label",
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
      );
    };

    const gameDurationMilliseconds = 3 * 60 * 1000;

    const updateGameTimer = () => {
      const elapsed = performance.now() - gameStartedAt;
      const remainingSeconds = Math.max(
        0,
        Math.ceil((gameDurationMilliseconds - elapsed) / 1000),
      );

      renderGameTimer(remainingSeconds);

      if (remainingSeconds === 0 && !gameEnded) {
        gameEnded = true;

        if (gameTimerInterval !== null) {
          window.clearInterval(gameTimerInterval);
          gameTimerInterval = null;
        }

        renderResultArtwork();
        gameScreen.hidden = true;
        resultScreen.hidden = false;
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) updateGameTimer();
    });

    gameStartedAt = performance.now();
    updateGameTimer();
    gameTimerInterval = window.setInterval(updateGameTimer, 250);
  };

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

  const createAnswerMaskCanvas = () => {
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = drawingCanvas.width;
    maskCanvas.height = drawingCanvas.height;

    const maskContext = maskCanvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!maskContext) {
      throw new Error("Could not create the answer mask context");
    }

    return maskContext;
  };

  const findClosestDrawingColor = (red, green, blue) => {
    let closestColor = palette[0].color;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const color of palette) {
      const redDifference = red - color.red;
      const greenDifference = green - color.green;
      const blueDifference = blue - color.blue;
      const distance =
        redDifference * redDifference +
        greenDifference * greenDifference +
        blueDifference * blueDifference;

      if (distance < closestDistance) {
        closestColor = color.color;
        closestDistance = distance;
      }
    }

    return closestColor;
  };

  const judgeDrawing = async () => {
    const pixelCount = drawingCanvas.width * drawingCanvas.height;
    const classifications = new Uint8Array(pixelCount);
    const maskAlphaByPixel = new Uint8Array(pixelCount);
    const counts = {
      correct: 0,
      incorrect: 0,
      unpainted: 0,
      ignored: 0,
    };
    const byColor = Object.fromEntries(
      Object.keys(drawingColors).map((color) => [
        color,
        { correct: 0, incorrect: 0, unpainted: 0 },
      ]),
    );
    const answerMaskContext = createAnswerMaskCanvas();
    const rowsPerChunk = 64;

    for (const path of answerMaskPaths) {
      const image = new Image();
      image.src = new URL(path, document.baseURI).href;
      await image.decode();

      if (
        image.naturalWidth !== drawingCanvas.width ||
        image.naturalHeight !== drawingCanvas.height
      ) {
        throw new Error(
          `Answer mask dimensions do not match the drawing canvas: ${path}`,
        );
      }

      answerMaskContext.clearRect(
        0,
        0,
        drawingCanvas.width,
        drawingCanvas.height,
      );
      answerMaskContext.drawImage(image, 0, 0);

      let expectedColor;

      for (let top = 0; top < drawingCanvas.height; top += rowsPerChunk) {
        const chunkHeight = Math.min(
          rowsPerChunk,
          drawingCanvas.height - top,
        );
        const answerPixels = answerMaskContext.getImageData(
          0,
          top,
          drawingCanvas.width,
          chunkHeight,
        ).data;
        const drawingPixels = drawingContext.getImageData(
          0,
          top,
          drawingCanvas.width,
          chunkHeight,
        ).data;
        const classificationOffset = top * drawingCanvas.width;

        for (let pixel = 0; pixel < answerPixels.length; pixel += 4) {
          const maskAlpha = answerPixels[pixel + 3];
          if (maskAlpha === 0) continue;

          const classificationIndex =
            classificationOffset + pixel / 4;

          // Resolve antialiased mask-edge overlaps using the stronger coverage.
          if (maskAlpha <= maskAlphaByPixel[classificationIndex]) continue;

          const previousClassification =
            classifications[classificationIndex];

          if (previousClassification > 0) {
            const previousColor = Math.ceil(previousClassification / 3);
            const previousState =
              ((previousClassification - 1) % 3) + 1;
            const previousName = classificationNames[previousState];
            counts[previousName] -= 1;
            byColor[previousColor][previousName] -= 1;
          }

          if (expectedColor === undefined) {
            const answerRgb =
              (answerPixels[pixel] << 16) |
              (answerPixels[pixel + 1] << 8) |
              answerPixels[pixel + 2];
            expectedColor =
              colorByRgb.get(answerRgb) ??
              findClosestDrawingColor(
                answerPixels[pixel],
                answerPixels[pixel + 1],
                answerPixels[pixel + 2],
              );
          }

          let classification;

          if (drawingPixels[pixel + 3] === 0) {
            classification = classificationCodes.unpainted;
          } else {
            const actualRgb =
              (drawingPixels[pixel] << 16) |
              (drawingPixels[pixel + 1] << 8) |
              drawingPixels[pixel + 2];
            const actualColor =
              colorByRgb.get(actualRgb) ??
              findClosestDrawingColor(
                drawingPixels[pixel],
                drawingPixels[pixel + 1],
                drawingPixels[pixel + 2],
              );

            classification =
              actualColor === expectedColor
                ? classificationCodes.correct
                : classificationCodes.incorrect;
          }

          maskAlphaByPixel[classificationIndex] = maskAlpha;
          classifications[classificationIndex] =
            (expectedColor - 1) * 3 + classification;
          const classificationName = classificationNames[classification];
          counts[classificationName] += 1;
          byColor[expectedColor][classificationName] += 1;
        }
      }
    }

    for (let pixel = 0; pixel < classifications.length; pixel += 1) {
      const classification = classifications[pixel];

      if (classification === 0) continue;

      classifications[pixel] =
        ((classification - 1) % 3) + 1;
    }

    counts.ignored =
      pixelCount - counts.correct - counts.incorrect - counts.unpainted;

    return {
      width: drawingCanvas.width,
      height: drawingCanvas.height,
      classificationCodes,
      classifications,
      counts,
      byColor,
    };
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
    judge: judgeDrawing,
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
        startGameTimer();
      },
      { once: true },
    );
  });
});
