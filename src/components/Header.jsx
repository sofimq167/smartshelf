const NOTIF_STYLES = {
  success: { bg: '#F0FDF4', border: '#BBF7D0', text: '#166534' },
  warning: { bg: '#FFFBEB', border: '#FEF3C7', text: '#92400E' },
  ai:      { bg: '#F0EEFF', border: '#DDD8F8', text: '#6D56C1' },
  manual:  { bg: '#EFF6FF', border: '#BFDBFE', text: '#1D4ED8' },
  info:    { bg: '#F0F9FF', border: '#BAE6FD', text: '#0369A1' },
};

export default function Header({ productCount, criticalCount, queueCount, notification }) {
  const s = notification ? (NOTIF_STYLES[notification.type] || NOTIF_STYLES.info) : null;

  return (
    <header
      className="h-[60px] bg-white border-b border-[#EDE8E1] px-6 flex items-center justify-between"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
    >
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: '#1C1917' }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="1" y="1" width="5" height="5" rx="1" fill="white" opacity="0.9"/>
            <rect x="8" y="1" width="5" height="5" rx="1" fill="white" opacity="0.5"/>
            <rect x="1" y="8" width="5" height="5" rx="1" fill="white" opacity="0.5"/>
            <rect x="8" y="8" width="5" height="5" rx="1" fill="white" opacity="0.9"/>
          </svg>
        </div>
        <div>
          <div className="text-[13px] font-semibold text-stone-900 tracking-[-0.01em]">SmartShelf</div>
          <div className="text-[10px] text-stone-400 font-medium">Intelligent Inventory · Design Patterns Demo</div>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <Pill label="Productos" value={productCount} />

        {criticalCount > 0 && (
          <Pill
            label="Críticos"
            value={criticalCount}
            dotColor="#E07050"
            textColor="#C4502A"
            bg="#FFF1EE"
            border="#FDD8CE"
          />
        )}

        {queueCount > 0 && (
          <Pill
            label="En cola"
            value={queueCount}
            dotColor="#D4A050"
            textColor="#92400E"
            bg="#FFFBEB"
            border="#FEF3C7"
          />
        )}

        <div className="h-4 w-px bg-stone-200" />
        <span className="text-[11px] text-stone-400 tabular-nums">
          {new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {/* Toast notification */}
      {notification && s && (
        <div
          className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl text-[12px] font-medium max-w-xs slide-up"
          style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.text, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
        >
          {notification.msg}
        </div>
      )}
    </header>
  );
}

function Pill({ label, value, dotColor = '#6ABF8A', textColor = '#1C1917', bg = '#F9F6F1', border = '#EDE8E1' }) {
  return (
    <div
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
      style={{ background: bg, border: `1px solid ${border}`, color: textColor }}
    >
      <span className="w-1.5 h-1.5 rounded-full animate-[pulseSoft_2.5s_ease-in-out_infinite]" style={{ background: dotColor }} />
      <span className="text-stone-500">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
