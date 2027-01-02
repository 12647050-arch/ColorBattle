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

  const cpuDrawingCanvas = gameScreen.querySelector("#cpu-drawing-canvas");

  if (!(cpuDrawingCanvas instanceof HTMLCanvasElement)) {
    throw new Error("The CPU drawing canvas must be present");
  }

  const cpuDrawingContext = cpuDrawingCanvas.getContext("2d");

  if (!cpuDrawingContext) {
    throw new Error("Could not create the CPU drawing canvas context");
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

  const resultCpuArtworkCanvas = resultOverlay.querySelector(
    ".result-cpu-artwork-canvas",
  );

  if (!(resultCpuArtworkCanvas instanceof HTMLCanvasElement)) {
    throw new Error("The result CPU artwork canvas must be present");
  }

  const resultCpuArtworkContext = resultCpuArtworkCanvas.getContext("2d");

  if (!resultCpuArtworkContext) {
    throw new Error("Could not create the result CPU artwork canvas context");
  }

  const playerDrawingBounds = {
    x: 1952,
    y: 1169,
    width: 3712,
    height: 2787,
  };
  const cpuDrawingBounds = {
    x: 6141,
    y: 2970,
    width: 1493,
    height: 1121,
  };
  const cpuResultBounds = {
    x: 4283,
    y: 1424,
    width: 2535,
    height: 1903,
  };
  const gameDurationMilliseconds = 3 * 60 * 1000;
  const cpuScale = Math.min(
    cpuDrawingBounds.width / playerDrawingBounds.width,
    cpuDrawingBounds.height / playerDrawingBounds.height,
  );
  const cpuArtworkWidth = playerDrawingBounds.width * cpuScale;
  const cpuArtworkHeight = playerDrawingBounds.height * cpuScale;
  const cpuArtworkX = (cpuDrawingBounds.width - cpuArtworkWidth) / 2;
  const cpuArtworkY = (cpuDrawingBounds.height - cpuArtworkHeight) / 2;
  let cpuStrokes = [];
  let cpuStrokeWeights = [];
  let cpuTotalStrokeWeight = 0;
  let cpuStartedAt = null;
  let cpuAnimationFrame = null;
  let cpuCompletedStrokeCount = 0;

  const loadCpuImage = async (path) => {
    const image = new Image();
    image.src = new URL(path, document.baseURI).href;
    await image.decode();

    if (
      image.naturalWidth !== drawingCanvas.width ||
      image.naturalHeight !== drawingCanvas.height
    ) {
      throw new Error(
        `CPU image dimensions do not match the game canvas: ${path}`,
      );
    }

    return image;
  };

  const shuffleCpuStrokes = (strokes) => {
    for (let index = strokes.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [strokes[index], strokes[swapIndex]] = [
        strokes[swapIndex],
        strokes[index],
      ];
    }
  };

  const prepareCpuOpponent = async () => {
    const cpuRangeImage = await loadCpuImage(
      "./assets/game/描画範囲_cpu.png",
    );
    const width = cpuDrawingBounds.width;
    const height = cpuDrawingBounds.height;
    const pixelCount = width * height;
    const planningCanvas = document.createElement("canvas");
    planningCanvas.width = width;
    planningCanvas.height = height;
    const planningContext = planningCanvas.getContext("2d", {
      willReadFrequently: true,
    });
    const rangeCanvas = document.createElement("canvas");
    rangeCanvas.width = width;
    rangeCanvas.height = height;
    const rangeContext = rangeCanvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!planningContext || !rangeContext) {
      throw new Error("Could not create CPU planning canvas contexts");
    }

    rangeContext.drawImage(
      cpuRangeImage,
      cpuDrawingBounds.x,
      cpuDrawingBounds.y,
      width,
      height,
      0,
      0,
      width,
      height,
    );
    const rangePixels = rangeContext.getImageData(0, 0, width, height).data;
    const targetColors = new Uint8Array(pixelCount);
    const strongestCoverage = new Uint8Array(pixelCount);
    const destinationBounds = {
      x: cpuArtworkX,
      y: cpuArtworkY,
      width: cpuArtworkWidth,
      height: cpuArtworkHeight,
    };

    for (
      let colorIndex = 0;
      colorIndex < answerMaskPaths.length;
      colorIndex += 1
    ) {
      const answerImage = await loadCpuImage(answerMaskPaths[colorIndex]);
      planningContext.clearRect(0, 0, width, height);
      planningContext.drawImage(
        answerImage,
        playerDrawingBounds.x,
        playerDrawingBounds.y,
        playerDrawingBounds.width,
        playerDrawingBounds.height,
        destinationBounds.x,
        destinationBounds.y,
        destinationBounds.width,
        destinationBounds.height,
      );
      const answerPixels = planningContext.getImageData(
        0,
        0,
        width,
        height,
      ).data;

      for (let pixel = 0; pixel < pixelCount; pixel += 1) {
        const offset = pixel * 4;
        const coverage = answerPixels[offset + 3];

        if (
          coverage === 0 ||
          coverage <= strongestCoverage[pixel] ||
          rangePixels[offset + 3] === 0
        ) {
          continue;
        }

        const rgb =
          (answerPixels[offset] << 16) |
          (answerPixels[offset + 1] << 8) |
          answerPixels[offset + 2];
        targetColors[pixel] =
          colorByRgb.get(rgb) ??
          findClosestDrawingColor(
            answerPixels[offset],
            answerPixels[offset + 1],
            answerPixels[offset + 2],
          );
        strongestCoverage[pixel] = coverage;
      }
    }

    const candidates = [];
    const rowSpacing = Math.round(brushWidths.medium * cpuScale * 0.45);

    for (let y = Math.floor(rowSpacing / 2); y < height; y += rowSpacing) {
      let x = 0;

      while (x < width) {
        const color = targetColors[y * width + x];

        if (color === 0) {
          x += 1;
          continue;
        }

        const runStart = x;

        while (x < width && targetColors[y * width + x] === color) {
          x += 1;
        }

        const runEnd = x;
        let strokeStart = runStart;

        while (strokeStart < runEnd) {
          const strokeEnd = Math.min(
            runEnd,
            strokeStart + 45 + Math.random() * 80,
          );
          const strokeLength = strokeEnd - strokeStart;

          if (strokeLength >= 8) {
            const middleX =
              strokeStart + strokeLength * (0.35 + Math.random() * 0.3);
            const startY = y + (Math.random() - 0.5) * 4;
            const middleY = y + (Math.random() - 0.5) * 6;
            const endY = y + (Math.random() - 0.5) * 4;
            const points = [
              { x: strokeStart, y: startY },
              { x: middleX, y: middleY },
              { x: strokeEnd, y: endY },
            ];
            const firstSegment = Math.hypot(
              points[1].x - points[0].x,
              points[1].y - points[0].y,
            );
            const secondSegment = Math.hypot(
              points[2].x - points[1].x,
              points[2].y - points[1].y,
            );

            candidates.push({
              color,
              points,
              length: firstSegment + secondSegment,
            });
          }

          strokeStart = strokeEnd + Math.floor(Math.random() * 4);
        }
      }
    }

    if (candidates.length === 0) {
      throw new Error("The CPU answer masks contain no drawable strokes");
    }

    shuffleCpuStrokes(candidates);
    const totalCandidateLength = candidates.reduce(
      (total, stroke) => total + stroke.length,
      0,
    );
    const plannedLength = totalCandidateLength * 0.89;
    let selectedLength = 0;
    let wrongColorLength = 0;
    cpuStrokes = [];

    for (const candidate of candidates) {
      if (selectedLength >= plannedLength) break;

      const stroke = { ...candidate };

      if (wrongColorLength < plannedLength * 0.02) {
        stroke.color = (stroke.color % 4) + 1;
        wrongColorLength += stroke.length;
      }

      const brushChoice = Math.random();
      stroke.width =
        brushChoice < 0.68
          ? brushWidths.thin * cpuScale
          : brushChoice < 0.94
            ? brushWidths.medium * cpuScale
            : brushWidths.thick * cpuScale;
      stroke.weight = stroke.length + 35 + Math.random() * 75;
      cpuStrokes.push(stroke);
      selectedLength += stroke.length;
    }

    cpuStrokeWeights = [];
    cpuTotalStrokeWeight = 0;
    cpuCompletedStrokeCount = 0;

    for (const stroke of cpuStrokes) {
      cpuStrokeWeights.push(cpuTotalStrokeWeight);
      cpuTotalStrokeWeight += stroke.weight;
    }
  };

  const drawCpuStrokeProgress = (stroke, progress) => {
    const distance = stroke.length * progress;
    let remainingDistance = distance;
    const firstPoint = stroke.points[0];

    cpuDrawingContext.strokeStyle = drawingColors[stroke.color];
    cpuDrawingContext.fillStyle = drawingColors[stroke.color];
    cpuDrawingContext.lineWidth = stroke.width;
    cpuDrawingContext.lineCap = "round";
    cpuDrawingContext.lineJoin = "round";
    cpuDrawingContext.beginPath();
    cpuDrawingContext.moveTo(firstPoint.x, firstPoint.y);

    if (progress > 0) {
      cpuDrawingContext.beginPath();
      cpuDrawingContext.arc(
        firstPoint.x,
        firstPoint.y,
        stroke.width / 2,
        0,
        Math.PI * 2,
      );
      cpuDrawingContext.fill();
      cpuDrawingContext.beginPath();
      cpuDrawingContext.moveTo(firstPoint.x, firstPoint.y);
    }

    for (let index = 1; index < stroke.points.length; index += 1) {
      const previous = stroke.points[index - 1];
      const point = stroke.points[index];
      const segmentLength = Math.hypot(
        point.x - previous.x,
        point.y - previous.y,
      );

      if (remainingDistance >= segmentLength) {
        cpuDrawingContext.lineTo(point.x, point.y);
        remainingDistance -= segmentLength;
      } else {
        const fraction = remainingDistance / segmentLength;
        cpuDrawingContext.lineTo(
          previous.x + (point.x - previous.x) * fraction,
          previous.y + (point.y - previous.y) * fraction,
        );
        break;
      }
    }

    if (progress > 0) cpuDrawingContext.stroke();
  };

  const renderCpuFrame = (now) => {
    if (cpuStartedAt === null || gameEnded) return;

    const elapsed = Math.min(now - cpuStartedAt, gameDurationMilliseconds);
    const targetWeight =
      (elapsed / gameDurationMilliseconds) * cpuTotalStrokeWeight;

    while (cpuCompletedStrokeCount < cpuStrokes.length) {
      const index = cpuCompletedStrokeCount;
      const strokeEndWeight =
        cpuStrokeWeights[index] + cpuStrokes[index].weight;

      if (targetWeight < strokeEndWeight) {
        break;
      }

      drawCpuStrokeProgress(cpuStrokes[index], 1);
      cpuCompletedStrokeCount += 1;
    }

    if (cpuCompletedStrokeCount < cpuStrokes.length) {
      const strokeIndex = cpuCompletedStrokeCount;
      const stroke = cpuStrokes[strokeIndex];
      const progress = Math.min(
        1,
        Math.max(
          0,
          (targetWeight - cpuStrokeWeights[strokeIndex]) / stroke.weight,
        ),
      );
      drawCpuStrokeProgress(stroke, progress);
    }

    if (elapsed < gameDurationMilliseconds) {
      cpuAnimationFrame = window.requestAnimationFrame(renderCpuFrame);
    } else {
      cpuAnimationFrame = null;
    }
  };

  const startCpuOpponent = (startedAt) => {
    cpuDrawingContext.clearRect(
      0,
      0,
      cpuDrawingCanvas.width,
      cpuDrawingCanvas.height,
    );
    resultCpuArtworkContext.clearRect(
      0,
      0,
      resultCpuArtworkCanvas.width,
      resultCpuArtworkCanvas.height,
    );
    cpuStartedAt = startedAt;
    cpuCompletedStrokeCount = 0;
    cpuAnimationFrame = window.requestAnimationFrame(renderCpuFrame);
  };

  const stopCpuOpponent = () => {
    if (cpuAnimationFrame !== null) {
      window.cancelAnimationFrame(cpuAnimationFrame);
      cpuAnimationFrame = null;
    }

    cpuStartedAt = null;
  };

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

  const renderCpuResultArtwork = () => {
    const scale = Math.min(
      cpuResultBounds.width / cpuDrawingBounds.width,
      cpuResultBounds.height / cpuDrawingBounds.height,
    );
    const width = cpuDrawingBounds.width * scale;
    const height = cpuDrawingBounds.height * scale;
    const x = (cpuResultBounds.width - width) / 2;
    const y = (cpuResultBounds.height - height) / 2;

    resultCpuArtworkContext.clearRect(
      0,
      0,
      resultCpuArtworkCanvas.width,
      resultCpuArtworkCanvas.height,
    );
    resultCpuArtworkContext.drawImage(
      cpuDrawingCanvas,
      0,
      0,
      cpuDrawingBounds.width,
      cpuDrawingBounds.height,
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

    const updateGameTimer = () => {
      const elapsed = performance.now() - gameStartedAt;
      const remainingSeconds = Math.max(
        0,
        Math.ceil((gameDurationMilliseconds - elapsed) / 1000),
      );

      renderGameTimer(remainingSeconds);

      if (remainingSeconds === 0 && !gameEnded) {
        renderCpuFrame(performance.now());
        gameEnded = true;

        if (gameTimerInterval !== null) {
          window.clearInterval(gameTimerInterval);
          gameTimerInterval = null;
        }

        stopCpuOpponent();
        renderResultArtwork();
        renderCpuResultArtwork();
        gameScreen.hidden = true;
        resultScreen.hidden = false;
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) updateGameTimer();
    });

    gameStartedAt = performance.now();
    startCpuOpponent(gameStartedAt);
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
      async () => {
        if (artStyleScreen.hidden || selectedStyle !== "japanese") return;

        await prepareCpuOpponent();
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
