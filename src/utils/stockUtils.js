/**
 * Shared utilities for stock calculations and UI helpers.
 */

// Stock status thresholds
export const STOCK_STATUS = {
  CRITICAL: 'critical',   // stock < minStock * 0.3
  LOW: 'low',             // stock < minStock
  NORMAL: 'normal',       // stock >= minStock
};

export function getStockStatus(product) {
  const ratio = product.stock / product.minStock;
  if (ratio < 0.3) return STOCK_STATUS.CRITICAL;
  if (ratio < 1.0) return STOCK_STATUS.LOW;
  return STOCK_STATUS.NORMAL;
}

export function getStockPercentage(product) {
  // cap display at 200% of minStock for visual bar
  return Math.min(100, (product.stock / (product.minStock * 2)) * 100);
}

export function getStockColor(status) {
  switch (status) {
    case STOCK_STATUS.CRITICAL: return {
      text:       'text-[#C4502A]',
      bar:        'bg-[#E07050]',
      leftBorder: 'border-l-[#E07050]',
      cardBg:     'bg-[#FFFAF9]',
    };
    case STOCK_STATUS.LOW: return {
      text:       'text-[#A16207]',
      bar:        'bg-[#D4A050]',
      leftBorder: 'border-l-[#D4A050]',
      cardBg:     'bg-[#FFFDF5]',
    };
    default: return {
      text:       'text-[#166534]',
      bar:        'bg-[#6ABF8A]',
      leftBorder: 'border-l-[#6ABF8A]',
      cardBg:     'bg-white',
    };
  }
}

export function formatTimestamp(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function categoryIcon(category) {
  const icons = {
    'Electronics': '⚡',
    'Office Supplies': '📋',
    'Food & Beverage': '☕',
    'Healthcare': '💊',
    'Industrial': '⚙️',
  };
  return icons[category] || '📦';
}
