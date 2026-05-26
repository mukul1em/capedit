// v2-editor.jsx — dark/AI hero editor (classic 3-pane, modern aesthetic)

// ── LEFT PANEL — Media browser ──────────────────────────────────
const LeftPanel = () => {
  const tabs = [
    { id: 'media', label: 'media', icon: 'film' },
    { id: 'stock', label: 'stock', icon: 'globe' },
    { id: 'fx',    label: 'effects', icon: 'wand' },
    { id: 'text',  label: 'text',  icon: 'text' },
    { id: 'audio', label: 'audio', icon: 'music' },
  ];
  return (
    <div style={{ width: 280, borderRight: '1px solid var(--hairline)', display: 'flex', flexDirection: 'column', background: 'rgba(10,11,14,0.4)' }}>
      <div style={{ display: 'flex', gap: 2, padding: 10, borderBottom: '1px solid var(--hairline)' }}>
        {tabs.map((t, i) => (
          <div key={t.id} className={'rl-nav' + (i === 0 ? ' rl-nav--active' : '')} style={{ padding: '6px 9px', flex: '0 0 auto' }}>
            <Icon name={t.icon} size={13} />
            <span style={{ fontSize: 12, fontWeight: 500 }}>{t.label}</span>
          </div>
        ))}
      </div>
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 14, flex: 1, overflow: 'hidden' }}>
        <div className="rl-input" style={{ width: '100%' }}>
          <Icon name="mag" size={14} stroke="var(--ink-3)" />
          <span style={{ color: 'var(--ink-3)', fontSize: 13 }}>search this project</span>
          <span style={{ marginLeft: 'auto' }}><Kbd>⌘ F</Kbd></span>
        </div>

        {/* AI tagging banner — small but signature */}
        <div className="rl-ai-card" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <AISpark size={12} />
          <span style={{ fontSize: 12, color: 'var(--ink-2)' }}>auto-tagged · <span style={{ color: 'var(--ink)' }}>kitchen · talking · b-roll</span></span>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <div className="rl-chip rl-chip--active">all</div>
          <div className="rl-chip">video</div>
          <div className="rl-chip">photo</div>
          <div className="rl-chip">audio</div>
        </div>
        <div className="rl-eyebrow">today · 14 clips</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[
            { v: 'rl-still--cream',  d: '0:08', t: 'talking' },
            { v: 'rl-still--sage',   d: '0:14', t: 'b-roll' },
            { v: 'rl-still--cool',   d: '0:22', t: 'talking' },
            { v: 'rl-still--violet', d: '0:11', t: 'transition' },
            { v: 'rl-still--rose',   d: '0:18', t: 'reaction' },
            { v: 'rl-still--coal',   d: '0:09', t: 'b-roll' },
          ].map((c, i) => (
            <div key={i} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', cursor: 'default', boxShadow: '0 0 0 1px var(--hairline)' }}>
              <Still variant={c.v} style={{ aspectRatio: '1 / 1' }} tc={null} />
              <div style={{ position: 'absolute', bottom: 6, left: 6, right: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ padding: '1px 7px', borderRadius: 99, background: 'rgba(0,0,0,0.65)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 9, backdropFilter: 'blur(6px)' }}>{c.t}</div>
                <div style={{ padding: '1px 7px', borderRadius: 99, background: 'rgba(0,0,0,0.65)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 9 }}>{c.d}</div>
              </div>
            </div>
          ))}
        </div>
        <button className="rl-btn rl-btn--ghost rl-btn--sm" style={{ width: '100%', justifyContent: 'center', borderStyle: 'dashed', borderColor: 'var(--hairline-strong)' }}>
          <Icon name="plus" size={12} /> add media
        </button>
      </div>
    </div>
  );
};

// ── CENTER — Preview ────────────────────────────────────────────
const CenterPreview = () => (
  <div style={{ flex: 1, background: 'var(--sunken)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative', overflow: 'hidden' }}>
    {/* aurora wash behind the preview */}
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(600px 400px at 50% 40%, rgba(139,92,246,0.08), transparent 60%), radial-gradient(500px 400px at 30% 80%, rgba(255,107,61,0.05), transparent 60%)' }}></div>
    {/* dot grid */}
    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '24px 24px', maskImage: 'radial-gradient(closest-side at 50% 50%, #000 50%, transparent 90%)' }}></div>

    <div style={{ position: 'absolute', top: 16, left: 18, display: 'flex', gap: 6, alignItems: 'center', zIndex: 2 }}>
      <div className="rl-chip">9:16</div>
      <div className="rl-chip">1080p · 30fps</div>
      <div className="rl-chip" style={{ color: 'var(--ink-3)' }}>fit to window</div>
    </div>
    <div style={{ position: 'absolute', top: 16, right: 18, display: 'flex', gap: 4, alignItems: 'center', zIndex: 2 }}>
      <button className="rl-btn rl-btn--ghost rl-iconbtn"><Icon name="crop" stroke="var(--ink-2)" size={14}/></button>
      <button className="rl-btn rl-btn--ghost rl-iconbtn"><Icon name="grid" stroke="var(--ink-2)" size={14}/></button>
      <button className="rl-btn rl-btn--ghost rl-iconbtn"><Icon name="eye" stroke="var(--ink-2)" size={14}/></button>
    </div>

    {/* the preview itself, with a subtle outer glow */}
    <Still
      variant="rl-still--cream"
      tc="00:12.4"
      badge="paused"
      caption={<span style={{ display: 'inline-block' }}>and that is how you make<br/>the <span style={{ background: 'var(--ai-grad)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontWeight: 600 }}>perfect</span> weekday breakfast.</span>}
      style={{ width: 290, height: 516, borderRadius: 14, boxShadow: '0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06), 0 0 80px rgba(139,92,246,0.08)', zIndex: 1 }}
    />

    {/* transport bar */}
    <div style={{ marginTop: 18, width: 'min(100%, 580px)', display: 'flex', flexDirection: 'column', gap: 10, zIndex: 2 }}>
      <div className="rl-glass" style={{ borderRadius: 99, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <button className="rl-btn rl-btn--ghost rl-iconbtn"><Icon name="skip-back" stroke="var(--ink-2)" size={14}/></button>
        <button className="rl-btn rl-btn--ink" style={{ width: 36, height: 36, borderRadius: 99, padding: 0, justifyContent: 'center' }}>
          <Icon name="play" stroke="#0a0b0e" size={14}/>
        </button>
        <button className="rl-btn rl-btn--ghost rl-iconbtn"><Icon name="skip-fwd" stroke="var(--ink-2)" size={14}/></button>
        <span className="rl-num" style={{ marginLeft: 6, fontSize: 12, color: 'var(--ink-2)' }}>00:12.4 <span style={{ color: 'var(--ink-4)' }}>/ 00:34.0</span></span>
        <div style={{ flex: 1 }}></div>
        <span className="rl-mono" style={{ textTransform: 'none' }}>1.0×</span>
        <div style={{ width: 1, height: 16, background: 'var(--hairline)' }}></div>
        <Icon name="volume" stroke="var(--ink-2)" size={14}/>
        <div className="rl-track" style={{ width: 60 }}>
          <i style={{ width: '80%' }}></i>
        </div>
      </div>
    </div>
  </div>
);

// ── RIGHT PANEL — Inspector ─────────────────────────────────────
const RightPanel = () => (
  <div style={{ width: 320, borderLeft: '1px solid var(--hairline)', background: 'rgba(10,11,14,0.4)', display: 'flex', flexDirection: 'column' }}>
    <div style={{ padding: 16, borderBottom: '1px solid var(--hairline)' }}>
      <div className="rl-eyebrow">selected · video clip</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
        <div className="rl-h2" style={{ fontSize: 22 }}>kitchen</div>
        <div className="rl-serif" style={{ color: 'var(--ink-3)', fontSize: 18 }}>— wide shot</div>
      </div>
      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
        <DataBadge value="10.5s" label="duration" />
        <DataBadge value="0:08.2" label="in" />
        <DataBadge value="0:18.7" label="out" />
      </div>
    </div>

    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 18, flex: 1, overflow: 'hidden' }}>
      {/* transform */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="rl-eyebrow">transform</div>
          <Icon name="chev-d" size={11} stroke="var(--ink-3)"/>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
          {[['scale','100%'],['rotate','0°'],['x','0'],['y','0']].map(([k,v]) => (
            <div key={k} className="rl-card-2" style={{ padding: '8px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--ink-3)', fontSize: 11.5 }}>{k}</span>
              <span className="rl-num" style={{ fontSize: 12, color: 'var(--ink)' }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* speed */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div className="rl-eyebrow">speed</div>
          <div className="rl-num" style={{ fontSize: 14 }}>1.0×</div>
        </div>
        <div className="rl-track" style={{ marginTop: 12 }}>
          <i style={{ width: '25%' }}></i>
          <b style={{ left: '25%' }}></b>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
          <span className="rl-mono" style={{ textTransform: 'none' }}>0.25×</span>
          <span className="rl-mono" style={{ textTransform: 'none' }}>4×</span>
        </div>
      </div>

      {/* color look */}
      <div>
        <div className="rl-eyebrow">color · look</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 10 }}>
          {[
            { t: 'none', v: 'rl-still--coal', a: false },
            { t: 'warm', v: 'rl-still--cream', a: true },
            { t: 'moody', v: 'rl-still--rose', a: false },
            { t: 'film', v: 'rl-still--sage', a: false },
            { t: 'cool', v: 'rl-still--cool', a: false },
            { t: 'mono', v: 'rl-still--coal', a: false },
          ].map(c => (
            <div key={c.t} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', boxShadow: c.a ? '0 0 0 1.5px var(--accent), var(--ai-glow-sm)' : '0 0 0 1px var(--hairline)' }}>
              <Still variant={c.v} tc={null} style={{ aspectRatio: '1.2 / 1', borderRadius: 0 }}/>
              <div style={{ position: 'absolute', bottom: 4, left: 4, right: 4, fontSize: 10, color: '#fff', fontFamily: 'var(--font-mono)', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>{c.t}</div>
            </div>
          ))}
        </div>
      </div>

      {/* audio level */}
      <div>
        <div className="rl-eyebrow" style={{ display: 'flex', justifyContent: 'space-between' }}>audio <span className="rl-num" style={{ textTransform: 'none', color: 'var(--ink)' }}>−2 db</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
          <Icon name="wave" size={14} stroke="var(--ink-2)"/>
          <div className="rl-track" style={{ flex: 1 }}>
            <i style={{ width: '78%' }}></i>
            <b style={{ left: '78%' }}></b>
          </div>
        </div>
      </div>

      {/* AI suggestion — signature card */}
      <div className="rl-ai-card rl-ai-card--glow" style={{ padding: 14, marginTop: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <AISpark size={13}/>
          <span className="rl-eyebrow" style={{ color: 'var(--ink)' }}>reel suggests</span>
          <span style={{ marginLeft: 'auto' }} className="rl-chip rl-chip--live">analyzing</span>
        </div>
        <div style={{ fontSize: 14, marginTop: 10, color: 'var(--ink)', lineHeight: 1.45 }}>
          there's <span className="rl-num" style={{ fontWeight: 500 }}>2.4s</span> of dead air at <span className="rl-num" style={{ fontWeight: 500 }}>0:08</span>. trim it?
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
          <button className="rl-btn rl-btn--sm rl-btn--ai">apply</button>
          <button className="rl-btn rl-btn--sm rl-btn--ghost">show me</button>
          <button className="rl-btn rl-btn--sm rl-btn--ghost" style={{ marginLeft: 'auto', color: 'var(--ink-3)' }}><Icon name="x" size={11} stroke="currentColor"/></button>
        </div>
      </div>
    </div>
  </div>
);

// ── Timeline data ──────────────────────────────────────────────
const TIMELINE_CLIPS = {
  captions: [
    { x: 0,  w: 16, t: 'good morning—' },
    { x: 16, w: 22, t: "today we're trying" },
    { x: 38, w: 12, t: 'something different' },
    { x: 50, w: 28, t: 'and that is how you make—' },
    { x: 78, w: 14, t: 'the perfect breakfast' },
  ],
  v1: [
    { x: 0,  w: 24, label: 'intro — wide',  variant: 'rl-still--cream' },
    { x: 24, w: 32, label: 'demo · kitchen', variant: 'rl-still--sage' },
    { x: 56, w: 16, label: 'b-roll · pan',   variant: 'rl-still--cool' },
    { x: 72, w: 20, label: 'reaction',       variant: 'rl-still--rose' },
  ],
  v2: [
    { x: 26, w: 8,  t: 'zoom' },
    { x: 48, w: 12, t: 'b-roll overlay' },
  ],
  sfx: [
    { x: 24, w: 4, t: 'whoosh' },
    { x: 56, w: 4, t: 'tap' },
  ],
};

// ── Timeline ───────────────────────────────────────────────────
const Timeline = () => (
  <div style={{ height: 250, background: 'rgba(10,11,14,0.55)', backdropFilter: 'blur(20px)', borderTop: '1px solid var(--hairline)', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 3 }}>
    {/* toolbar */}
    <div style={{ height: 42, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', borderBottom: '1px solid var(--hairline)' }}>
      <button className="rl-btn rl-btn--sm"><Icon name="cut" size={12} stroke="var(--ink-2)"/> split</button>
      <button className="rl-btn rl-btn--sm rl-btn--ghost"><Icon name="text" size={12} stroke="var(--ink-2)"/> text</button>
      <button className="rl-btn rl-btn--sm rl-btn--ghost"><Icon name="caption" size={12} stroke="var(--ink-2)"/> captions</button>
      <button className="rl-btn rl-btn--sm rl-btn--ghost"><Icon name="speed" size={12} stroke="var(--ink-2)"/> speed</button>
      <div style={{ width: 1, height: 20, background: 'var(--hairline)' }}></div>
      <div className="rl-chip rl-chip--active" style={{ height: 24 }}>snap</div>
      <div className="rl-chip" style={{ height: 24 }}>magnetic</div>
      <div className="rl-chip" style={{ height: 24 }}>ripple</div>
      <div style={{ flex: 1 }}></div>
      <div className="rl-chip" style={{ height: 24, gap: 8 }}>
        <span className="rl-mono" style={{ textTransform: 'none', color: 'var(--ink-3)' }}>zoom</span>
        <div className="rl-track" style={{ width: 80 }}>
          <i style={{ width: '50%' }}></i>
        </div>
      </div>
      <span className="rl-num" style={{ fontSize: 11, color: 'var(--ink-3)' }}>34.0s total</span>
    </div>

    {/* track area */}
    <div style={{ flex: 1, display: 'flex', position: 'relative', overflow: 'hidden' }}>
      <div style={{ width: 130, flexShrink: 0, borderRight: '1px solid var(--hairline)', background: 'rgba(0,0,0,0.2)' }}></div>

      <div style={{ flex: 1, position: 'relative' }}>
        {/* ruler */}
        <div style={{ height: 24, borderBottom: '1px solid var(--hairline)', position: 'relative' }}>
          {[0, 8, 16, 24, 32].map((tt) => (
            <div key={tt} style={{ position: 'absolute', left: `${(tt/34)*100}%`, top: 5, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-3)', borderLeft: '1px solid var(--hairline-strong)', paddingLeft: 5 }}>
              0:{tt.toString().padStart(2,'0')}
            </div>
          ))}
          {Array.from({length: 35}).map((_, i) => (
            <div key={i} style={{ position: 'absolute', left: `${(i/34)*100}%`, bottom: 0, width: 1, height: i % 4 === 0 ? 7 : 3, background: i % 4 === 0 ? 'var(--ink-4)' : 'rgba(255,255,255,0.08)' }}></div>
          ))}
        </div>

        {/* rows */}
        <div style={{ position: 'absolute', top: 24, left: 0, right: 0, bottom: 0, padding: '8px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* captions */}
          <div style={{ height: 22, position: 'relative', padding: '0 6px' }}>
            {TIMELINE_CLIPS.captions.map((cc, i) => (
              <div key={i} style={{
                position: 'absolute',
                left: `calc(${cc.x}% + 6px)`,
                width: `calc(${cc.w}% - 4px)`,
                height: '100%',
                background: 'rgba(255,107,61,0.10)',
                border: '1px solid rgba(255,107,61,0.25)',
                borderLeft: '2px solid var(--accent)',
                borderRadius: 5,
                padding: '0 8px',
                display: 'flex', alignItems: 'center',
                fontSize: 11, color: '#ffb195',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                fontStyle: 'italic'
              }}>{cc.t}</div>
            ))}
          </div>

          {/* v1 video — selected clip glows */}
          <div style={{ height: 46, position: 'relative', padding: '0 6px' }}>
            {TIMELINE_CLIPS.v1.map((cc, i) => (
              <div key={i} style={{
                position: 'absolute',
                left: `calc(${cc.x}% + 6px)`,
                width: `calc(${cc.w}% - 4px)`,
                height: '100%',
                borderRadius: 7,
                overflow: 'hidden',
                boxShadow: i === 1 ? '0 0 0 1.5px var(--accent), 0 0 24px rgba(255,107,61,0.35), 0 0 48px rgba(139,92,246,0.18)' : '0 0 0 1px rgba(255,255,255,0.10)',
              }}>
                <Still variant={cc.variant} tc={null} grain={false} style={{ width: '100%', height: '100%', borderRadius: 0 }} />
                <div style={{ position: 'absolute', bottom: 3, left: 7, color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 9, textShadow: '0 1px 1px rgba(0,0,0,0.5)' }}>{cc.label}</div>
              </div>
            ))}
          </div>

          {/* v2 overlays */}
          <div style={{ height: 20, position: 'relative', padding: '0 6px' }}>
            {TIMELINE_CLIPS.v2.map((cc, i) => (
              <div key={i} style={{
                position: 'absolute',
                left: `calc(${cc.x}% + 6px)`,
                width: `calc(${cc.w}% - 4px)`,
                height: '100%',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--hairline-strong)',
                borderRadius: 5,
                padding: '0 8px',
                display: 'flex', alignItems: 'center', gap: 5,
                fontSize: 10.5, color: 'var(--ink-2)',
              }}>
                <Icon name="layer" size={10} stroke="var(--ink-3)"/>
                {cc.t}
              </div>
            ))}
          </div>

          {/* music */}
          <div style={{ height: 32, position: 'relative', padding: '0 6px' }}>
            <div style={{ position: 'absolute', left: 6, right: 6, top: 0, bottom: 0, background: 'linear-gradient(180deg, rgba(255,107,61,0.06), rgba(139,92,246,0.06))', border: '1px solid rgba(255,107,61,0.18)', borderRadius: 5, padding: '0 10px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Icon name="music" size={12} stroke="var(--accent)" />
              <span className="rl-mono" style={{ textTransform: 'none', fontSize: 10, color: 'var(--ink)' }}>sunny porch <span style={{ color: 'var(--ink-3)' }}>· breakwood · 88 bpm</span></span>
              <svg width="100%" height="20" viewBox="0 0 600 20" preserveAspectRatio="none" style={{ flex: 1 }}>
                <path d={`${Array.from({length: 80}).map((_, i) => {
                  const x = i * 7.5;
                  const a = 2 + Math.abs(Math.sin(i*0.7) * 7 + Math.sin(i*0.3) * 2);
                  return `M${x},${10-a} L${x},${10+a}`;
                }).join(' ')}`} stroke="url(#ai-grad-line)" strokeWidth="1" strokeLinecap="round" opacity="0.7"/>
              </svg>
            </div>
          </div>

          {/* sfx */}
          <div style={{ height: 20, position: 'relative', padding: '0 6px' }}>
            {TIMELINE_CLIPS.sfx.map((cc, i) => (
              <div key={i} style={{
                position: 'absolute',
                left: `calc(${cc.x}% + 6px)`,
                width: `calc(${cc.w}% - 4px)`,
                height: '100%',
                background: 'transparent',
                border: '1px dashed var(--hairline-strong)',
                borderRadius: 5,
                padding: '0 8px',
                display: 'flex', alignItems: 'center',
                fontSize: 10, color: 'var(--ink-3)',
              }}>♪ {cc.t}</div>
            ))}
          </div>
        </div>

        {/* playhead */}
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: '36%', width: 1, background: 'linear-gradient(180deg, var(--accent), rgba(255,107,61,0.4))', boxShadow: '0 0 12px rgba(255,107,61,0.6)', pointerEvents: 'none', zIndex: 4 }}>
          <div style={{ position: 'absolute', top: -3, left: -6, width: 13, height: 13, background: 'var(--accent)', borderRadius: 3, transform: 'rotate(45deg)', boxShadow: '0 0 12px rgba(255,107,61,0.7)' }}></div>
          <div style={{ position: 'absolute', top: 10, left: -22, fontFamily: 'var(--font-mono)', fontSize: 10, color: '#fff', background: 'var(--accent)', padding: '1px 6px', borderRadius: 4, whiteSpace: 'nowrap' }}>0:12.4</div>
        </div>
      </div>

      {/* track header labels (overlay) */}
      <div style={{ position: 'absolute', top: 24, left: 0, bottom: 0, width: 130, padding: '8px 0', display: 'flex', flexDirection: 'column', gap: 4, pointerEvents: 'none' }}>
        {[
          { name: 'captions', icon: 'caption', h: 22, n: 5 },
          { name: 'v1', icon: 'film', h: 46, n: 4 },
          { name: 'v2', icon: 'layer', h: 20, n: 2 },
          { name: 'music', icon: 'music', h: 32, n: 1 },
          { name: 'sfx', icon: 'volume', h: 20, n: 2 },
        ].map((r, i) => (
          <div key={r.name} style={{ height: r.h, display: 'flex', alignItems: 'center', padding: '0 14px', gap: 8 }}>
            <Icon name={r.icon} size={12} stroke="var(--ink-3)"/>
            <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--ink-2)', flex: 1 }}>{r.name}</span>
            <span className="rl-mono" style={{ textTransform: 'none', fontSize: 9, color: 'var(--ink-4)' }}>{r.n}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ── AI Command Bar — signature ──────────────────────────────────
const AIBar = ({ query = 'remove silences and cut to the beat', height = 64 }) => (
  <div style={{ height, background: 'rgba(10,11,14,0.7)', backdropFilter: 'blur(24px)', borderTop: '1px solid var(--hairline)', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 14, position: 'relative', overflow: 'hidden' }}>
    {/* gradient wash behind the bar */}
    <div style={{ position: 'absolute', inset: 0, background: 'var(--ai-grad-soft)', opacity: 0.7 }}></div>
    {/* thin gradient line on top */}
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'var(--ai-grad)', opacity: 0.6 }}></div>

    <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
      <AISpark size={16}/>
      <span style={{ background: 'var(--ai-grad)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontWeight: 500, fontSize: 13, letterSpacing: '-0.005em' }}>ask reel</span>
    </div>

    <div style={{ flex: 1, height: 40, padding: '0 16px', display: 'flex', alignItems: 'center', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,107,61,0.30)', boxShadow: '0 0 24px rgba(255,107,61,0.15) inset', position: 'relative' }}>
      <span style={{ fontSize: 14, color: 'var(--ink)' }}>{query}</span>
      <span className="rl-caret" style={{ marginLeft: 4 }}></span>
      <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
        <Kbd>⌘</Kbd><Kbd>K</Kbd>
      </span>
    </div>

    <div style={{ display: 'flex', gap: 6, position: 'relative' }}>
      {['remove silences','cut to beat','caption pop','b-roll','make it 30s'].map(t => (
        <div key={t} className="rl-chip" style={{ background: 'rgba(20,22,26,0.6)', backdropFilter: 'blur(8px)' }}>{t}</div>
      ))}
    </div>
    <button className="rl-btn rl-btn--ai" style={{ position: 'relative' }}>run</button>
  </div>
);

// ── FULL EDITOR ─────────────────────────────────────────────────
const Editor = () => (
  <Frame width={1440} height={900}>
    <TopBar />
    <div style={{ display: 'flex', height: 900 - 56 - 250 - 64 }}>
      <LeftPanel />
      <CenterPreview />
      <RightPanel />
    </div>
    <Timeline />
    <AIBar />
  </Frame>
);

Object.assign(window, { Editor, LeftPanel, CenterPreview, RightPanel, Timeline, AIBar, TIMELINE_CLIPS });
