import { useState, useCallback } from 'react';
import { initialProducts } from './data/products.js';
import { OrderInvoker, ManualResupplyCommand, AIResupplyCommand } from './patterns/Command.js';
import { runPrediction, computeReorderQuantity, computeConfidence, MODELS } from './services/PredictionService.js';
import InventoryPanel from './components/InventoryPanel.jsx';
import PredictionPanel from './components/PredictionPanel.jsx';
import OrderPanel from './components/OrderPanel.jsx';
import Header from './components/Header.jsx';

// The invoker lives outside React state so it persists across renders
const invoker = new OrderInvoker();

export default function App() {
  const [products, setProducts] = useState(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedModel, setSelectedModel] = useState('ARIMA');
  const [predictionSteps, setPredictionSteps] = useState([]);
  const [isPredicting, setIsPredicting] = useState(false);
  const [lastPrediction, setLastPrediction] = useState(null);
  const [commandQueue, setCommandQueue] = useState([]);
  const [commandHistory, setCommandHistory] = useState([]);
  const [notification, setNotification] = useState(null);

  // Stock updater injected into Command objects
  const updateStock = useCallback((productId, updaterFn) => {
    setProducts(prev =>
      prev.map(p => p.id === productId ? { ...p, stock: updaterFn(p.stock) } : p)
    );
  }, []);

  const showNotification = useCallback((msg, type = 'info') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const syncInvokerState = useCallback(() => {
    setCommandQueue([...invoker.getQueueSnapshot()]);
    setCommandHistory([...invoker.getHistorySnapshot()]);
  }, []);

  // Template Method: run prediction pipeline
  const handleRunPrediction = useCallback(async () => {
    if (!selectedProduct || isPredicting) return;
    setIsPredicting(true);
    setPredictionSteps([]);
    setLastPrediction(null);

    try {
      const product = products.find(p => p.id === selectedProduct.id);
      const result = await runPrediction(product, selectedModel, steps => {
        setPredictionSteps([...steps]);
      });

      const qty = computeReorderQuantity(product, result);
      const conf = computeConfidence(product, result);
      setLastPrediction({ result, qty, conf, modelId: selectedModel });
    } finally {
      setIsPredicting(false);
    }
  }, [selectedProduct, selectedModel, isPredicting, products]);

  // Command Pattern: queue an AI order
  const handleAcceptAISuggestion = useCallback(() => {
    if (!lastPrediction || !selectedProduct) return;
    const product = products.find(p => p.id === selectedProduct.id);
    const cmd = new AIResupplyCommand({
      product,
      quantity: lastPrediction.qty,
      modelName: MODELS[lastPrediction.modelId].label,
      confidence: lastPrediction.conf,
      updateStock,
    });
    invoker.enqueue(cmd);
    syncInvokerState();
    showNotification(`Orden IA encolada: +${lastPrediction.qty} de ${product.name}`, 'ai');
  }, [lastPrediction, selectedProduct, products, updateStock, syncInvokerState, showNotification]);

  // Command Pattern: queue a manual order
  const handleManualOrder = useCallback((productId, quantity) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const cmd = new ManualResupplyCommand({ product, quantity, updateStock });
    invoker.enqueue(cmd);
    syncInvokerState();
    showNotification(`Orden manual encolada: +${quantity} de ${product.name}`, 'manual');
  }, [products, updateStock, syncInvokerState, showNotification]);

  // Command Pattern: remove a pending command
  const handleDequeueCommand = useCallback((commandId) => {
    invoker.dequeue(commandId);
    syncInvokerState();
  }, [syncInvokerState]);

  // Command Pattern: execute all queued commands
  const handleExecuteAll = useCallback(() => {
    if (invoker.commandQueue.length === 0) return;
    const executed = invoker.executeAll();
    syncInvokerState();
    showNotification(`${executed.length} orden(es) ejecutada(s). Stock actualizado.`, 'success');
  }, [syncInvokerState, showNotification]);

  // Command Pattern: undo last executed command
  const handleUndoLast = useCallback(() => {
    const undone = invoker.undoLast();
    if (!undone) return;
    syncInvokerState();
    showNotification(`Revertido: −${undone.quantity} de ${undone.productName}`, 'warning');
  }, [syncInvokerState, showNotification]);

  const getSelectedProduct = () =>
    selectedProduct ? products.find(p => p.id === selectedProduct.id) || null : null;

  return (
    <div className="min-h-screen bg-[#F6F3EE] text-stone-900">
      <Header
        productCount={products.length}
        criticalCount={products.filter(p => p.stock < p.minStock * 0.3).length}
        queueCount={commandQueue.length}
        notification={notification}
      />

      <main className="grid grid-cols-12 gap-4 p-4" style={{ height: 'calc(100vh - 60px)' }}>
        <div className="col-span-4 flex flex-col overflow-hidden">
          <InventoryPanel
            products={products}
            selectedProduct={getSelectedProduct()}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onManualOrder={handleManualOrder}
          />
        </div>

        <div className="col-span-4 flex flex-col overflow-hidden">
          <PredictionPanel
            selectedProduct={getSelectedProduct()}
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
            predictionSteps={predictionSteps}
            isPredicting={isPredicting}
            lastPrediction={lastPrediction}
            onRunPrediction={handleRunPrediction}
            onAcceptAISuggestion={handleAcceptAISuggestion}
          />
        </div>

        <div className="col-span-4 flex flex-col overflow-hidden">
          <OrderPanel
            commandQueue={commandQueue}
            commandHistory={commandHistory}
            onExecuteAll={handleExecuteAll}
            onUndoLast={handleUndoLast}
            onDequeue={handleDequeueCommand}
          />
        </div>
      </main>
    </div>
  );
}
