// v2-shell.jsx — dark/AI shell building blocks

// Override design-canvas backdrop & post-it color for the dark theme
const __darkCanvasStyle = document.createElement('style');
__darkCanvasStyle.textContent = `
  .design-canvas {
    background:
      radial-gradient(1200px 700px at 18% 0%, rgba(139,92,246,0.10), transparent 60%),
      radial-gradient(1000px 600px at 82% 95%, rgba(255,107,61,0.08), transparent 60%),
      radial-gradient(800px 500px at 50% 50%, rgba(91,138,239,0.04), transparent 60%),
      #0a0b0e !important;
    color: #f4f4f6;
  }
  .design-canvas::after {
    content: '';
    position: absolute; inset: 0;
    background-image: radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px);
    background-size: 22px 22px;
    pointer-events: none;
    z-index: 0;
  }
  .design-canvas > * { position: relative; z-index: 1; }
  .design-canvas .dc-card { background: #14161a !important; box-shadow: 0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06) inset; border-radius: 14px; }
  .design-canvas .dc-labeltext, .design-canvas .dc-editable { color: #d4d6db !important; }
  .design-canvas .dc-grip svg, .design-canvas .dc-expand svg, .design-canvas .dc-kebab svg { color: rgba(255,255,255,0.5); }
  .design-canvas h1, .design-canvas h2, .design-canvas h3, .design-canvas [data-dc-section-title] { color: #f5f5f7 !important; }
  .design-canvas [data-dc-section-subtitle] { color: rgba(255,255,255,0.5) !important; }
`;
if (!document.getElementById('dc-dark-override')) {
  __darkCanvasStyle.id = 'dc-dark-override';
  document.head.appendChild(__darkCanvasStyle);
}

// ── ICONS (refined, 1.4 stroke) ─────────────────────────────────
const Icon = ({ name, size = 16, stroke = 'currentColor', strokeWidth = 1.5, style, fill = 'none' }) => {
  const c = { width: size, height: size, viewBox: '0 0 16 16', fill, stroke, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', style };
  switch (name) {
    case 'play':       return <svg {...c} fill={stroke}><path d="M5 3.5 L12 8 L5 12.5 Z" stroke="none"/></svg>;
    case 'pause':      return <svg {...c} fill={stroke}><rect x="5" y="3.5" width="2" height="9" rx="0.5" stroke="none"/><rect x="9" y="3.5" width="2" height="9" rx="0.5" stroke="none"/></svg>;
    case 'skip-back':  return <svg {...c} fill={stroke}><path d="M12 3.5 L6 8 L12 12.5 Z" stroke="none"/><rect x="3.5" y="3.5" width="1.5" height="9" stroke="none"/></svg>;
    case 'skip-fwd':   return <svg {...c} fill={stroke}><path d="M4 3.5 L10 8 L4 12.5 Z" stroke="none"/><rect x="11" y="3.5" width="1.5" height="9" stroke="none"/></svg>;
    case 'undo':       return <svg {...c}><path d="M5 5 L3 7 L5 9"/><path d="M3 7 H10 a3 3 0 0 1 0 6 H7"/></svg>;
    case 'redo':       return <svg {...c}><path d="M11 5 L13 7 L11 9"/><path d="M13 7 H6 a3 3 0 0 0 0 6 H9"/></svg>;
    case 'plus':       return <svg {...c}><path d="M8 3 V13 M3 8 H13"/></svg>;
    case 'mag':        return <svg {...c}><circle cx="7" cy="7" r="4"/><path d="M10 10 L13 13"/></svg>;
    case 'share':      return <svg {...c}><path d="M3 8 V13 H13 V8"/><path d="M5 5 L8 2.5 L11 5"/><path d="M8 2.5 V10"/></svg>;
    case 'spark':      return <svg {...c} fill={stroke}><path d="M8 1.5 L9.2 6.4 L14 8 L9.2 9.6 L8 14.5 L6.8 9.6 L2 8 L6.8 6.4 Z" stroke="none"/></svg>;
    case 'spark-line': return <svg {...c}><path d="M8 1.5 L9.2 6.4 L14 8 L9.2 9.6 L8 14.5 L6.8 9.6 L2 8 L6.8 6.4 Z"/></svg>;
    case 'cut':        return <svg {...c}><circle cx="4.5" cy="11" r="1.8"/><circle cx="11.5" cy="11" r="1.8"/><path d="M5.8 9.7 L13 2.5 M10.2 9.7 L3 2.5"/></svg>;
    case 'text':       return <svg {...c}><path d="M3 4 H13 M8 4 V13 M6.5 13 H9.5"/></svg>;
    case 'caption':    return <svg {...c}><rect x="2" y="4" width="12" height="8" rx="1.5"/><path d="M4.5 8.5 H6.5 M8 8.5 H11"/></svg>;
    case 'wave':       return <svg {...c}><path d="M2 8 L3.5 5 L5 11 L6.5 4 L8 12 L9.5 6 L11 10 L12.5 7 L14 9"/></svg>;
    case 'music':      return <svg {...c}><circle cx="5" cy="12" r="1.6"/><circle cx="11.5" cy="10.5" r="1.6"/><path d="M6.6 12 V4 L13.1 2.5 V10.5"/></svg>;
    case 'volume':     return <svg {...c} fill={stroke}><path d="M3 6 H6 L9 3.5 V12.5 L6 10 H3 Z" stroke="none"/><path d="M11.5 6 q1.5 2 0 4" fill="none" stroke={stroke} strokeWidth={strokeWidth}/></svg>;
    case 'wand':       return <svg {...c}><path d="M3 13 L11 5"/><path d="M9.5 2.5 L10.5 3.5 M12.5 5.5 L13.5 6.5 M6.5 2 L7 3 M13 10 L13.5 11"/></svg>;
    case 'grid':       return <svg {...c}><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>;
    case 'folder':     return <svg {...c}><path d="M2 5 V12 a1 1 0 0 0 1 1 H13 a1 1 0 0 0 1 -1 V6 a1 1 0 0 0 -1 -1 H7.5 L6 3.5 H3 a1 1 0 0 0 -1 1 Z"/></svg>;
    case 'star':       return <svg {...c}><path d="M8 2.5 L9.5 6 L13 6.5 L10.5 9 L11 12.5 L8 11 L5 12.5 L5.5 9 L3 6.5 L6.5 6 Z"/></svg>;
    case 'archive':    return <svg {...c}><rect x="2" y="3" width="12" height="3" rx="0.5"/><path d="M3 6 V13 H13 V6 M6.5 9 H9.5"/></svg>;
    case 'image':      return <svg {...c}><rect x="2" y="3" width="12" height="10" rx="1"/><circle cx="5.5" cy="6.5" r="1"/><path d="M2.5 11.5 L6 8.5 L9 11 L11.5 9 L13.5 11"/></svg>;
    case 'film':       return <svg {...c}><rect x="2" y="3" width="12" height="10" rx="1"/><path d="M2 6 H4 M2 10 H4 M12 6 H14 M12 10 H14 M4 3 V13 M12 3 V13"/></svg>;
    case 'mic':        return <svg {...c}><rect x="6" y="2" width="4" height="7" rx="2"/><path d="M4 8 a4 4 0 0 0 8 0 M8 12 V14 M6 14 H10"/></svg>;
    case 'qr':         return <svg {...c}><rect x="2" y="2" width="4" height="4"/><rect x="10" y="2" width="4" height="4"/><rect x="2" y="10" width="4" height="4"/><path d="M8 8 H10 M8 10 V13 M11 11 V14 M13 8 V11"/></svg>;
    case 'cloud':      return <svg {...c}><path d="M4 11 a3 3 0 0 1 0 -5 a4 4 0 0 1 7.5 1 a2.5 2.5 0 0 1 0.5 4.9 Z"/></svg>;
    case 'phone':      return <svg {...c}><rect x="4" y="1.5" width="8" height="13" rx="1.5"/><path d="M7 12.5 H9"/></svg>;
    case 'mac':        return <svg {...c}><rect x="1.5" y="3" width="13" height="8" rx="1"/><path d="M5.5 13.5 H10.5 M6 11 L5.5 13.5 M10 11 L10.5 13.5"/></svg>;
    case 'check':      return <svg {...c}><path d="M3 8.5 L6.5 12 L13 4"/></svg>;
    case 'x':          return <svg {...c}><path d="M4 4 L12 12 M12 4 L4 12"/></svg>;
    case 'chev-r':     return <svg {...c}><path d="M6 3 L11 8 L6 13"/></svg>;
    case 'chev-d':     return <svg {...c}><path d="M3 6 L8 11 L13 6"/></svg>;
    case 'eye':        return <svg {...c}><path d="M1.5 8 Q5 3 8 3 T14.5 8 Q11 13 8 13 T1.5 8 Z"/><circle cx="8" cy="8" r="1.8"/></svg>;
    case 'lock':       return <svg {...c}><rect x="3" y="7" width="10" height="7" rx="1"/><path d="M5 7 V5 a3 3 0 0 1 6 0 V7"/></svg>;
    case 'crop':       return <svg {...c}><path d="M4 1.5 V11 a1 1 0 0 0 1 1 H14"/><path d="M2 4 H10.5 a1 1 0 0 1 1 1 V14"/></svg>;
    case 'speed':      return <svg {...c}><path d="M2 11 a6 6 0 0 1 12 0"/><path d="M8 11 L11 5.5"/><circle cx="8" cy="11" r="0.8" fill={stroke} stroke="none"/></svg>;
    case 'globe':      return <svg {...c}><circle cx="8" cy="8" r="5.5"/><path d="M2.5 8 H13.5 M8 2.5 a8 8 0 0 1 0 11 a8 8 0 0 1 0 -11"/></svg>;
    case 'kebab':      return <svg {...c} fill={stroke}><circle cx="8" cy="3.5" r="1" stroke="none"/><circle cx="8" cy="8" r="1" stroke="none"/><circle cx="8" cy="12.5" r="1" stroke="none"/></svg>;
    case 'mesh':       return <svg {...c}><circle cx="5" cy="5" r="2.5"/><circle cx="11" cy="5" r="2.5"/><circle cx="8" cy="11" r="2.5"/></svg>;
    case 'auto':       return <svg {...c}><path d="M3 13 L6 4 L9 13 M4 10 H8"/><path d="M11 4 V13"/></svg>;
    case 'bolt':       return <svg {...c} fill={stroke}><path d="M9 1 L3.5 9 H7.5 L6.5 15 L12.5 7 H8.5 Z" stroke="none"/></svg>;
    case 'orbit':      return <svg {...c}><ellipse cx="8" cy="8" rx="6" ry="2.5" transform="rotate(-25 8 8)"/><circle cx="12" cy="6" r="1.4" fill={stroke} stroke="none"/></svg>;
    case 'layer':      return <svg {...c}><path d="M8 2 L14 5.5 L8 9 L2 5.5 Z"/><path d="M2 8.5 L8 12 L14 8.5"/><path d="M2 11.5 L8 15 L14 11.5"/></svg>;
    default:           return <svg {...c}><circle cx="8" cy="8" r="5"/></svg>;
  }
};

// ── FRAME ───────────────────────────────────────────────────────
const Frame = ({ width = 1280, height = 800, children, style = {}, padding = 0 }) => (
  <div className="rl" style={{ width, height, padding, overflow: 'hidden', position: 'relative', borderRadius: 16, ...style }}>
    {children}
  </div>
);

// ── LOGO ────────────────────────────────────────────────────────
const Logo = ({ size = 20, mark = true }) => (
  <div className="rl-logo" style={{ fontSize: size }}>
    {mark && <span className="rl-logo__mark" style={{ width: size * 0.85, height: size * 0.85 }}></span>}
    <span>reel <span className="rl-serif" style={{ color: 'var(--ink-3)', fontSize: size * 0.7 }}>studio</span></span>
  </div>
);

// ── CINEMATIC STILL ─────────────────────────────────────────────
const Still = ({ variant = '', label, badge, caption, tc = '00:12', children, style = {}, className = '', grain = true }) => (
  <div className={'rl-still ' + variant + ' ' + className} style={style}>
    {grain && <div className="rl-still__grain"></div>}
    <div className="rl-still__vignette"></div>
    {tc && <div className="rl-still__tc">{tc}</div>}
    {badge && <div className="rl-still__badge">{badge}</div>}
    {caption && <div className="rl-caption-overlay">{caption}</div>}
    {label && !caption && <div style={{ position:'absolute', bottom: 12, left: 12, color: 'rgba(255,255,255,0.92)', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '.04em', textShadow:'0 1px 3px rgba(0,0,0,0.5)' }}>{label}</div>}
    {children}
  </div>
);

const STILL_VARIANTS = ['rl-still--cream','rl-still--sage','rl-still--cool','rl-still--rose','rl-still--coal','rl-still--violet','rl-still'];
const stillFor = (i) => STILL_VARIANTS[i % STILL_VARIANTS.length];

// ── TOP APP BAR ─────────────────────────────────────────────────
const TopBar = ({ project = 'morning routine — v3', dirty = false, right = null }) => (
  <div style={{ height: 56, background: 'rgba(10,11,14,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--hairline)', display: 'flex', alignItems: 'center', padding: '0 16px', gap: 14, position: 'relative', zIndex: 5 }}>
    <Logo size={20} />
    <div style={{ width: 1, height: 22, background: 'var(--hairline)' }}></div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <button className="rl-btn rl-btn--ghost rl-iconbtn"><Icon name="chev-r" stroke="var(--ink-3)" size={14} style={{ transform: 'rotate(180deg)' }}/></button>
      <button className="rl-btn rl-btn--ghost rl-iconbtn"><Icon name="undo" stroke="var(--ink-3)" size={14}/></button>
      <button className="rl-btn rl-btn--ghost rl-iconbtn"><Icon name="redo" stroke="var(--ink-3)" size={14}/></button>
    </div>
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px', borderRadius: 99, background: 'var(--raised)', border: '1px solid var(--hairline)' }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink)' }}>{project}</span>
        <span className="rl-chip rl-chip--live" style={{ height: 18, padding: '0 8px', fontSize: 10 }}>{dirty ? 'saving' : 'autosaved'}</span>
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {right ?? (
        <React.Fragment>
          <button className="rl-btn rl-btn--ghost"><Icon name="eye" stroke="var(--ink-2)" size={14}/> preview</button>
          <button className="rl-btn"><Icon name="share" stroke="var(--ink-2)" size={14}/> share</button>
          <button className="rl-btn rl-btn--ai">export</button>
          <div style={{ width: 1, height: 22, background: 'var(--hairline)', margin: '0 4px' }}></div>
          <div style={{ width: 30, height: 30, borderRadius: 99, background: 'linear-gradient(135deg,#d6b384,#8b6135)', border: '1px solid var(--hairline-strong)' }}></div>
        </React.Fragment>
      )}
    </div>
  </div>
);

// ── LEFT NAV (dashboard) ────────────────────────────────────────
const SideNav = ({ active = 'home' }) => (
  <div style={{ width: 240, padding: '20px 14px', display: 'flex', flexDirection: 'column', gap: 14, borderRight: '1px solid var(--hairline)', background: 'rgba(10,11,14,0.4)' }}>
    <div style={{ padding: '0 6px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Logo size={20} />
      <button className="rl-btn rl-btn--ghost rl-iconbtn"><Icon name="kebab" stroke="var(--ink-3)"/></button>
    </div>
    <button className="rl-btn rl-btn--ai rl-btn--lg" style={{ justifyContent: 'center', fontWeight: 500 }}>
      <Icon name="plus" stroke="#fff" size={14}/> new project
    </button>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 8 }}>
      {[
        ['home','recent', 'film'],
        ['starred','starred','star'],
        ['templates','templates','grid'],
        ['stock','stock library','globe'],
        ['archive','archive','archive'],
      ].map(([id, label, icon]) => (
        <div key={id} className={'rl-nav' + (active === id ? ' rl-nav--active' : '')}>
          <Icon name={icon} stroke="currentColor" size={14}/>
          <span style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
        </div>
      ))}
    </div>
    <div className="rl-divider" style={{ margin: '4px 6px' }}></div>
    <div style={{ padding: '0 6px' }}>
      <div className="rl-eyebrow">folders</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 1, marginTop: 8 }}>
        {['cooking series','apartment tour','gym log'].map(f => (
          <div key={f} className="rl-nav" style={{ fontSize: 13 }}>
            <Icon name="folder" stroke="var(--ink-3)" size={14}/> <span>{f}</span>
          </div>
        ))}
      </div>
    </div>
    <div style={{ flex: 1 }}></div>
    <div className="rl-card" style={{ padding: 14, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'var(--ai-grad-soft)', opacity: 0.6 }}></div>
      <div style={{ position: 'relative' }}>
        <div className="rl-eyebrow" style={{ color: 'var(--ink-2)' }}>plan · pro</div>
        <div className="rl-display" style={{ fontSize: 18, marginTop: 4 }}>1,240 <span className="rl-serif" style={{ color: 'var(--ink-3)', fontSize: 14 }}>credits</span></div>
        <div className="rl-track" style={{ marginTop: 10 }}>
          <i style={{ width: '62%', background: 'var(--ai-grad)' }}></i>
        </div>
        <div className="rl-mono" style={{ marginTop: 6, textTransform: 'none' }}>resets in 12 days</div>
      </div>
    </div>
  </div>
);

// ── KBD pill ────────────────────────────────────────────────────
const Kbd = ({ children }) => <span className="rl-kbd">{children}</span>;

// ── Section header ──────────────────────────────────────────────
const SectionHeader = ({ eyebrow, title, kicker, right }) => (
  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 20 }}>
    <div>
      {eyebrow && <div className="rl-eyebrow" style={{ marginBottom: 8 }}>{eyebrow}</div>}
      <div className="rl-h2" style={{ fontSize: 32 }}>{title}{kicker && <span className="rl-serif" style={{ color: 'var(--ink-3)', marginLeft: 12, fontSize: 24 }}>{kicker}</span>}</div>
    </div>
    {right}
  </div>
);

// ── Animated AI sparkle wrapper ─────────────────────────────────
const AISpark = ({ size = 14, style = {} }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', filter: 'drop-shadow(0 0 6px rgba(255,107,61,0.6))', ...style }}>
    <svg width={size} height={size} viewBox="0 0 16 16">
      <path d="M8 1.5 L9.2 6.4 L14 8 L9.2 9.6 L8 14.5 L6.8 9.6 L2 8 L6.8 6.4 Z" fill="url(#ai-grad-line)"/>
    </svg>
  </span>
);

// ── Numeric data badge — common in AI tools ─────────────────────
const DataBadge = ({ value, label, accent = false }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '8px 12px', background: accent ? 'var(--ai-grad-soft)' : 'var(--raised)', border: '1px solid var(--hairline)', borderRadius: 10 }}>
    <span className="rl-num" style={{ fontSize: 18, fontWeight: 500, color: 'var(--ink)' }}>{value}</span>
    <span className="rl-eyebrow" style={{ fontSize: 9 }}>{label}</span>
  </div>
);

Object.assign(window, { Icon, Frame, Logo, Still, stillFor, STILL_VARIANTS, TopBar, SideNav, Kbd, SectionHeader, AISpark, DataBadge });
