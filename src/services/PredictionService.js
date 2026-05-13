/**
 * PredictionService bridges the UI and the Template Method pattern.
 * It selects the appropriate algorithm and triggers the prediction pipeline.
 */
import { ARIMAModel, MovingAverageModel, NaiveForecastModel } from '../patterns/PredictionTemplate.js';

// Registry of available prediction models
export const MODELS = {
  ARIMA: { id: 'ARIMA', label: 'ARIMA(1,1,1)',   description: 'Autoregressive Integrated Moving Average', accent: '#2563EB', accentBg: '#EFF6FF', accentBorder: '#BFDBFE' },
  MA:    { id: 'MA',    label: 'Moving Average',  description: 'Weighted sliding window smoothing',       accent: '#166534', accentBg: '#F0FDF4', accentBorder: '#BBF7D0' },
  NAIVE: { id: 'NAIVE', label: 'Naive Forecast',  description: 'Growth-rate based projection',           accent: '#6D56C1', accentBg: '#F0EEFF', accentBorder: '#DDD8F8' },
};

// Factory: returns the concrete Template Method subclass for a given model ID
function createModel(modelId) {
  switch (modelId) {
    case 'ARIMA': return new ARIMAModel();
    case 'MA': return new MovingAverageModel(4);
    case 'NAIVE': return new NaiveForecastModel();
    default: throw new Error(`Unknown model: ${modelId}`);
  }
}

/**
 * Run a demand prediction for a product using the selected model.
 * @param {object} product - The product to predict for
 * @param {string} modelId - One of 'ARIMA' | 'MA' | 'NAIVE'
 * @param {function} onStep - Callback fired after each pipeline step with current steps[]
 * @returns {Promise<number>} Predicted demand quantity
 */
export async function runPrediction(product, modelId, onStep) {
  const model = createModel(modelId);
  return model.predict(product, onStep);
}

/**
 * Computes a suggested reorder quantity:
 * target = minStock * 2 + predicted demand − current stock
 */
export function computeReorderQuantity(product, predicted) {
  const target = product.minStock * 2 + Math.round(predicted);
  return Math.max(1, target - product.stock);
}

/**
 * Confidence score: how far current stock is below minimum (0–1).
 * Higher urgency → higher confidence that AI should reorder.
 */
export function computeConfidence(product, predicted) {
  const urgency = Math.max(0, (product.minStock - product.stock) / product.minStock);
  const stability = 1 - (Math.std ? Math.std(product.demandHistory) : 0.1);
  return Math.min(0.99, 0.5 + urgency * 0.4 + 0.1);
}
