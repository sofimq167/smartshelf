/**
 * ============================================================
 * TEMPLATE METHOD PATTERN — Demand Prediction
 * ============================================================
 *
 * The Template Method defines a fixed algorithm skeleton in
 * the base class (PredictionTemplate). Subclasses can override
 * specific steps without changing the overall structure.
 *
 * Fixed flow (defined here, never overridden):
 *   1. collectData()      → always the same
 *   2. preprocessData()   → OVERRIDABLE per algorithm
 *   3. runModel()         → OVERRIDABLE per algorithm
 *   4. returnResult()     → always the same
 *
 * This guarantees that every prediction algorithm follows the
 * same pipeline, but each can implement its own math.
 * ============================================================
 */

export class PredictionTemplate {
  constructor(modelName) {
    this.modelName = modelName;
  }

  // ── TEMPLATE METHOD ────────────────────────────────────────
  // This method is FINAL — subclasses must NOT override it.
  // It orchestrates the complete prediction pipeline and emits
  // step-by-step events for the UI animation.
  async predict(product, onStep) {
    const steps = [];

    // Step 1: Collect data (same for all algorithms)
    await this._delay(600);
    const rawData = this.collectData(product);
    steps.push({ label: 'Recopilando datos históricos...', status: 'done', value: null });
    onStep([...steps]);

    // Step 2: Preprocess data (HOOK — each algorithm differs)
    await this._delay(700);
    const processedData = this.preprocessData(rawData);
    steps.push({ label: this.getPreprocessLabel(), status: 'done', value: null });
    onStep([...steps]);

    // Step 3: Run the model (HOOK — each algorithm differs)
    await this._delay(900);
    const prediction = this.runModel(processedData, product);
    steps.push({ label: `Ejecutando modelo ${this.modelName}...`, status: 'done', value: null });
    onStep([...steps]);

    // Step 4: Return result (same for all algorithms)
    await this._delay(400);
    const result = this.returnResult(prediction, product);
    steps.push({ label: `Resultado: ${result} unidades`, status: 'result', value: result });
    onStep([...steps]);

    return result;
  }

  // ── CONCRETE STEP: collectData ─────────────────────────────
  // Identical across all algorithms — extracts demand history.
  collectData(product) {
    return [...product.demandHistory];
  }

  // ── HOOK: preprocessData ───────────────────────────────────
  // Subclasses override this to apply their own data preparation.
  preprocessData(rawData) {
    throw new Error(`${this.modelName} must implement preprocessData()`);
  }

  // ── HOOK: getPreprocessLabel ───────────────────────────────
  // Returns the UI label for the preprocessing step.
  getPreprocessLabel() {
    return 'Preprocesando datos...';
  }

  // ── HOOK: runModel ─────────────────────────────────────────
  // Subclasses override this to execute their prediction logic.
  runModel(processedData, product) {
    throw new Error(`${this.modelName} must implement runModel()`);
  }

  // ── CONCRETE STEP: returnResult ────────────────────────────
  // Always rounds the prediction and ensures it's non-negative.
  returnResult(prediction, product) {
    return Math.max(1, Math.round(prediction));
  }

  // ── UTILITY ───────────────────────────────────────────────
  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}


/**
 * ============================================================
 * ARIMA MODEL
 * Override: preprocessData → differencing (stationarity)
 * Override: runModel → AR + MA components simulation
 * ============================================================
 */
export class ARIMAModel extends PredictionTemplate {
  constructor() {
    super('ARIMA(1,1,1)');
  }

  // Differencing makes the series stationary (removes trend)
  preprocessData(rawData) {
    const differenced = [];
    for (let i = 1; i < rawData.length; i++) {
      differenced.push(rawData[i] - rawData[i - 1]);
    }
    return { original: rawData, differenced };
  }

  getPreprocessLabel() {
    return 'Diferenciando serie temporal (I=1)...';
  }

  // AR(1): uses last differenced value + MA(1): corrects with error term
  runModel({ original, differenced }, product) {
    const phi = 0.7;   // AR coefficient
    const theta = 0.3; // MA coefficient
    const lastDiff = differenced[differenced.length - 1];
    const prevDiff = differenced[differenced.length - 2] || 0;
    const errorTerm = lastDiff - phi * prevDiff;
    const nextDiff = phi * lastDiff + theta * errorTerm;
    const lastOriginal = original[original.length - 1];
    return lastOriginal + nextDiff;
  }
}


/**
 * ============================================================
 * MOVING AVERAGE MODEL
 * Override: preprocessData → sliding window smoothing
 * Override: runModel → weighted average of smoothed series
 * ============================================================
 */
export class MovingAverageModel extends PredictionTemplate {
  constructor(windowSize = 4) {
    super('Moving Average');
    this.windowSize = windowSize;
  }

  // Smooth the series with a rolling window to reduce noise
  preprocessData(rawData) {
    const smoothed = [];
    for (let i = this.windowSize - 1; i < rawData.length; i++) {
      const window = rawData.slice(i - this.windowSize + 1, i + 1);
      smoothed.push(window.reduce((a, b) => a + b, 0) / this.windowSize);
    }
    return smoothed;
  }

  getPreprocessLabel() {
    return `Suavizando con ventana deslizante (w=${this.windowSize})...`;
  }

  // Weighted average: recent periods have more influence
  runModel(smoothedData) {
    const n = smoothedData.length;
    let weightedSum = 0;
    let totalWeight = 0;
    smoothedData.forEach((val, i) => {
      const weight = i + 1; // linear weights: older → lower weight
      weightedSum += val * weight;
      totalWeight += weight;
    });
    return weightedSum / totalWeight;
  }
}


/**
 * ============================================================
 * NAIVE FORECAST MODEL
 * Override: preprocessData → compute % change between periods
 * Override: runModel → last value × average growth rate
 * ============================================================
 */
export class NaiveForecastModel extends PredictionTemplate {
  constructor() {
    super('Naive Forecast');
  }

  // Compute period-over-period growth rates
  preprocessData(rawData) {
    const growthRates = [];
    for (let i = 1; i < rawData.length; i++) {
      if (rawData[i - 1] !== 0) {
        growthRates.push((rawData[i] - rawData[i - 1]) / rawData[i - 1]);
      }
    }
    return { lastValue: rawData[rawData.length - 1], growthRates };
  }

  getPreprocessLabel() {
    return 'Calculando tasas de cambio por período...';
  }

  // Apply average growth rate to the last known value
  runModel({ lastValue, growthRates }) {
    const avgGrowth = growthRates.reduce((a, b) => a + b, 0) / growthRates.length;
    return lastValue * (1 + avgGrowth);
  }
}
