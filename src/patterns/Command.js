/**
 * ============================================================
 * COMMAND PATTERN — Resupply Order System
 * ============================================================
 *
 * The Command pattern encapsulates each operation as an object.
 * This enables:
 *   • History tracking (executedCommands stack)
 *   • Queueing (commandQueue array)
 *   • Undo/Redo support (each command knows how to reverse itself)
 *   • Decoupling: the Invoker doesn't know the details of each order
 *
 * Structure:
 *   Command (abstract base)   → defines the interface
 *   ManualResupplyCommand     → operator-initiated order
 *   AIResupplyCommand         → AI-suggested order
 *   OrderInvoker              → manages queue + execution + undo
 * ============================================================
 */


// ── ABSTRACT BASE COMMAND ─────────────────────────────────────
// All commands must implement execute() and undo().
export class Command {
  execute() {
    throw new Error('Command subclass must implement execute()');
  }

  undo() {
    throw new Error('Command subclass must implement undo()');
  }

  // Returns a plain object for UI rendering
  toJSON() {
    return {
      id: this.id,
      type: this.type,
      productId: this.productId,
      productName: this.productName,
      quantity: this.quantity,
      reason: this.reason,
      timestamp: this.timestamp,
    };
  }
}


// ── MANUAL RESUPPLY COMMAND ───────────────────────────────────
// Created when an operator manually submits an order.
// Knows the previous stock value so it can undo precisely.
export class ManualResupplyCommand extends Command {
  constructor({ product, quantity, updateStock }) {
    super();
    this.id = `CMD-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    this.type = 'MANUAL';
    this.productId = product.id;
    this.productName = product.name;
    this.quantity = quantity;
    this.reason = 'Orden manual del operador';
    this.timestamp = new Date().toISOString();
    this.previousStock = product.stock; // stored for undo
    this._updateStock = updateStock;    // injected updater function
  }

  // Add the ordered quantity to the product's stock
  execute() {
    this._updateStock(this.productId, prev => prev + this.quantity);
  }

  // Restore the stock to its value before this command ran
  undo() {
    this._updateStock(this.productId, () => this.previousStock);
  }
}


// ── AI RESUPPLY COMMAND ───────────────────────────────────────
// Created when the AI engine suggests a resupply based on
// prediction results. Contains the model name and confidence.
export class AIResupplyCommand extends Command {
  constructor({ product, quantity, modelName, confidence, updateStock }) {
    super();
    this.id = `AI-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    this.type = 'AI';
    this.productId = product.id;
    this.productName = product.name;
    this.quantity = quantity;
    this.modelName = modelName;
    this.confidence = confidence;
    this.reason = `Sugerencia IA (${modelName}) — confianza ${Math.round(confidence * 100)}%`;
    this.timestamp = new Date().toISOString();
    this.previousStock = product.stock;
    this._updateStock = updateStock;
  }

  execute() {
    this._updateStock(this.productId, prev => prev + this.quantity);
  }

  undo() {
    this._updateStock(this.productId, () => this.previousStock);
  }
}


// ── ORDER INVOKER ─────────────────────────────────────────────
// The Invoker knows nothing about what each command does.
// It only manages the queue and the execution stack.
// This is the core decoupling of the Command pattern.
export class OrderInvoker {
  constructor() {
    this.commandQueue = [];      // pending commands
    this.executedCommands = [];  // commands that have run (for undo)
  }

  // Add a command to the pending queue
  enqueue(command) {
    this.commandQueue.push(command);
  }

  // Remove a specific pending command without executing it
  dequeue(commandId) {
    this.commandQueue = this.commandQueue.filter(c => c.id !== commandId);
  }

  // Execute all queued commands in order, then clear the queue
  executeAll() {
    const executed = [...this.commandQueue];
    executed.forEach(command => {
      command.execute();
      this.executedCommands.push(command);
    });
    this.commandQueue = [];
    return executed;
  }

  // Undo the most recently executed command (LIFO stack)
  undoLast() {
    if (this.executedCommands.length === 0) return null;
    const last = this.executedCommands.pop();
    last.undo();
    return last;
  }

  // Returns plain objects suitable for React state
  getQueueSnapshot() {
    return this.commandQueue.map(c => c.toJSON());
  }

  getHistorySnapshot() {
    return this.executedCommands.map(c => c.toJSON());
  }
}
