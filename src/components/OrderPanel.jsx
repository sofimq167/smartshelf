import { formatTimestamp } from '../utils/stockUtils.js';

function QueueItem({ cmd, onDequeue }) {
  return (
    <div className="card p-3 flex items-start gap-3 slide-up">
      {/* Type indicator */}
      <div
        className="w-1.5 self-stretch rounded-full flex-shrink-0"
        style={{ background: cmd.type === 'AI' ? '#6D56C1' : '#2563EB' }}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`badge ${cmd.type === 'AI' ? 'badge-ai' : 'badge-manual'}`}>
            {cmd.type === 'AI' ? 'IA' : 'Manual'}
          </span>
          <span className="text-[12px] font-medium text-stone-800 truncate">{cmd.productName}</span>
        </div>
        <p className="text-[10px] text-stone-400 truncate leading-snug">{cmd.reason}</p>
        <p className="text-[11px] font-semibold mt-1" style={{ color: '#166534' }}>+ {cmd.quantity} unidades</p>
      </div>

      <button
        onClick={() => onDequeue(cmd.id)}
        className="btn-ghost text-stone-300 hover:text-red-500 text-base leading-none flex-shrink-0 mt-0.5"
        title="Eliminar de la cola"
      >
        ×
      </button>
    </div>
  );
}

function HistoryItem({ cmd }) {
  return (
    <div className="flex items-start gap-3 p-2.5 rounded-lg border border-stone-100 bg-stone-50">
      <div
        className="w-1 self-stretch rounded-full flex-shrink-0 opacity-40"
        style={{ background: cmd.type === 'AI' ? '#6D56C1' : '#2563EB' }}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={`badge ${cmd.type === 'AI' ? 'badge-ai' : 'badge-manual'} opacity-70`}>
            {cmd.type === 'AI' ? 'IA' : 'Manual'}
          </span>
          <span className="text-[11px] text-stone-500 font-medium truncate">{cmd.productName}</span>
          <span className="text-[11px] font-semibold text-stone-600 ml-auto flex-shrink-0">+{cmd.quantity}</span>
        </div>
        <p className="text-[9px] text-stone-400">{formatTimestamp(cmd.timestamp)}</p>
      </div>

      {/* Check mark */}
      <div className="w-4 h-4 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center flex-shrink-0 mt-0.5">
        <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
          <path d="M1 3L3 5L7 1" stroke="#166534" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  );
}

export default function OrderPanel({ commandQueue, commandHistory, onExecuteAll, onUndoLast, onDequeue }) {
  const hasQueue = commandQueue.length > 0;
  const hasHistory = commandHistory.length > 0;

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-stone-100 flex-shrink-0">
        <h2 className="text-[13px] font-semibold text-stone-900 tracking-tight">Cola de Órdenes</h2>
        <p className="text-[10px] text-stone-400 mt-0.5">Command Pattern — encolar · ejecutar · deshacer</p>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col min-h-0">

        {/* Command architecture note */}
        <div className="px-4 pt-3 pb-2 flex-shrink-0">
          <div className="rounded-xl border border-stone-100 bg-stone-50 p-3 space-y-1.5">
            <p className="tag-section mb-1">Arquitectura Command</p>
            {[
              { name: 'ManualResupplyCommand', note: 'execute() · undo()', color: '#2563EB' },
              { name: 'AIResupplyCommand',     note: 'execute() · undo()', color: '#6D56C1' },
              { name: 'OrderInvoker',          note: 'enqueue · executeAll · undoLast', color: '#166534' },
            ].map(({ name, note, color }) => (
              <div key={name} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
                <code className="text-[10px] font-mono font-medium" style={{ color }}>{name}</code>
                <span className="text-[10px] text-stone-400">{note}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="px-4 pb-3 flex gap-2 flex-shrink-0">
          <button
            onClick={onExecuteAll}
            disabled={!hasQueue}
            className="btn-primary flex-1"
          >
            Ejecutar cola {hasQueue ? `(${commandQueue.length})` : ''}
          </button>
          <button
            onClick={onUndoLast}
            disabled={!hasHistory}
            className="btn-secondary px-3"
            title="Deshacer última orden ejecutada"
          >
            ↩ Undo
          </button>
        </div>

        {/* Queue section */}
        <div className="px-4 pb-2 flex-shrink-0">
          <div className="flex items-center justify-between mb-2">
            <p className="tag-section">Pendientes en cola</p>
            {hasQueue && (
              <span className="badge badge-low">{commandQueue.length}</span>
            )}
          </div>

          {!hasQueue ? (
            <div className="py-5 rounded-xl border border-dashed border-stone-200 text-center">
              <p className="text-[12px] font-medium text-stone-400">Cola vacía</p>
              <p className="text-[10px] text-stone-300 mt-0.5">Acepta sugerencias IA o crea órdenes manuales</p>
            </div>
          ) : (
            <div className="space-y-2">
              {commandQueue.map(cmd => (
                <QueueItem key={cmd.id} cmd={cmd} onDequeue={onDequeue} />
              ))}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="divider mx-4 my-3 flex-shrink-0" />

        {/* History section */}
        <div className="px-4 pb-4 flex-1 min-h-0">
          <div className="flex items-center justify-between mb-2">
            <p className="tag-section">Historial ejecutado</p>
            {hasHistory && (
              <span className="text-[10px] text-stone-400 font-medium">{commandHistory.length} órdenes</span>
            )}
          </div>

          {!hasHistory ? (
            <div className="py-5 rounded-xl border border-dashed border-stone-200 text-center">
              <p className="text-[12px] font-medium text-stone-400">Sin historial aún</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {[...commandHistory].reverse().map(cmd => (
                <HistoryItem key={cmd.id} cmd={cmd} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
