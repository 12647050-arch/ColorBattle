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

  const resultScoreCanvas = resultOverlay.querySelector(
    ".result-score-canvas",
  );

  if (!(resultScoreCanvas instanceof HTMLCanvasElement)) {
    throw new Error("The result score canvas must be present");
  }

  const resultScoreContext = resultScoreCanvas.getContext("2d");

  if (!resultScoreContext) {
    throw new Error("Could not create the result score canvas context");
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
  const resultScoreGuides = [
    {
      path: "./assets/game/点数_1000の位.png",
      bounds: { x: 217, y: 3532, width: 339, height: 580 },
    },
    {
      path: "./assets/game/点数_100の位.png",
      bounds: { x: 632, y: 3532, width: 339, height: 580 },
    },
    {
      path: "./assets/game/点数_10の位.png",
      bounds: { x: 1046, y: 3535, width: 339, height: 580 },
    },
    {
      path: "./assets/game/点数_1の位.png",
      bounds: { x: 1460, y: 3528, width: 339, height: 580 },
    },
    {
      path: "./assets/game/点数_cpu_1000の位.png",
      bounds: { x: 4138, y: 3551, width: 339, height: 580 },
    },
    {
      path: "./assets/game/点数_cpu_100の位.png",
      bounds: { x: 4553, y: 3551, width: 339, height: 580 },
    },
    {
      path: "./assets/game/点数_cpu_10の位.png",
      bounds: { x: 4967, y: 3554, width: 339, height: 580 },
    },
    {
      path: "./assets/game/点数_cpu_1の位.png",
      bounds: { x: 5381, y: 3547, width: 339, height: 580 },
    },
  ];
  const resultScoreSlots = [
    resultScoreGuides.slice(0, 4),
    resultScoreGuides.slice(4),
  ];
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

  const createCpuStroke = (color, startX, endX, y, phase) => {
    const distanceX = endX - startX;
    const drift = (Math.random() - 0.5) * Math.min(18, Math.abs(distanceX) * 0.045);
    const baseY = y + (Math.random() - 0.5) * 6;
    const points = [
      { x: startX, y: baseY },
      {
        x: startX + distanceX * 0.32,
        y: baseY + drift * 0.32 + (Math.random() - 0.5) * 3,
      },
      {
        x: startX + distanceX * 0.68,
        y: baseY + drift * 0.68 + (Math.random() - 0.5) * 3,
      },
      { x: endX, y: baseY + drift },
    ];
    let length = 0;

    for (let index = 1; index < points.length; index += 1) {
      length += Math.hypot(
        points[index].x - points[index - 1].x,
        points[index].y - points[index - 1].y,
      );
    }

    const brushChoice = Math.random();
    let width;

    if (phase === "base") {
      width =
        length > 340
          ? brushChoice < 0.22
            ? brushWidths.thick * cpuScale
            : brushWidths.medium * cpuScale
          : brushWidths.medium * cpuScale;
    } else if (phase === "fill") {
      width =
        brushChoice < 0.05
          ? brushWidths.thick * cpuScale
          : brushChoice < 0.35
            ? brushWidths.medium * cpuScale
            : brushWidths.thin * cpuScale;
    } else {
      width =
        brushChoice < 0.88
          ? brushWidths.thin * cpuScale
          : brushWidths.medium * cpuScale;
    }

    return {
      color,
      points,
      length,
      width,
      phase,
      speed: 0.72 + Math.random() * 0.62,
      movementWeight: 25 + Math.random() * 85,
      restWeight:
        Math.random() < 0.14 ? 110 + Math.random() * 240 : 0,
    };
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

    const colorAreas = [0, 0, 0, 0, 0];

    for (const color of targetColors) {
      if (color > 0) colorAreas[color] += 1;
    }

    const colorOrder = [1, 2, 3, 4].sort(
      (first, second) => colorAreas[second] - colorAreas[first],
    );
    const generatePass = ({
      phase,
      rowSpacing,
      rowOffset,
      minimumRunLength,
      maximumRunLength,
      minimumStrokeLength,
      minimumChunkLength,
      maximumChunkLength,
    }) => {
      const strokes = [];
      const passReverse = Math.random() < 0.5;

      for (const color of colorOrder) {
        for (let y = rowOffset; y < height; y += rowSpacing) {
          const runs = [];
          let x = 0;

          while (x < width) {
            if (targetColors[y * width + x] !== color) {
              x += 1;
              continue;
            }

            const runStart = x;

            while (x < width && targetColors[y * width + x] === color) {
              x += 1;
            }

            const runEnd = x;
            const runLength = runEnd - runStart;

            if (
              runLength >= minimumRunLength &&
              runLength <= maximumRunLength
            ) {
              runs.push({ start: runStart, end: runEnd });
            }
          }

          const reverse =
            passReverse !== (Math.random() < 0.12);
          if (reverse) runs.reverse();

          for (const run of runs) {
            let cursor = reverse ? run.end : run.start;
            const runEnd = reverse ? run.start : run.end;

            while (Math.abs(runEnd - cursor) >= minimumStrokeLength) {
              const remaining = Math.abs(runEnd - cursor);
              let strokeLength = Math.min(
                remaining,
                minimumChunkLength +
                  Math.random() *
                    (maximumChunkLength - minimumChunkLength),
              );

              if (
                remaining - strokeLength > 0 &&
                remaining - strokeLength < minimumChunkLength * 0.65
              ) {
                strokeLength = remaining;
              }

              const nextX = cursor + Math.sign(runEnd - cursor) * strokeLength;
              strokes.push(
                createCpuStroke(color, cursor, nextX, y, phase),
              );
              cursor =
                nextX +
                Math.sign(runEnd - cursor) * (Math.random() * 5);
            }
          }
        }
      }

      return strokes;
    };

    const broadSpacing = Math.round(brushWidths.thick * cpuScale * 0.72);
    const fillSpacing = Math.round(brushWidths.medium * cpuScale * 0.84);
    const detailSpacing = Math.round(brushWidths.medium * cpuScale * 0.58);
    const broadOffset = Math.floor(Math.random() * broadSpacing);
    const candidates = [
      ...generatePass({
        phase: "base",
        rowSpacing: broadSpacing,
        rowOffset: broadOffset,
        minimumRunLength: 120,
        maximumRunLength: width,
        minimumStrokeLength: 80,
        minimumChunkLength: 250,
        maximumChunkLength: 440,
      }),
      ...generatePass({
        phase: "fill",
        rowSpacing: fillSpacing,
        rowOffset: (broadOffset + Math.floor(broadSpacing / 2)) % fillSpacing,
        minimumRunLength: 44,
        maximumRunLength: width,
        minimumStrokeLength: 36,
        minimumChunkLength: 140,
        maximumChunkLength: 290,
      }),
      ...generatePass({
        phase: "detail",
        rowSpacing: detailSpacing,
        rowOffset: Math.floor(detailSpacing / 2),
        minimumRunLength: 12,
        maximumRunLength: 170,
        minimumStrokeLength: 12,
        minimumChunkLength: 48,
        maximumChunkLength: 120,
      }),
    ];

    if (candidates.length === 0) {
      throw new Error("The CPU answer masks contain no drawable strokes");
    }

    const totalCandidateLength = candidates.reduce(
      (total, stroke) => total + stroke.length,
      0,
    );
    const selectedStrokes = candidates.filter(
      () => Math.random() < 0.97,
    );
    const selectedLength = selectedStrokes.reduce(
      (total, stroke) => total + stroke.length,
      0,
    );
    const plannedLength = Math.min(
      selectedLength,
      totalCandidateLength * 0.97,
    );
    let wrongColorLength = 0;
    cpuStrokes = selectedStrokes;
    const colorErrorOrder = [...cpuStrokes];

    for (let index = colorErrorOrder.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [colorErrorOrder[index], colorErrorOrder[swapIndex]] = [
        colorErrorOrder[swapIndex],
        colorErrorOrder[index],
      ];
    }

    for (const stroke of colorErrorOrder) {
      if (wrongColorLength >= plannedLength * 0.006) break;

      stroke.color = (stroke.color % 4) + 1;
      wrongColorLength += stroke.length;
    }

    cpuStrokeWeights = [];
    cpuTotalStrokeWeight = 0;
    cpuCompletedStrokeCount = 0;

    for (const stroke of cpuStrokes) {
      cpuStrokeWeights.push(cpuTotalStrokeWeight);
      stroke.durationWeight = stroke.length / stroke.speed;
      cpuTotalStrokeWeight +=
        stroke.durationWeight + stroke.movementWeight + stroke.restWeight;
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
      const stroke = cpuStrokes[index];
      const strokeStartWeight = cpuStrokeWeights[index];
      const strokeEndWeight =
        strokeStartWeight + stroke.durationWeight;

      if (targetWeight < strokeStartWeight) {
        break;
      }

      if (targetWeight < strokeEndWeight) {
        drawCpuStrokeProgress(
          stroke,
          (targetWeight - strokeStartWeight) / stroke.durationWeight,
        );
        break;
      }

      if (!stroke.isComplete) {
        drawCpuStrokeProgress(stroke, 1);
        stroke.isComplete = true;
      }

      if (
        targetWeight <
        strokeEndWeight + stroke.movementWeight + stroke.restWeight
      ) {
        break;
      }

      cpuCompletedStrokeCount += 1;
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
        void finishGame();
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

  const judgeCanvas = async (sourceCanvas, includeDetails = true) => {
    if (
      sourceCanvas !== drawingCanvas &&
      sourceCanvas !== cpuDrawingCanvas
    ) {
      throw new TypeError("Only player and CPU drawing canvases can be judged");
    }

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
    const sourceContext =
      sourceCanvas === drawingCanvas ? drawingContext : cpuDrawingContext;
    const cpuPixels =
      sourceCanvas === cpuDrawingCanvas
        ? cpuDrawingContext.getImageData(
            0,
            0,
            cpuDrawingCanvas.width,
            cpuDrawingCanvas.height,
          ).data
        : null;
    const cpuXByDrawingX =
      cpuPixels === null
        ? null
        : Int32Array.from({ length: drawingCanvas.width }, (_, x) => {
            if (
              x < playerDrawingBounds.x ||
              x >= playerDrawingBounds.x + playerDrawingBounds.width
            ) {
              return -1;
            }

            const cpuX = Math.floor(
              cpuArtworkX + (x - playerDrawingBounds.x) * cpuScale,
            );
            return cpuX >= 0 && cpuX < cpuDrawingCanvas.width ? cpuX : -1;
          });
    const cpuYByDrawingY =
      cpuPixels === null
        ? null
        : Int32Array.from({ length: drawingCanvas.height }, (_, y) => {
            if (
              y < playerDrawingBounds.y ||
              y >= playerDrawingBounds.y + playerDrawingBounds.height
            ) {
              return -1;
            }

            const cpuY = Math.floor(
              cpuArtworkY + (y - playerDrawingBounds.y) * cpuScale,
            );
            return cpuY >= 0 && cpuY < cpuDrawingCanvas.height ? cpuY : -1;
          });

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
        const drawingPixels =
          cpuPixels === null
            ? sourceContext.getImageData(
                0,
                top,
                drawingCanvas.width,
                chunkHeight,
              ).data
            : null;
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

          let drawingPixelOffset = pixel;
          let drawingAlpha;

          if (cpuPixels !== null) {
            const localPixelIndex = pixel / 4;
            const drawingX = localPixelIndex % drawingCanvas.width;
            const drawingY =
              top + Math.floor(localPixelIndex / drawingCanvas.width);
            const cpuX = cpuXByDrawingX[drawingX];
            const cpuY = cpuYByDrawingY[drawingY];

            if (cpuX < 0 || cpuY < 0) {
              drawingAlpha = 0;
            } else {
              drawingPixelOffset =
                (cpuY * cpuDrawingCanvas.width + cpuX) * 4;
              drawingAlpha = cpuPixels[drawingPixelOffset + 3];
            }
          } else {
            drawingAlpha = drawingPixels[pixel + 3];
          }

          let classification;

          if (drawingAlpha === 0) {
            classification = classificationCodes.unpainted;
          } else {
            const red =
              cpuPixels === null
                ? drawingPixels[pixel]
                : cpuPixels[drawingPixelOffset];
            const green =
              cpuPixels === null
                ? drawingPixels[pixel + 1]
                : cpuPixels[drawingPixelOffset + 1];
            const blue =
              cpuPixels === null
                ? drawingPixels[pixel + 2]
                : cpuPixels[drawingPixelOffset + 2];
            const actualRgb =
              (red << 16) | (green << 8) | blue;
            const actualColor =
              colorByRgb.get(actualRgb) ??
              findClosestDrawingColor(red, green, blue);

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

    if (!includeDetails) return { counts, byColor };

    return {
      width: drawingCanvas.width,
      height: drawingCanvas.height,
      classificationCodes,
      classifications,
      counts,
      byColor,
    };
  };

  const judgeDrawing = () => judgeCanvas(drawingCanvas);

  const calculateFinalScore = ({ correct, incorrect, unpainted }) => {
    const targetArea = correct + incorrect + unpainted;

    if (targetArea === 0) return 0;

    return Math.min(
      2000,
      Math.max(
        0,
        Math.floor((2000 * (correct - 2 * unpainted)) / targetArea),
      ),
    );
  };

  const loadResultStageImage = async (path) => {
    const image = new Image();
    image.src = new URL(path, document.baseURI).href;
    await image.decode();

    if (
      image.naturalWidth !== resultScoreCanvas.width ||
      image.naturalHeight !== resultScoreCanvas.height
    ) {
      throw new Error(`Result score image dimensions are invalid: ${path}`);
    }

    return image;
  };

  const renderResultScores = async (playerScore, cpuScore) => {
    resultScoreContext.clearRect(
      0,
      0,
      resultScoreCanvas.width,
      resultScoreCanvas.height,
    );

    for (const guide of resultScoreGuides) {
      const image = await loadResultStageImage(guide.path);
      resultScoreContext.drawImage(image, 0, 0);
    }

    for (const [scoreIndex, score] of [playerScore, cpuScore].entries()) {
      const scoreDigits = String(score).padStart(4, "0");
      const slots = resultScoreSlots[scoreIndex];

      for (let digitIndex = 0; digitIndex < slots.length; digitIndex += 1) {
        const digit = Number(scoreDigits[digitIndex]);
        const sourceBounds = timerDigitBounds[digit];
        const targetBounds = slots[digitIndex].bounds;
        const image = await loadResultStageImage(timerDigitPaths[digit]);

        resultScoreContext.drawImage(
          image,
          sourceBounds.x,
          sourceBounds.y,
          sourceBounds.width,
          sourceBounds.height,
          targetBounds.x,
          targetBounds.y,
          targetBounds.width,
          targetBounds.height,
        );
      }
    }

    resultScoreCanvas.setAttribute(
      "aria-label",
      `プレイヤー: ${String(playerScore).padStart(4, "0")}点、CPU: ${String(cpuScore).padStart(4, "0")}点`,
    );
  };

  const finishGame = async () => {
    const playerCounts = (await judgeCanvas(drawingCanvas, false)).counts;
    const cpuCounts = (await judgeCanvas(cpuDrawingCanvas, false)).counts;
    const playerScore = calculateFinalScore(playerCounts);
    const cpuScore = calculateFinalScore(cpuCounts);

    await renderResultScores(playerScore, cpuScore);
    gameScreen.hidden = true;
    resultScreen.hidden = false;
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
