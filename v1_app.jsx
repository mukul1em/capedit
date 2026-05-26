// v2-app.jsx — assembles v2 designs onto canvas + theme tweaks

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "accent": "#ff6b3d",
    "gradient": "warm",
    "showAurora": true
  }/*EDITMODE-END*/;
  
  // Gradient presets — the iridescent AI gradient is the design's signature
  const GRADIENTS = {
    warm:    'linear-gradient(135deg, #ff6b3d 0%, #f04d9c 35%, #8b5cf6 70%, #5b8def 100%)',
    cool:    'linear-gradient(135deg, #5b8def 0%, #8b5cf6 35%, #f04d9c 70%, #ff6b3d 100%)',
    violet:  'linear-gradient(135deg, #c44dd0 0%, #8b5cf6 50%, #5b8def 100%)',
    citrus:  'linear-gradient(135deg, #ffd93d 0%, #ff6b3d 50%, #f04d9c 100%)',
    ocean:   'linear-gradient(135deg, #06b6d4 0%, #5b8def 50%, #8b5cf6 100%)',
  };
  
  const GRAD_SOFT = {
    warm:   'linear-gradient(135deg, rgba(255,107,61,0.20) 0%, rgba(240,77,156,0.16) 40%, rgba(139,92,246,0.16) 75%, rgba(91,138,239,0.16) 100%)',
    cool:   'linear-gradient(135deg, rgba(91,138,239,0.20) 0%, rgba(139,92,246,0.16) 40%, rgba(240,77,156,0.16) 75%, rgba(255,107,61,0.16) 100%)',
    violet: 'linear-gradient(135deg, rgba(196,77,208,0.20) 0%, rgba(139,92,246,0.16) 50%, rgba(91,138,239,0.16) 100%)',
    citrus: 'linear-gradient(135deg, rgba(255,217,61,0.20) 0%, rgba(255,107,61,0.16) 50%, rgba(240,77,156,0.16) 100%)',
    ocean:  'linear-gradient(135deg, rgba(6,182,212,0.20) 0%, rgba(91,138,239,0.16) 50%, rgba(139,92,246,0.16) 100%)',
  };
  
  function App() {
    const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  
    React.useEffect(() => {
      const root = document.documentElement;
      root.style.setProperty('--accent', t.accent);
      root.style.setProperty('--accent-soft', t.accent + '1F');
      root.style.setProperty('--accent-soft-2', t.accent + '38');
      root.style.setProperty('--ai-grad', GRADIENTS[t.gradient] || GRADIENTS.warm);
      root.style.setProperty('--ai-grad-soft', GRAD_SOFT[t.gradient] || GRAD_SOFT.warm);
      document.body.dataset.aurora = t.showAurora ? '1' : '0';
    }, [t]);
  
    return (
      <React.Fragment>
        <style>{`
          body[data-aurora="0"] .design-canvas { background: #0a0b0e !important; }
          body[data-aurora="0"] .design-canvas::after { opacity: 0.5; }
        `}</style>
  
        <DesignCanvas>
          <DCSection id="brief" title="Reel · Studio"
            subtitle="A modern, AI-forward direction. Dark canvas · iridescent accent · glass surfaces · numeric credibility.">
            <DCArtboard id="cover" label="brief" width={700} height={900}>
              <Frame width={700} height={900} padding={48}>
                {/* aurora wash */}
                <div style={{ position: 'absolute', top: -100, right: -100, width: 500, height: 500, borderRadius: '50%', background: 'var(--ai-grad)', opacity: 0.18, filter: 'blur(80px)' }}></div>
                <div style={{ position: 'relative' }}>
                  <div className="rl-eyebrow">v2 · may 2026</div>
                  <Logo size={28} />
                  <div className="rl-h1" style={{ fontSize: 84, marginTop: 36, lineHeight: 0.92, letterSpacing: '-0.045em' }}>
                    the <span style={{ background: 'var(--ai-grad)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>AI</span><br/>
                    cutting<br/>
                    room.
                  </div>
                  <div style={{ marginTop: 28, fontSize: 16, color: 'var(--ink-2)', maxWidth: 460, lineHeight: 1.55 }}>
                    a calm web editor for short-form. multi-track power without the wall of buttons. <span className="rl-serif" style={{ color: 'var(--ink)' }}>ask in plain english.</span>
                  </div>
  
                  <div style={{ marginTop: 44 }}>
                    <div className="rl-eyebrow" style={{ marginBottom: 12 }}>system</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                      <div>
                        <div className="rl-mono" style={{ textTransform: 'none' }}>palette</div>
                        <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
                          <Swatch c="#0a0b0e" t="paper"/>
                          <Swatch c="#14161a" t="raised"/>
                          <Swatch c="#1c1f24" t="elev"/>
                          <Swatch c="#f5f5f7" t="ink"/>
                          <Swatch c="var(--accent)" t="accent"/>
                        </div>
                        <div style={{ marginTop: 14, height: 36, borderRadius: 10, background: 'var(--ai-grad)', boxShadow: 'var(--ai-glow-sm)' }}></div>
                        <div className="rl-mono" style={{ marginTop: 6, textTransform: 'none' }}>ai · iridescent</div>
                      </div>
                      <div>
                        <div className="rl-mono" style={{ textTransform: 'none' }}>type</div>
                        <div className="rl-h2" style={{ fontSize: 28, marginTop: 8 }}>Geist 600</div>
                        <div className="rl-serif" style={{ fontSize: 24, color: 'var(--ink-2)' }}>Instrument Serif italic</div>
                        <div style={{ fontSize: 14, marginTop: 4, color: 'var(--ink)' }}>Geist 400 · Aa Bb 0123</div>
                        <div className="rl-mono" style={{ marginTop: 2, textTransform: 'none' }}>Geist Mono · 10.5px</div>
                      </div>
                    </div>
                  </div>
  
                  <div style={{ marginTop: 36 }}>
                    <div className="rl-eyebrow" style={{ marginBottom: 12 }}>signature moves</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {[
                        ['01', 'iridescent gradient', 'used surgically on AI surfaces — ask bar, suggestions, primary CTAs'],
                        ['02', 'glass panels', 'backdrop blur + 1px inner edge — premium without being heavy'],
                        ['03', 'numeric data badges', '"−11.2s · 23 cuts · 88 bpm" — the credibility language of AI tools'],
                        ['04', 'glow over borders', 'selection feels alive, not boxed in'],
                      ].map(([n, t, d]) => (
                        <div key={n} style={{ display: 'flex', gap: 16, alignItems: 'baseline' }}>
                          <span className="rl-num" style={{ color: 'var(--ink-3)', fontSize: 12 }}>{n}</span>
                          <div>
                            <span style={{ fontWeight: 500 }}>{t}</span>
                            <span className="rl-serif" style={{ color: 'var(--ink-3)', marginLeft: 8 }}>— {d}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Frame>
            </DCArtboard>
  
            <DCArtboard id="components" label="key components" width={820} height={900}>
              <Frame width={820} height={900} padding={48}>
                <div className="rl-eyebrow">components</div>
                <div className="rl-h1" style={{ fontSize: 44, marginTop: 8 }}>the vocabulary</div>
  
                <div style={{ marginTop: 36, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div className="rl-card" style={{ padding: 22 }}>
                    <div className="rl-eyebrow">buttons</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                      <button className="rl-btn">default</button>
                      <button className="rl-btn rl-btn--ghost">ghost</button>
                      <button className="rl-btn rl-btn--ink">ink</button>
                      <button className="rl-btn rl-btn--ai">ai · primary</button>
                    </div>
                  </div>
                  <div className="rl-card" style={{ padding: 22 }}>
                    <div className="rl-eyebrow">chips</div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 14, flexWrap: 'wrap' }}>
                      <div className="rl-chip">default</div>
                      <div className="rl-chip rl-chip--active">active</div>
                      <div className="rl-chip rl-chip--ai">ai</div>
                      <div className="rl-chip rl-chip--live">live</div>
                    </div>
                  </div>
  
                  <div className="rl-ai-card rl-ai-card--glow" style={{ padding: 22 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AISpark size={14}/>
                      <span className="rl-eyebrow" style={{ color: 'var(--ink)' }}>ai card</span>
                    </div>
                    <div style={{ fontSize: 14, marginTop: 8 }}>this surface signals AI work. soft iridescent wash + optional glow.</div>
                    <button className="rl-btn rl-btn--sm rl-btn--ai" style={{ marginTop: 12 }}>apply</button>
                  </div>
  
                  <div className="rl-glass" style={{ padding: 22 }}>
                    <div className="rl-eyebrow">glass</div>
                    <div style={{ fontSize: 14, marginTop: 8 }}>floating panels, contextual menus, transports.</div>
                  </div>
  
                  <div className="rl-card" style={{ padding: 22 }}>
                    <div className="rl-eyebrow">data badges</div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
                      <DataBadge value="34.0s" label="duration" />
                      <DataBadge value="−11.2s" label="saved" accent/>
                      <DataBadge value="23" label="cuts" />
                    </div>
                  </div>
  
                  <div className="rl-card" style={{ padding: 22 }}>
                    <div className="rl-eyebrow">tracks & sliders</div>
                    <div className="rl-track" style={{ marginTop: 14 }}><i style={{ width: '60%' }}></i><b style={{ left: '60%' }}></b></div>
                    <div className="rl-track rl-track--ai" style={{ marginTop: 14 }}><i style={{ width: '40%' }}></i><b style={{ left: '40%' }}></b></div>
                  </div>
  
                  <div className="rl-card" style={{ padding: 22, gridColumn: '1 / -1' }}>
                    <div className="rl-eyebrow">cinematic stills</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginTop: 14 }}>
                      {STILL_VARIANTS.map((v,i) => (
                        <Still key={i} variant={v} tc={null} style={{ aspectRatio: '1', borderRadius: 8 }} grain={false}/>
                      ))}
                    </div>
                    <div className="rl-mono" style={{ marginTop: 8, textTransform: 'none' }}>cream · sage · cool · rose · coal · violet · amber</div>
                  </div>
                </div>
              </Frame>
            </DCArtboard>
          </DCSection>
  
          <DCSection id="editor" title="The editor"
            subtitle="Where 95% of time gets spent. Dark canvas · iridescent AI bar · glass transport · glowing playhead.">
            <DCArtboard id="editor-hero" label="editor · classic 3-pane" width={1440} height={900}>
              <Editor />
            </DCArtboard>
          </DCSection>
  
          <DCSection id="entry" title="Getting in" subtitle="Home → Import">
            <DCArtboard id="home" label="home · dashboard" width={1440} height={900}><Home /></DCArtboard>
            <DCArtboard id="import" label="import · media bin" width={1440} height={900}><Import /></DCArtboard>
          </DCSection>
  
          <DCSection id="craft" title="Making the cut" subtitle="AI · effects · captions · audio">
            <DCArtboard id="ai" label="ai assist (focused)" width={1440} height={900}><AIAssist /></DCArtboard>
            <DCArtboard id="effects" label="effects + transitions" width={1440} height={900}><Effects /></DCArtboard>
            <DCArtboard id="captions" label="captions · transcript-as-timeline" width={1440} height={900}><Captions /></DCArtboard>
            <DCArtboard id="audio" label="audio · music" width={1440} height={900}><Audio /></DCArtboard>
          </DCSection>
  
          <DCSection id="ship" title="Shipping it" subtitle="Export + mobile companion">
            <DCArtboard id="export" label="export · share" width={1440} height={900}><Export /></DCArtboard>
            <DCArtboard id="mobile" label="mobile companion" width={450} height={920}><Mobile /></DCArtboard>
          </DCSection>
        </DesignCanvas>
  
        <TweaksPanel title="Tweaks">
          <TweakSection label="AI gradient" />
          <TweakSelect label="Mood" value={t.gradient}
            options={['warm','cool','violet','citrus','ocean']}
            onChange={(v) => setTweak('gradient', v)} />
          <TweakColor label="Accent" value={t.accent}
            options={['#ff6b3d','#f04d9c','#8b5cf6','#5b8def','#06b6d4']}
            onChange={(v) => setTweak('accent', v)} />
          <TweakSection label="Canvas" />
          <TweakToggle label="Aurora mesh" value={t.showAurora}
            onChange={(v) => setTweak('showAurora', v)} />
        </TweaksPanel>
      </React.Fragment>
    );
  }
  
  function Swatch({ c, t }) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: c, border: '1px solid var(--hairline-strong)' }}></div>
        <div className="rl-mono" style={{ textTransform: 'none', fontSize: 9 }}>{t}</div>
      </div>
    );
  }
  
  ReactDOM.createRoot(document.getElementById('root')).render(<App />);
  