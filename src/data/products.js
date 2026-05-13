/**
 * Initial product catalog for SmartShelf.
 * Each product has demand history used by the prediction models.
 */

const categories = ['Electronics', 'Office Supplies', 'Food & Beverage', 'Healthcare', 'Industrial'];

// Demand history: last 12 periods (weeks)
export const initialProducts = [
  {
    id: 'SKU-001',
    name: 'Laptop Pro 15"',
    category: 'Electronics',
    stock: 3,
    minStock: 10,
    demandHistory: [12, 15, 11, 14, 16, 13, 15, 18, 14, 17, 15, 16],
  },
  {
    id: 'SKU-002',
    name: 'Wireless Keyboard',
    category: 'Electronics',
    stock: 25,
    minStock: 20,
    demandHistory: [8, 9, 7, 10, 8, 11, 9, 8, 10, 9, 11, 10],
  },
  {
    id: 'SKU-003',
    name: 'Ergonomic Chair',
    category: 'Office Supplies',
    stock: 2,
    minStock: 8,
    demandHistory: [4, 5, 3, 6, 4, 5, 6, 4, 5, 7, 5, 6],
  },
  {
    id: 'SKU-004',
    name: 'A4 Paper Reams',
    category: 'Office Supplies',
    stock: 150,
    minStock: 50,
    demandHistory: [30, 28, 35, 32, 29, 33, 31, 34, 30, 32, 35, 33],
  },
  {
    id: 'SKU-005',
    name: 'Instant Coffee 500g',
    category: 'Food & Beverage',
    stock: 4,
    minStock: 15,
    demandHistory: [20, 22, 18, 24, 21, 23, 25, 22, 20, 23, 21, 24],
  },
  {
    id: 'SKU-006',
    name: 'Hand Sanitizer 1L',
    category: 'Healthcare',
    stock: 8,
    minStock: 30,
    demandHistory: [35, 38, 33, 40, 36, 39, 37, 41, 38, 35, 40, 38],
  },
  {
    id: 'SKU-007',
    name: 'USB-C Hub 7-in-1',
    category: 'Electronics',
    stock: 18,
    minStock: 15,
    demandHistory: [6, 7, 5, 8, 6, 7, 9, 6, 8, 7, 6, 8],
  },
  {
    id: 'SKU-008',
    name: 'Surgical Gloves Box',
    category: 'Healthcare',
    stock: 1,
    minStock: 20,
    demandHistory: [25, 28, 22, 30, 26, 29, 27, 31, 28, 25, 30, 27],
  },
  {
    id: 'SKU-009',
    name: 'Industrial Tape 50m',
    category: 'Industrial',
    stock: 45,
    minStock: 30,
    demandHistory: [12, 11, 13, 12, 14, 11, 13, 12, 11, 14, 12, 13],
  },
  {
    id: 'SKU-010',
    name: 'Standing Desk',
    category: 'Office Supplies',
    stock: 1,
    minStock: 5,
    demandHistory: [3, 2, 4, 3, 2, 4, 3, 3, 4, 2, 3, 4],
  },
  {
    id: 'SKU-011',
    name: 'Monitor 27" 4K',
    category: 'Electronics',
    stock: 7,
    minStock: 8,
    demandHistory: [5, 6, 4, 7, 5, 6, 8, 5, 6, 7, 5, 7],
  },
  {
    id: 'SKU-012',
    name: 'Energy Drink 24pk',
    category: 'Food & Beverage',
    stock: 60,
    minStock: 40,
    demandHistory: [15, 17, 14, 18, 16, 19, 15, 17, 18, 16, 17, 19],
  },
  {
    id: 'SKU-013',
    name: 'Safety Helmet',
    category: 'Industrial',
    stock: 3,
    minStock: 12,
    demandHistory: [8, 9, 7, 10, 8, 9, 11, 8, 9, 10, 8, 10],
  },
];
