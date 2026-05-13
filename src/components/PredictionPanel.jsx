import { MODELS } from '../services/PredictionService.js';
import { getStockStatus, STOCK_STATUS } from '../utils/stockUtils.js';

/* ── Mini sparkline chart ─────────────────────────────── */
function Sparkline({ history, accentColor }) {
  if (!history?.length) return null;
  const max = Math.max(...history);
  const min = Math.min(...history);
  const range = max - min || 1;
  const W = 160, H = 36;
  const step = W / (history.length - 1);
  const pts = history.map((v, i) => `${i * step},${H - ((v - min) / range) * H}`).join(' ');
  const area = `0,${H} ${pts} ${(history.length - 1) * step},${H}`;

  return (
    <div>
      <p className="text-[10px] text-stone-400 font-medium mb-1.5">Demanda · últimos 12 períodos</p>
      <svg width={W} height={H + 2} className="overflow-visible">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.15" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#areaGrad)" />
        <polyline points={pts} fill="none" stroke={accentColor} strokeWidth="1.5" strokeLinejoin="round" />
        <circle
          cx={(history.length - 1) * step}
          cy={H - ((history[history.length - 1] - min) / range) * H}
          r="3" fill={accentColor}
        />
      </svg>
      <div className="flex justify-between mt-1 text-[9px] text-stone-300 font-medium">
        <span>P-12</span><span>P-1</span>
      </div>
    </div>
  );
}

/* ── Pipeline step row ────────────────────────────────── */
function PipelineRow({ step, index, total, activeAccent }) {
  const isResult = step.status === 'result';
  const isLast = index === total - 1;

  return (
    <div className="flex gap-3 step-appear" style={{ animationDelay: `${index * 60}ms` }}>
      {/* Connector column */}
      <div className="flex flex-col items-center flex-shrink-0" style={{ width: 20 }}>
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 transition-all"
          style={isResult
            ? { background: '#F0FDF4', border: '1.5px solid #BBF7D0', color: '#166534' }
            : { background: activeAccent, border: `1.5px solid ${activeAccent}`, color: '#fff' }
          }
        >
          {isResult ? '✓' : index + 1}
        </div>
        {!isLast && (
          <div className="w-px flex-1 mt-1" style={{ background: 'linear-gradient(to bottom, #E8E0D6, transparent)', minHeight: 12 }} />
        )}
      </div>

      {/* Content */}
      <div className={`pb-3 flex-1 min-w-0 ${isLast ? 'pb-0' : ''}`}>
        <p className={`text-[12px] font-medium tracking-tight ${isResult ? 'text-[#166534]' : 'text-stone-800'}`}>
          {step.label}
        </p>
      </div>
    </div>
  );
}

/* ── Loading shimmer step ─────────────────────────────── */
function ShimmerStep() {
  return (
    <div className="flex gap-3">
      <div className="w-5 h-5 rounded-full shimmer flex-shrink-0" />
      <div className="flex-1 pt-1">
        <div className="h-3 w-3/4 rounded shimmer" />
      </div>
    </div>
  );
}

/* ── Model selector card ──────────────────────────────── */
function ModelCard({ model, isActive, onSelect }) {
  return (
    <button
      onClick={() => onSelect(model.id)}
      className="w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-150"
      style={isActive
        ? { background: model.accentBg, borderColor: model.accentBorder, boxShadow: `0 0 0 1px ${model.accentBorder}` }
        : { background: '#FAFAF8', borderColor: '#EDE8E1' }
      }
    >
      <div
        className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-all"
        style={{ background: isActive ? model.accent : '#D4C9BB' }}
      />
      <div className="flex-1 min-w-0">
        <div className="text-[12px] font-semibold tracking-tight" style={{ color: isActive ? model.accent : '#5A4A3A' }}>
          {model.label}
        </div>
        <div className="text-[10px] text-stone-400 truncate">{model.description}</div>
      </div>
      {isActive && (
        <span
          className="text-[9px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
          style={{ background: model.accentBorder, color: model.accent }}
        >
          Activo
        </span>
      )}
    </button>
  );
}

/* ── Main panel ───────────────────────────────────────── */
export default function PredictionPanel({
  selectedProduct,
  selectedModel,
  onSelectModel,
  predictionSteps,
  isPredicting,
  lastPrediction,
  onRunPrediction,
  onAcceptAISuggestion,
}) {
  const model = MODELS[selectedModel];
  const isCritical = selectedProduct && getStockStatus(selectedProduct) === STOCK_STATUS.CRITICAL;

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-stone-100 flex-shrink-0">
        <h2 className="text-[13px] font-semibold text-stone-900 tracking-tight">Predicción de Demanda</h2>
        <p className="text-[10px] text-stone-400 mt-0.5">Template Method — flujo invariante, implementación variable</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {/* Empty state */}
        {!selectedProduct && (
          <div className="flex flex-col items-center justify-center h-40 rounded-xl border border-dashed border-stone-200 bg-stone-50 text-center">
            <div className="text-2xl mb-2 opacity-40">←</div>
            <p className="text-[12px] font-medium text-stone-400">Selecciona un producto<br />del inventario</p>
          </div>
        )}

        {/* Product summary card */}
        {selectedProduct && (
          <div
            className="rounded-xl border p-3.5"
            style={{ background: '#FAFAF8', borderColor: '#EDE8E1' }}
          >
            <p className="tag-section mb-2">Producto seleccionado</p>
            <p className="text-[14px] font-semibold text-stone-900 tracking-tight leading-snug">{selectedProduct.name}</p>
            <p className="text-[11px] text-stone-400 mb-3">{selectedProduct.id}</p>

            <div className="flex gap-4 mb-3">
              {[
                { label: 'Stock', value: selectedProduct.stock, urgent: isCritical },
                { label: 'Mínimo', value: selectedProduct.minStock },
                { label: 'Prom. demanda', value: (selectedProduct.demandHistory.reduce((a,b)=>a+b,0)/selectedProduct.demandHistory.length).toFixed(1) },
              ].map(({ label, value, urgent }) => (
                <div key={label}>
                  <div className="text-[9px] text-stone-400 font-medium uppercase tracking-wide mb-0.5">{label}</div>
                  <div className={`text-[15px] font-semibold tabular-nums ${urgent ? 'text-[#C4502A]' : 'text-stone-900'}`}>{value}</div>
                </div>
              ))}
            </div>

            <Sparkline history={selectedProduct.demandHistory} accentColor={model.accent} />
          </div>
        )}

        {/* Algorithm selector */}
        {selectedProduct && (
          <div>
            <p className="tag-section mb-2">Algoritmo de predicción</p>
            <div className="space-y-1.5">
              {Object.values(MODELS).map(m => (
                <ModelCard key={m.id} model={m} isActive={selectedModel === m.id} onSelect={onSelectModel} />
              ))}
            </div>
          </div>
        )}

        {/* Template Method structure — static diagram */}
        {selectedProduct && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="tag-section">Estructura del algoritmo</p>
              <span className="text-[9px] text-stone-300 font-medium">fijo · variable · variable · fijo</span>
            </div>
            <div className="rounded-xl border border-stone-100 bg-stone-50 p-3 space-y-2">
              {[
                { n: 1, fn: 'collectData()',    hook: false, note: 'Idéntico en todos los modelos' },
                { n: 2, fn: 'preprocessData()', hook: true,  note: `Varía → ${model.label}` },
                { n: 3, fn: 'runModel()',        hook: true,  note: `Varía → ${model.label}` },
                { n: 4, fn: 'returnResult()',   hook: false, note: 'Idéntico en todos los modelos' },
              ].map(({ n, fn, hook, note }) => (
                <div key={n} className="flex items-center gap-2.5">
                  <span className="text-[10px] text-stone-300 w-3 font-medium">{n}</span>
                  <code
                    className="text-[10px] font-mono px-2 py-0.5 rounded-md font-medium"
                    style={hook
                      ? { background: model.accentBg, color: model.accent, border: `1px solid ${model.accentBorder}` }
                      : { background: '#F2EDE5', color: '#7A6858', border: '1px solid #EDE8E1' }
                    }
                  >
                    {fn}
                  </code>
                  <span className={`text-[10px] ${hook ? 'font-medium' : 'text-stone-400'}`} style={hook ? { color: model.accent } : {}}>
                    {note}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Run button */}
        {selectedProduct && (
          <button
            onClick={onRunPrediction}
            disabled={isPredicting}
            className="w-full py-2.5 rounded-xl text-[12px] font-semibold transition-all duration-150"
            style={isPredicting
              ? { background: '#F2EDE5', color: '#B8A99A', cursor: 'not-allowed' }
              : { background: model.accent, color: '#fff', boxShadow: `0 2px 8px ${model.accent}40` }
            }
          >
            {isPredicting ? 'Ejecutando pipeline…' : 'Ejecutar predicción'}
          </button>
        )}

        {/* Pipeline output — elegant numbered steps */}
        {predictionSteps.length > 0 && (
          <div className="rounded-xl border border-stone-100 bg-[#FAFAF8] p-4">
            <p className="tag-section mb-3">Ejecución del pipeline</p>
            <div>
              {predictionSteps.map((step, i) => (
                <PipelineRow
                  key={i}
                  step={step}
                  index={i}
                  total={predictionSteps.length + (isPredicting ? 1 : 0)}
                  activeAccent={model.accent}
                />
              ))}
              {isPredicting && <ShimmerStep />}
            </div>
          </div>
        )}

        {/* AI suggestion result */}
        {lastPrediction && !isPredicting && (
          <div
            className="rounded-xl border p-4 slide-up"
            style={{ background: MODELS[lastPrediction.modelId].accentBg, borderColor: MODELS[lastPrediction.modelId].accentBorder }}
          >
            <p className="tag-section mb-3">Sugerencia de la IA</p>

            <div className="flex items-end justify-between mb-3">
              <div>
                <p className="text-[10px] text-stone-400 font-medium mb-0.5">Demanda prevista</p>
                <p className="text-[28px] font-bold tabular-nums tracking-tight leading-none" style={{ color: MODELS[lastPrediction.modelId].accent }}>
                  {lastPrediction.result}
                  <span className="text-[13px] font-medium ml-1" style={{ color: MODELS[lastPrediction.modelId].accent }}>uds</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-stone-400 font-medium mb-0.5">Reorden sugerido</p>
                <p className="text-[18px] font-bold tabular-nums text-stone-900">+{lastPrediction.qty} uds</p>
                <p className="text-[10px] text-stone-400">{Math.round(lastPrediction.conf * 100)}% confianza</p>
              </div>
            </div>

            <button
              onClick={onAcceptAISuggestion}
              className="w-full py-2.5 rounded-lg text-[12px] font-semibold transition-all duration-150"
              style={{ background: MODELS[lastPrediction.modelId].accent, color: '#fff' }}
            >
              Aceptar sugerencia → Encolar orden IA
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
