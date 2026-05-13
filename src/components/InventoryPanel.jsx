import { useState } from 'react';
import { getStockStatus, getStockPercentage, getStockColor, categoryIcon, STOCK_STATUS } from '../utils/stockUtils.js';

function ManualOrderModal({ product, onConfirm, onClose }) {
  const [qty, setQty] = useState(Math.max(1, product.minStock * 2 - product.stock));

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 fade-in"
      style={{ background: 'rgba(28,25,23,0.35)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl p-6 w-80 scale-in" style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.12)' }}>
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-[10px] font-semibold text-stone-400 tracking-widest uppercase mb-1">Orden Manual</p>
            <h3 className="text-[15px] font-semibold text-stone-900 tracking-tight leading-snug">{product.name}</h3>
            <p className="text-[11px] text-stone-400 mt-0.5">{product.id}</p>
          </div>
          <button onClick={onClose} className="btn-ghost text-stone-400 text-base leading-none mt-0.5">×</button>
        </div>

        {/* Stock info */}
        <div className="flex gap-4 mb-5 p-3 rounded-xl bg-stone-50 border border-stone-100">
          <div className="text-center flex-1">
            <div className="text-[10px] text-stone-400 font-medium mb-1">Stock actual</div>
            <div className="text-lg font-semibold text-stone-900">{product.stock}</div>
          </div>
          <div className="w-px bg-stone-200" />
          <div className="text-center flex-1">
            <div className="text-[10px] text-stone-400 font-medium mb-1">Mínimo</div>
            <div className="text-lg font-semibold text-stone-900">{product.minStock}</div>
          </div>
        </div>

        {/* Qty input */}
        <label className="block text-[11px] font-medium text-stone-600 mb-1.5">Cantidad a ordenar</label>
        <input
          type="number"
          min="1"
          max="999"
          value={qty}
          onChange={e => setQty(Math.max(1, parseInt(e.target.value) || 1))}
          className="input-clean w-full mb-5"
        />

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => { onConfirm(product.id, qty); onClose(); }}
            className="btn-primary flex-1"
          >
            Encolar orden
          </button>
          <button onClick={onClose} className="btn-secondary">Cancelar</button>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, isSelected, onSelect, onManualOrder }) {
  const status = getStockStatus(product);
  const pct = getStockPercentage(product);
  const colors = getStockColor(status);

  return (
    <div
      onClick={() => onSelect(product)}
      className={`card cursor-pointer p-3 border-l-2 ${colors.leftBorder} ${colors.cardBg} ${isSelected ? 'selected' : ''}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2.5">
        {/* Left: name + meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-sm leading-none">{categoryIcon(product.category)}</span>
            <span className="text-[13px] font-medium text-stone-900 truncate tracking-tight">{product.name}</span>
          </div>
          <div className="text-[10px] text-stone-400 font-medium">{product.id} · {product.category}</div>
        </div>

        {/* Right: badge + order button */}
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          {status === STOCK_STATUS.CRITICAL && (
            <span className="badge badge-critical animate-[pulseSoft_2.5s_ease-in-out_infinite]">Crítico</span>
          )}
          {status === STOCK_STATUS.LOW && (
            <span className="badge badge-low">Bajo</span>
          )}
          {status === STOCK_STATUS.NORMAL && (
            <span className="badge badge-ok">Normal</span>
          )}
          <button
            onClick={e => { e.stopPropagation(); onManualOrder(product); }}
            className="btn-ghost text-[10px] px-2 py-0.5"
          >
            + Orden
          </button>
        </div>
      </div>

      {/* Stock bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1 bg-stone-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full bar-fill ${colors.bar}`}
            style={{ '--w': `${pct}%`, width: `${pct}%` }}
          />
        </div>
        <span className={`text-[12px] font-semibold tabular-nums ${colors.text}`}>{product.stock}</span>
        <span className="text-[10px] text-stone-300 font-medium">/ {product.minStock}</span>
      </div>
    </div>
  );
}

export default function InventoryPanel({ products, selectedProduct, onSelectProduct, onManualOrder }) {
  const [modalProduct, setModalProduct] = useState(null);
  const [filter, setFilter] = useState('ALL');

  const categories = ['ALL', ...new Set(products.map(p => p.category))];
  const filtered = filter === 'ALL' ? products : products.filter(p => p.category === filter);
  const criticalCount = products.filter(p => getStockStatus(p) === STOCK_STATUS.CRITICAL).length;
  const lowCount = products.filter(p => getStockStatus(p) === STOCK_STATUS.LOW).length;

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-stone-100 flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-[13px] font-semibold text-stone-900 tracking-tight">Inventario</h2>
            <p className="text-[10px] text-stone-400 mt-0.5">Selecciona un producto para predecir</p>
          </div>
          <div className="flex gap-1.5">
            {criticalCount > 0 && <span className="badge badge-critical">{criticalCount} críticos</span>}
            {lowCount > 0 && <span className="badge badge-low">{lowCount} bajos</span>}
          </div>
        </div>

        {/* Category filter tabs */}
        <div className="flex gap-1 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`text-[10px] font-medium px-2.5 py-1 rounded-full transition-all duration-150 ${
                filter === cat
                  ? 'bg-stone-900 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-700'
              }`}
            >
              {cat === 'ALL' ? 'Todos' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filtered.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            isSelected={selectedProduct?.id === product.id}
            onSelect={onSelectProduct}
            onManualOrder={p => setModalProduct(p)}
          />
        ))}
      </div>

      {modalProduct && (
        <ManualOrderModal
          product={modalProduct}
          onConfirm={onManualOrder}
          onClose={() => setModalProduct(null)}
        />
      )}
    </div>
  );
}
