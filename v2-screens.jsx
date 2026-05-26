// v2-screens.jsx — dark/AI versions of supporting screens

// ── HOME ───────────────────────────────────────────────────────
const Home = () => (
    <Frame width={1440} height={900}>
      {/* subtle aurora behind */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(900px 600px at 75% 0%, rgba(139,92,246,0.07), transparent 60%), radial-gradient(700px 500px at 0% 100%, rgba(255,107,61,0.06), transparent 60%)' }}></div>
      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', height: '100%', position: 'relative' }}>
        <SideNav active="home" />
        <div style={{ padding: '36px 48px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
            <div>
              <div className="rl-eyebrow" style={{ marginBottom: 10 }}>friday · may 23</div>
              <div className="rl-h1" style={{ fontSize: 56 }}>
                good evening, <span className="rl-serif" style={{ background: 'var(--ai-grad)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontStyle: 'italic' }}>sam</span>
              </div>
              <div style={{ fontSize: 15, color: 'var(--ink-2)', marginTop: 8 }}>two projects open. ready when you are.</div>
            </div>
            <div className="rl-input" style={{ width: 340, height: 38 }}>
              <Icon name="mag" size={14} stroke="var(--ink-3)" />
              <span style={{ color: 'var(--ink-3)', fontSize: 13 }}>search everything</span>
              <span style={{ marginLeft: 'auto' }}><Kbd>⌘ K</Kbd></span>
            </div>
          </div>
  
          {/* hero entry cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr', gap: 14, marginBottom: 36 }}>
            {/* HERO AI ENTRY */}
            <div className="rl-ai-card rl-ai-card--glow" style={{ padding: 26, position: 'relative', minHeight: 220, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: -40, right: -40, width: 220, height: 220, borderRadius: '50%', background: 'var(--ai-grad)', opacity: 0.18, filter: 'blur(40px)' }}></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <AISpark size={14}/>
                <span className="rl-eyebrow" style={{ color: 'var(--ink-2)' }}>start with reel</span>
              </div>
              <div className="rl-h1" style={{ fontSize: 32, marginTop: 12, lineHeight: 1.05 }}>
                drop a clip <span className="rl-serif" style={{ color: 'var(--ink-3)' }}>or</span><br/>describe your idea
              </div>
              <div className="rl-card-2" style={{ marginTop: 18, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <Icon name="plus" size={14} stroke="var(--ink-3)"/>
                <span style={{ color: 'var(--ink-2)', fontSize: 13.5 }}>"a 30s recipe reel from these 6 clips, upbeat, with captions…"</span>
                <span style={{ marginLeft: 'auto' }} className="rl-caret"></span>
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
                <div className="rl-chip"><Icon name="film" size={11} stroke="var(--ink-2)"/> upload</div>
                <div className="rl-chip"><Icon name="phone" size={11} stroke="var(--ink-2)"/> from phone</div>
                <div className="rl-chip"><Icon name="globe" size={11} stroke="var(--ink-2)"/> paste link</div>
                <div className="rl-chip"><Icon name="mic" size={11} stroke="var(--ink-2)"/> record now</div>
              </div>
            </div>
  
            {/* AUTO-EDIT */}
            <div className="rl-card" style={{ padding: 22, minHeight: 220, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', bottom: -20, right: -20, width: 120, height: 120, borderRadius: '50%', background: 'radial-gradient(circle, rgba(91,138,239,0.15), transparent 70%)' }}></div>
              <Icon name="bolt" size={20} stroke="var(--blue)" />
              <div className="rl-h2" style={{ fontSize: 22, marginTop: 12, lineHeight: 1.1 }}>auto-edit my<br/>footage</div>
              <div style={{ color: 'var(--ink-2)', fontSize: 13, marginTop: 8 }}>upload a batch. reel cuts, captions, and times it for you.</div>
              <div style={{ marginTop: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="rl-mono" style={{ textTransform: 'none' }}>~ 90 seconds</span>
                <Icon name="chev-r" size={12} stroke="var(--ink-3)"/>
              </div>
            </div>
  
            {/* TEMPLATES */}
            <div className="rl-card" style={{ padding: 22, minHeight: 220, display: 'flex', flexDirection: 'column' }}>
              <Icon name="grid" size={20} stroke="var(--ink-2)" />
              <div className="rl-h2" style={{ fontSize: 22, marginTop: 12, lineHeight: 1.1 }}>from a<br/>template</div>
              <div style={{ color: 'var(--ink-2)', fontSize: 13, marginTop: 8 }}>recipe · day-in-life · tour · tutorial · trend</div>
              <div style={{ marginTop: 'auto', display: 'flex', gap: 5 }}>
                {['rl-still--cream','rl-still--sage','rl-still--cool','rl-still--rose'].map((v, i) => (
                  <Still key={i} variant={v} tc={null} style={{ width: 32, height: 48, borderRadius: 5 }} grain={false}/>
                ))}
                <div style={{ width: 32, height: 48, borderRadius: 5, border: '1px dashed var(--hairline-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-3)', fontSize: 10 }}>+12</div>
              </div>
            </div>
          </div>
  
          {/* recent */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
            <div className="rl-h2" style={{ fontSize: 22 }}>recent <span className="rl-serif" style={{ color: 'var(--ink-3)' }}>· last 7 days</span></div>
            <div style={{ display: 'flex', gap: 6 }}>
              <div className="rl-chip rl-chip--active">all</div>
              <div className="rl-chip">tiktok</div>
              <div className="rl-chip">reels</div>
              <div className="rl-chip">shorts</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14 }}>
            {[
              { t: 'morning routine — v3', m: 'edited 2h ago', d: '0:42', v: 'rl-still--cream', ai: true },
              { t: 'sunday pasta',          m: 'yesterday',    d: '1:18', v: 'rl-still--rose' },
              { t: 'gym · day 12',          m: 'tue',          d: '0:28', v: 'rl-still--cool', ai: true },
              { t: 'apartment tour',        m: 'last week',    d: '2:04', v: 'rl-still--sage' },
              { t: 'café date',             m: 'last week',    d: '0:51', v: 'rl-still--violet' },
            ].map((p, i) => (
              <div key={i} className="rl-card" style={{ overflow: 'hidden', cursor: 'default', position: 'relative' }}>
                <Still variant={p.v} tc={null} style={{ aspectRatio: '9/16', height: 200, width: '100%', borderRadius: 0 }} badge={p.d} grain={false}/>
                {p.ai && <div style={{ position: 'absolute', top: 8, left: 8, padding: '3px 8px', borderRadius: 99, background: 'rgba(10,11,14,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', gap: 4, border: '1px solid rgba(255,107,61,0.3)' }}>
                  <AISpark size={10}/>
                  <span className="rl-mono" style={{ color: '#fff', textTransform: 'none', fontSize: 9 }}>ai cut</span>
                </div>}
                <div style={{ padding: '12px 14px' }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>{p.t}</div>
                  <div className="rl-mono" style={{ marginTop: 2, textTransform: 'none' }}>{p.m}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  );
  
  // ── IMPORT ─────────────────────────────────────────────────────
  const Import = () => (
    <Frame width={1440} height={900}>
      <TopBar project="morning routine — v3 · import" right={(
        <React.Fragment>
          <button className="rl-btn rl-btn--ghost">cancel</button>
          <button className="rl-btn rl-btn--ai"><Icon name="plus" size={13} stroke="#fff"/> add 12 to timeline</button>
        </React.Fragment>
      )} />
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', height: 900 - 56 }}>
        <div style={{ borderRight: '1px solid var(--hairline)', padding: 18, display: 'flex', flexDirection: 'column', gap: 4, background: 'rgba(10,11,14,0.3)' }}>
          <div className="rl-eyebrow" style={{ marginBottom: 12 }}>sources</div>
          {[
            ['this device','film', true],
            ['record screen','mac', false],
            ['record cam','mic', false],
            ['from phone','phone', false],
            ['cloud · drive','cloud', false],
            ['stock library','globe', false],
          ].map(([t, icon, a]) => (
            <div key={t} className={'rl-nav' + (a ? ' rl-nav--active' : '')}>
              <Icon name={icon} size={14} stroke="currentColor"/>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{t}</span>
              {t === 'from phone' && <span className="rl-chip" style={{ marginLeft: 'auto', height: 18, padding: '0 7px', fontSize: 9 }}>QR</span>}
            </div>
          ))}
          <div style={{ flex: 1 }}></div>
          <div className="rl-ai-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon name="qr" size={12} stroke="var(--accent)"/>
              <span className="rl-eyebrow" style={{ color: 'var(--ink)' }}>send from phone</span>
            </div>
            <div style={{ fontSize: 12.5, marginTop: 6, color: 'var(--ink-2)' }}>scan to start uploading directly from your camera roll.</div>
            <div style={{ marginTop: 12, width: '100%', aspectRatio: '1/1', background: '#fff', borderRadius: 8, padding: 6, display: 'flex' }}>
              <div style={{ flex: 1, background: 'repeating-conic-gradient(#0a0b0e 0% 0.5%, transparent 0.5% 1%)', borderRadius: 4 }}></div>
            </div>
          </div>
        </div>
  
        <div style={{ padding: '32px 40px', overflow: 'hidden' }}>
          <SectionHeader
            eyebrow="this device · 23 files"
            title="import media"
            kicker="14 selected"
            right={(
              <div style={{ display: 'flex', gap: 6 }}>
                <div className="rl-chip rl-chip--active">all · 23</div>
                <div className="rl-chip">video · 14</div>
                <div className="rl-chip">photo · 5</div>
                <div className="rl-chip">audio · 4</div>
              </div>
            )}
          />
  
          {/* drop zone — with AI auto-tagging promise */}
          <div style={{ borderRadius: 14, padding: 24, background: 'var(--sunken)', border: '1.5px dashed var(--hairline-strong)', display: 'flex', alignItems: 'center', gap: 20, marginBottom: 26, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'var(--ai-grad-soft)', opacity: 0.4 }}></div>
            <div style={{ position: 'relative', width: 64, height: 64, borderRadius: 99, background: 'var(--raised)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--hairline-strong)', boxShadow: 'var(--ai-glow-sm)' }}>
              <Icon name="plus" size={24} stroke="var(--ink)"/>
            </div>
            <div style={{ flex: 1, position: 'relative' }}>
              <div className="rl-h2" style={{ fontSize: 24 }}>drop files here</div>
              <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ink-2)', fontSize: 13 }}>
                <AISpark size={11}/>
                <span>auto-tagged as you upload — scenes, speakers, b-roll</span>
              </div>
              <div className="rl-mono" style={{ marginTop: 6, textTransform: 'none' }}>mp4 · mov · jpg · png · mp3 · wav  ·  up to 2 gb per file</div>
            </div>
            <button className="rl-btn" style={{ position: 'relative' }}>browse files</button>
          </div>
  
          {/* imported grid */}
          <div className="rl-eyebrow" style={{ marginBottom: 12 }}>imported today</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12 }}>
            {Array.from({length: 12}).map((_, i) => (
              <div key={i} className="rl-card" style={{ overflow: 'hidden', cursor: 'default', position: 'relative', boxShadow: i < 4 ? 'var(--ai-glow-sm)' : undefined, borderColor: i < 4 ? 'rgba(255,107,61,0.4)' : 'var(--hairline)' }}>
                <Still variant={stillFor(i)} tc={null} style={{ aspectRatio: '1', borderRadius: 0 }} grain={false}/>
                <div style={{ position: 'absolute', top: 8, left: 8, width: 18, height: 18, borderRadius: 5, background: i < 4 ? 'var(--accent)' : 'rgba(10,11,14,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: i < 4 ? '0 0 10px rgba(255,107,61,0.5)' : '0 0 0 1px var(--hairline-strong)' }}>
                  {i < 4 && <Icon name="check" size={11} stroke="#fff" strokeWidth={2.5}/>}
                </div>
                {/* AI tag chip */}
                <div style={{ position: 'absolute', top: 8, right: 8, padding: '2px 7px', borderRadius: 99, background: 'rgba(10,11,14,0.7)', backdropFilter: 'blur(8px)', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink)' }}>{['talking','b-roll','wide','cu','b-roll','talking','wide','b-roll','reaction','talking','wide','cu'][i]}</div>
                <div style={{ padding: '8px 10px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 11.5, color: 'var(--ink)' }}>IMG_0{142+i}</span>
                  <span className="rl-mono" style={{ textTransform: 'none', fontSize: 10 }}>{i < 8 ? `0:${(8+i*2).toString().padStart(2,'0')}` : '—'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  );
  
  // ── AI ASSIST PANEL ─────────────────────────────────────────────
  const AIAssist = () => (
    <Frame width={1440} height={900}>
      <TopBar />
      {/* faded editor underneath */}
      <div style={{ position: 'absolute', inset: '56px 0 0 0', opacity: 0.30, pointerEvents: 'none' }}>
        <div style={{ display: 'flex', height: 900 - 56 - 250 - 64 }}>
          <LeftPanel />
          <CenterPreview />
          <RightPanel />
        </div>
        <Timeline />
        <AIBar />
      </div>
      {/* scrim with aurora */}
      <div style={{ position: 'absolute', inset: '56px 0 0 0', background: 'radial-gradient(800px 600px at 80% 30%, rgba(139,92,246,0.10), transparent 60%), rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}></div>
  
      {/* panel */}
      <div className="rl-glass" style={{ position: 'absolute', top: 88, right: 36, width: 500, boxShadow: 'var(--shadow-lg), var(--ai-glow-md)', overflow: 'hidden' }}>
        {/* top gradient stripe */}
        <div style={{ height: 2, background: 'var(--ai-grad)' }}></div>
        <div style={{ padding: 22, borderBottom: '1px solid var(--hairline)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <AISpark size={18}/>
          <div className="rl-h2" style={{ fontSize: 22 }}>ask reel</div>
          <span className="rl-chip rl-chip--live">listening</span>
          <div style={{ flex: 1 }}></div>
          <Kbd>esc</Kbd>
        </div>
        <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* prompt */}
          <div style={{ padding: 16, borderRadius: 12, background: 'rgba(255,107,61,0.10)', border: '1px solid rgba(255,107,61,0.35)', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 0 32px rgba(255,107,61,0.10) inset' }}>
            <span style={{ fontSize: 15, color: 'var(--ink)' }}>cut to the beat and remove silences over <span className="rl-num" style={{ fontWeight: 500 }}>0.4s</span></span>
            <span className="rl-caret" style={{ marginLeft: 'auto' }}></span>
            <button className="rl-btn rl-btn--sm rl-btn--ai">run</button>
          </div>
  
          {/* metric strip */}
          <div style={{ display: 'flex', gap: 8 }}>
            <DataBadge value="34.0s" label="current" />
            <DataBadge value="−11.2s" label="est. saved" accent/>
            <DataBadge value="23" label="cuts proposed" />
            <DataBadge value="88 bpm" label="beat sync" />
          </div>
  
          <div>
            <div className="rl-eyebrow" style={{ marginBottom: 8 }}>try</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {['remove silences','cut to beat','caption pop','b-roll where i\'m talking','make it 30s','clean my audio','tiktok ready','translate to spanish'].map(t => (
                <div key={t} className="rl-chip" style={{ height: 28, padding: '0 12px' }}>{t}</div>
              ))}
            </div>
          </div>
  
          <div>
            <div className="rl-eyebrow" style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>history <span style={{ textTransform: 'none', color: 'var(--ink-3)' }}>3 changes</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { t: 'added captions to all clips', m: '23 lines · 2 min ago' },
                { t: 'removed 4 silences', m: 'saved 11.2s · 5 min ago' },
                { t: 'color-matched A-roll', m: '3 clips · 8 min ago' },
              ].map((h, i) => (
                <div key={i} className="rl-card-2" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 18, height: 18, borderRadius: 99, background: 'rgba(74,222,128,0.15)', border: '1px solid rgba(74,222,128,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="check" size={10} stroke="var(--success)" strokeWidth={2}/>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13 }}>{h.t}</div>
                    <div className="rl-mono" style={{ textTransform: 'none', fontSize: 10 }}>{h.m}</div>
                  </div>
                  <button className="rl-btn rl-btn--sm rl-btn--ghost">undo</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
  
  // ── EFFECTS ────────────────────────────────────────────────────
  const Effects = () => (
    <Frame width={1440} height={900}>
      <TopBar project="morning routine — v3 · effects" />
      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr 340px', height: 900 - 56 }}>
        <div style={{ borderRight: '1px solid var(--hairline)', padding: 18, display: 'flex', flexDirection: 'column', gap: 4, background: 'rgba(10,11,14,0.3)' }}>
          <div className="rl-eyebrow" style={{ marginBottom: 12 }}>category</div>
          {[
            ['transitions', 'wand', true],
            ['filters · look', 'image', false],
            ['motion', 'orbit', false],
            ['overlays', 'layer', false],
            ['glitch', 'bolt', false],
            ['light leaks', 'spark-line', false],
            ['favorites', 'star', false],
          ].map(([t, ic, a]) => (
            <div key={t} className={'rl-nav' + (a ? ' rl-nav--active' : '')}>
              <Icon name={ic} size={13} stroke="currentColor"/>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{t}</span>
            </div>
          ))}
          <div style={{ flex: 1 }}></div>
          <div className="rl-ai-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <AISpark size={12}/>
              <span className="rl-eyebrow" style={{ color: 'var(--ink)' }}>match my vibe</span>
            </div>
            <div style={{ fontSize: 12.5, marginTop: 6, color: 'var(--ink-2)' }}>describe a feel, get a curated set.</div>
            <button className="rl-btn rl-btn--sm rl-btn--ai" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}>describe</button>
          </div>
        </div>
  
        <div style={{ padding: '32px 32px', overflow: 'hidden' }}>
          <SectionHeader
            eyebrow="effects · 84 available"
            title="transitions"
            right={(
              <div className="rl-input" style={{ width: 260, height: 36 }}>
                <Icon name="mag" size={14} stroke="var(--ink-3)"/>
                <span style={{ color: 'var(--ink-3)' }}>search effects</span>
              </div>
            )}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              ['fade', 'fade out', false, false],
              ['dip',  'dip to black', false, false],
              ['whip', 'whip pan', false, false],
              ['zoom', 'zoom punch', true, true],
              ['glitch','glitch', false, true],
              ['spin', 'spin', false, false],
              ['slide','slide left', false, false],
              ['slide','slide right', false, false],
              ['blur', 'blur', false, false],
              ['flash','flash', false, false],
              ['warp', 'warp', false, true],
              ['smear','smear', false, false],
            ].map(([kind, t, a, isPro], i) => (
              <div key={i} className="rl-card" style={{ overflow: 'hidden', boxShadow: a ? 'var(--ai-glow-sm), 0 0 0 1.5px var(--accent)' : undefined, position: 'relative' }}>
                <div style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', height: 120 }}>
                    <Still variant={stillFor(i)} tc={null} style={{ flex: 1, borderRadius: 0 }} grain={false}/>
                    <div style={{ width: 24, background: kind === 'fade' ? 'linear-gradient(to right, transparent, #000)' : kind === 'glitch' ? 'repeating-linear-gradient(90deg, #ff6b3d 0 2px, #8b5cf6 2px 4px, #1c1f24 4px 6px)' : 'var(--sunken)' }}></div>
                    <Still variant={stillFor(i+3)} tc={null} style={{ flex: 1, borderRadius: 0 }} grain={false}/>
                  </div>
                  {a && <div style={{ position: 'absolute', top: 8, right: 8, padding: '3px 9px', borderRadius: 99, background: 'var(--ai-grad)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '.04em', boxShadow: 'var(--ai-glow-sm)' }}>APPLIED</div>}
                  {isPro && !a && <div style={{ position: 'absolute', top: 8, right: 8, padding: '3px 9px', borderRadius: 99, background: 'rgba(10,11,14,0.6)', backdropFilter: 'blur(8px)', color: 'var(--ink-2)', fontFamily: 'var(--font-mono)', fontSize: 9, border: '1px solid var(--hairline-strong)' }}>PRO</div>}
                </div>
                <div style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13.5, fontWeight: 500 }}>{t}</span>
                  <span className="rl-mono" style={{ textTransform: 'none', fontSize: 10 }}>0.4s</span>
                </div>
              </div>
            ))}
          </div>
        </div>
  
        <div style={{ borderLeft: '1px solid var(--hairline)', padding: 18, display: 'flex', flexDirection: 'column', gap: 16, background: 'rgba(10,11,14,0.4)' }}>
          <div className="rl-eyebrow">applied · zoom punch</div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Still variant="rl-still--rose" tc="0:14" style={{ width: 190, height: 338, borderRadius: 12, boxShadow: 'var(--ai-glow-sm), var(--shadow-md)' }} caption={<span className="rl-serif">"…the perfect"</span>}/>
          </div>
          <div className="rl-card-2" style={{ padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div className="rl-eyebrow">duration</div>
              <span className="rl-num" style={{ fontSize: 13, color: 'var(--ink)' }}>0.40s</span>
            </div>
            <div className="rl-track" style={{ marginTop: 12 }}>
              <i style={{ width: '32%' }}></i>
              <b style={{ left: '32%' }}></b>
            </div>
          </div>
          <div className="rl-card-2" style={{ padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div className="rl-eyebrow">intensity</div>
              <span className="rl-num" style={{ fontSize: 13, color: 'var(--ink)' }}>62%</span>
            </div>
            <div className="rl-track rl-track--ai" style={{ marginTop: 12 }}>
              <i style={{ width: '62%' }}></i>
              <b style={{ left: '62%' }}></b>
            </div>
          </div>
          <div className="rl-card-2" style={{ padding: 14 }}>
            <div className="rl-eyebrow">easing</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
              {['linear','ease','ease-in','ease-out','snap'].map((e,i) => (
                <div key={e} className={'rl-chip' + (i === 3 ? ' rl-chip--active' : '')}>{e}</div>
              ))}
            </div>
          </div>
          <button className="rl-btn rl-btn--ai rl-btn--lg" style={{ justifyContent: 'center', marginTop: 'auto' }}>apply to all 3 cuts</button>
          <button className="rl-btn rl-btn--ghost" style={{ justifyContent: 'center' }}>remove</button>
        </div>
      </div>
    </Frame>
  );
  
  // ── CAPTIONS ──────────────────────────────────────────────────
  const Captions = () => (
    <Frame width={1440} height={900}>
      <TopBar project="morning routine — v3 · captions" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', height: 900 - 56 }}>
        <div style={{ padding: '32px 48px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <SectionHeader
            eyebrow="captions · auto-generated · 99% confidence"
            title="edit the transcript"
            kicker="the video cuts with it"
            right={(
              <div style={{ display: 'flex', gap: 6 }}>
                <div className="rl-chip rl-chip--active">transcript</div>
                <div className="rl-chip">style</div>
                <div className="rl-chip">translate</div>
                <button className="rl-btn rl-btn--sm">export srt</button>
              </div>
            )}
          />
  
          {/* metric strip */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
            <DataBadge value="23" label="lines"/>
            <DataBadge value="247" label="words"/>
            <DataBadge value="00:34" label="duration"/>
            <DataBadge value="3" label="speakers" accent/>
            <DataBadge value="2.4s" label="dead air"/>
          </div>
  
          {/* transcript card */}
          <div className="rl-card" style={{ padding: 28, fontSize: 19, lineHeight: 1.75, flex: 1, overflow: 'hidden', position: 'relative' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', columnGap: 24, rowGap: 20 }}>
              <div className="rl-mono" style={{ paddingTop: 4 }}>00:00</div>
              <p style={{ margin: 0 }}>
                <span style={{ background: 'rgba(255,107,61,0.15)', borderRadius: 4, padding: '1px 4px', borderBottom: '1.5px solid var(--accent)' }}>good morning</span> <span style={{ color: 'var(--ink-3)' }}>—</span> today we're trying <span style={{ textDecoration: 'line-through', color: 'var(--ink-3)', background: 'rgba(255,255,255,0.04)', padding: '1px 4px', borderRadius: 3 }}>um, like</span> something a little different.
              </p>
  
              <div className="rl-mono" style={{ paddingTop: 4 }}>00:08</div>
              <p style={{ margin: 0 }}>
                i set up the camera in the kitchen <span style={{ background: 'var(--ai-grad-soft)', borderRadius: 4, padding: '1px 4px' }}>and i've got everything ready</span> so let's see.
              </p>
  
              <div className="rl-mono" style={{ paddingTop: 4 }}>00:18</div>
              <p style={{ margin: 0 }}>
                <span className="rl-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '2px 10px', borderRadius: 99, background: 'rgba(255,255,255,0.04)', color: 'var(--ink-3)', fontSize: 11, textTransform: 'none', border: '1px dashed var(--hairline-strong)' }}>
                  <AISpark size={9}/> silence · 2.4s · trim?
                </span> and that is how you make the <span style={{ background: 'var(--ai-grad)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontWeight: 600 }}>perfect weekday breakfast</span>.
              </p>
            </div>
  
            {/* contextual menu over struck text */}
            <div className="rl-glass" style={{ position: 'absolute', top: 70, left: 410, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 10, padding: 4, boxShadow: 'var(--shadow-md)' }}>
              <button className="rl-btn rl-btn--sm rl-btn--ghost"><Icon name="cut" size={12} stroke="currentColor"/> delete from video</button>
              <div style={{ width: 1, height: 16, background: 'var(--hairline)' }}></div>
              <button className="rl-btn rl-btn--sm rl-btn--ghost">keep audio</button>
              <button className="rl-btn rl-btn--sm rl-btn--ghost rl-iconbtn"><Icon name="x" size={11} stroke="currentColor"/></button>
            </div>
          </div>
  
          {/* mini timeline */}
          <div style={{ marginTop: 16 }}>
            <div className="rl-eyebrow" style={{ marginBottom: 10 }}>scroll-locked timeline</div>
            <div style={{ display: 'flex', gap: 3, height: 36, alignItems: 'stretch' }}>
              <Still variant="rl-still--cream" tc={null} style={{ flex: 16, borderRadius: 5 }} grain={false}/>
              <Still variant="rl-still--sage" tc={null} style={{ flex: 22, borderRadius: 5 }} grain={false}/>
              <div style={{ flex: 4, background: 'rgba(255,255,255,0.04)', border: '1px dashed var(--hairline-strong)', borderRadius: 5 }}></div>
              <Still variant="rl-still--rose" tc={null} style={{ flex: 14, borderRadius: 5 }} grain={false}/>
              <Still variant="rl-still--cool" tc={null} style={{ flex: 22, borderRadius: 5 }} grain={false}/>
            </div>
          </div>
        </div>
  
        <div style={{ borderLeft: '1px solid var(--hairline)', padding: 22, display: 'flex', flexDirection: 'column', gap: 16, background: 'rgba(10,11,14,0.4)' }}>
          <div className="rl-eyebrow">style preview</div>
          <div style={{ alignSelf: 'center' }}>
            <Still variant="rl-still--cream" tc="0:18" style={{ aspectRatio: '9/16', height: 340, borderRadius: 14, boxShadow: 'var(--shadow-md)' }}
              caption={<span><span className="rl-serif" style={{ display: 'block' }}>the perfect</span><b style={{ background: 'var(--ai-grad)', padding: '4px 12px', borderRadius: 6, fontSize: 22, boxShadow: 'var(--ai-glow-sm)', display: 'inline-block', marginTop: 4 }}>weekday breakfast</b></span>}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {[
              ['classic', false], ['pop', true], ['bold', false], ['minimal', false], ['box', false], ['outline', false],
            ].map(([s, a]) => (
              <div key={s} className="rl-card-2" style={{ padding: 10, textAlign: 'center', fontSize: 13, boxShadow: a ? 'var(--ai-glow-sm)' : undefined, border: a ? '1.5px solid var(--accent)' : '1px solid var(--hairline)', background: a ? 'rgba(255,107,61,0.10)' : 'var(--raised-2)' }}>{s}</div>
            ))}
          </div>
          <div className="rl-ai-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <AISpark size={12}/>
              <span className="rl-eyebrow" style={{ color: 'var(--ink)' }}>emphasize keywords</span>
            </div>
            <div style={{ fontSize: 13, marginTop: 6, color: 'var(--ink-2)' }}>"breakfast" and "perfect" pop bigger automatically.</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
              <div className="rl-chip rl-chip--ai">auto</div>
              <div className="rl-chip">pick yourself</div>
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
  
  // ── AUDIO ──────────────────────────────────────────────────────
  const Audio = () => (
    <Frame width={1440} height={900}>
      <TopBar project="morning routine — v3 · audio" />
      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr 340px', height: 900 - 56 }}>
        <div style={{ borderRight: '1px solid var(--hairline)', padding: 18, display: 'flex', flexDirection: 'column', gap: 4, background: 'rgba(10,11,14,0.3)' }}>
          <div className="rl-eyebrow" style={{ marginBottom: 12 }}>browse</div>
          {[['for you', true], ['trending', false], ['mood · calm', false], ['mood · upbeat', false], ['genre', false], ['sfx', false], ['my uploads', false]].map(([t, a]) => (
            <div key={t} className={'rl-nav' + (a ? ' rl-nav--active' : '')}>
              <Icon name="music" size={13} stroke="currentColor"/>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{t}</span>
            </div>
          ))}
          <div style={{ flex: 1 }}></div>
          <div className="rl-ai-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <AISpark size={12}/>
              <span className="rl-eyebrow" style={{ color: 'var(--ink)' }}>find one that fits</span>
            </div>
            <div style={{ fontSize: 13, marginTop: 6, color: 'var(--ink)' }}>"warm, slow, no vocals"</div>
            <button className="rl-btn rl-btn--sm rl-btn--ai" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}>find</button>
          </div>
        </div>
  
        <div style={{ padding: '32px 32px', overflow: 'hidden' }}>
          <SectionHeader eyebrow="audio · music" title="for you" kicker="based on your footage" right={(
            <div className="rl-input" style={{ width: 300, height: 36 }}>
              <Icon name="mag" size={14} stroke="var(--ink-3)"/>
              <span style={{ color: 'var(--ink-3)' }}>search by mood, tempo, or lyric…</span>
            </div>
          )} />
  
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {[
              { t: 'sunny porch',   a: 'breakwood',     d: '2:14', bpm: 88, mood: 'warm',   active: true },
              { t: 'paper window',  a: 'lo-fi shelf',   d: '2:48', bpm: 72, mood: 'calm',   active: false },
              { t: 'kitchen light', a: 'morning house', d: '3:02', bpm: 96, mood: 'soft',   active: false },
              { t: 'first thing',   a: 'small hours',   d: '1:58', bpm:104, mood: 'upbeat', active: false },
              { t: 'tin can radio', a: 'breakwood',     d: '2:30', bpm: 84, mood: 'warm',   active: false },
              { t: 'low ceiling',   a: 'pillowfort',    d: '3:14', bpm: 64, mood: 'slow',   active: false },
              { t: 'cold brew',     a: 'morning house', d: '2:06', bpm: 92, mood: 'soft',   active: false },
            ].map((s, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '40px 1.5fr 3fr 80px 70px 70px 32px', alignItems: 'center', gap: 16, padding: '12px 16px', borderRadius: 12, borderBottom: s.active ? undefined : '1px solid var(--hairline)', background: s.active ? 'rgba(255,107,61,0.08)' : 'transparent', boxShadow: s.active ? 'var(--ai-glow-sm), 0 0 0 1px rgba(255,107,61,0.30)' : 'none', position: 'relative' }}>
                <button className="rl-btn rl-iconbtn" style={{ borderRadius: 99, width: 32, height: 32, ...(s.active ? { background: 'var(--ai-grad)', border: 'none', boxShadow: 'var(--ai-glow-sm)' } : {}) }}>
                  <Icon name={s.active ? 'pause' : 'play'} size={12} stroke={s.active ? '#fff' : 'var(--ink)'}/>
                </button>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{s.t} {s.active && <span className="rl-chip rl-chip--live" style={{ marginLeft: 8, height: 16, padding: '0 6px', fontSize: 9 }}>playing</span>}</div>
                  <div className="rl-mono" style={{ textTransform: 'none' }}>{s.a}</div>
                </div>
                <svg width="100%" height="28" viewBox="0 0 600 28" preserveAspectRatio="none">
                  <path d={`${Array.from({length: 60}).map((_, j) => {
                    const x = j * 10;
                    const a = 2 + Math.abs(Math.sin(j*0.5+i)*10 + Math.cos(j*0.2)*3);
                    return `M${x},${14-a} L${x},${14+a}`;
                  }).join(' ')}`} stroke={s.active ? 'url(#ai-grad-line)' : 'var(--ink-3)'} strokeWidth="1" strokeLinecap="round" />
                </svg>
                <div className="rl-chip" style={{ justifySelf: 'start' }}>{s.mood}</div>
                <span className="rl-num" style={{ fontSize: 12, color: 'var(--ink-2)' }}>{s.bpm} bpm</span>
                <span className="rl-num" style={{ fontSize: 12, color: 'var(--ink-2)' }}>{s.d}</span>
                <button className="rl-btn rl-btn--sm rl-btn--ghost rl-iconbtn"><Icon name="plus" size={12} stroke="var(--ink-2)"/></button>
              </div>
            ))}
          </div>
        </div>
  
        <div style={{ borderLeft: '1px solid var(--hairline)', padding: 18, display: 'flex', flexDirection: 'column', gap: 14, background: 'rgba(10,11,14,0.4)' }}>
          <div className="rl-eyebrow">in use</div>
          <div className="rl-card" style={{ padding: 16, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'var(--ai-grad-soft)', opacity: 0.5 }}></div>
            <div style={{ position: 'relative' }}>
              <div style={{ fontSize: 16, fontWeight: 500 }}>sunny porch</div>
              <div className="rl-mono" style={{ textTransform: 'none', marginTop: 2 }}>breakwood · 88 bpm · warm</div>
              <svg width="100%" height="44" viewBox="0 0 200 44" preserveAspectRatio="none" style={{ marginTop: 12 }}>
                <path d={`${Array.from({length: 50}).map((_, j) => {
                  const x = j * 4;
                  const a = 2 + Math.abs(Math.sin(j*0.4)*14 + Math.cos(j*0.15)*6);
                  return `M${x},${22-a} L${x},${22+a}`;
                }).join(' ')}`} stroke="url(#ai-grad-line)" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </div>
          </div>
          <div className="rl-card-2" style={{ padding: 16 }}>
            <div className="rl-eyebrow" style={{ marginBottom: 12 }}>levels</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--ink-2)', width: 38 }}>voice</span>
              <div className="rl-track" style={{ flex: 1 }}><i style={{ width: '82%' }}></i><b style={{ left: '82%' }}></b></div>
              <span className="rl-num" style={{ fontSize: 11, color: 'var(--ink)' }}>0 db</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--ink-2)', width: 38 }}>music</span>
              <div className="rl-track rl-track--ai" style={{ flex: 1 }}><i style={{ width: '28%' }}></i><b style={{ left: '28%' }}></b></div>
              <span className="rl-num" style={{ fontSize: 11, color: 'var(--ink)' }}>−14 db</span>
            </div>
          </div>
          <div className="rl-ai-card rl-ai-card--glow" style={{ padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <AISpark size={12}/>
                <span className="rl-eyebrow" style={{ color: 'var(--ink)' }}>auto-ducking</span>
              </div>
              <div style={{ width: 34, height: 20, borderRadius: 99, background: 'var(--ai-grad)', position: 'relative', boxShadow: 'var(--ai-glow-sm)' }}>
                <div style={{ position: 'absolute', right: 2, top: 2, width: 16, height: 16, borderRadius: 99, background: '#fff' }}></div>
              </div>
            </div>
            <div style={{ fontSize: 13, marginTop: 8, color: 'var(--ink-2)' }}>music dips automatically when you talk.</div>
          </div>
          <div className="rl-card-2" style={{ padding: 14 }}>
            <div className="rl-eyebrow">sync</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <div className="rl-chip rl-chip--active">cut to beat</div>
              <div className="rl-chip">free time</div>
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
  
  // ── EXPORT ────────────────────────────────────────────────────
  const Export = () => (
    <Frame width={1440} height={900}>
      <TopBar project="morning routine — v3 · export" right={(
        <React.Fragment>
          <button className="rl-btn rl-btn--ghost">save preset</button>
          <button className="rl-btn rl-btn--ghost">close</button>
        </React.Fragment>
      )}/>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 440px', height: 900 - 56 }}>
        <div style={{ padding: '36px 48px', overflow: 'hidden' }}>
          <SectionHeader eyebrow="export" title="send it" kicker="34s · 9:16 · ready"/>
  
          <div className="rl-eyebrow" style={{ marginBottom: 12 }}>preset</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 30 }}>
            {[
              { t: 'tiktok',      s: '9:16  ·  ≤60s',  a: true },
              { t: 'reels',       s: '9:16  ·  ≤90s' },
              { t: 'shorts',      s: '9:16  ·  ≤60s' },
              { t: 'youtube',     s: '16:9  ·  full'  },
              { t: 'twitter / x', s: '16:9  ·  ≤2:20' },
              { t: 'square',      s: '1:1   ·  ≤60s'  },
              { t: 'story',       s: '9:16  ·  ≤15s'  },
              { t: 'custom',      s: 'pick your own'  },
            ].map((p) => (
              <div key={p.t} className="rl-card" style={{ padding: 16, boxShadow: p.a ? 'var(--ai-glow-sm), 0 0 0 1.5px var(--accent)' : undefined, background: p.a ? 'rgba(255,107,61,0.08)' : 'var(--raised)', position: 'relative', overflow: 'hidden' }}>
                {p.a && <div style={{ position: 'absolute', inset: 0, background: 'var(--ai-grad-soft)', opacity: 0.5 }}></div>}
                <div style={{ position: 'relative' }}>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{p.t}</div>
                  <div className="rl-mono" style={{ marginTop: 4, textTransform: 'none' }}>{p.s}</div>
                </div>
              </div>
            ))}
          </div>
  
          <div className="rl-eyebrow" style={{ marginBottom: 12 }}>share to</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 30 }}>
            {[
              ['download', 'plus'],
              ['copy link', 'share'],
              ['schedule', 'auto'],
              ['tiktok', 'film'],
              ['instagram', 'image'],
              ['youtube', 'film'],
              ['drive', 'cloud'],
              ['airdrop', 'phone'],
            ].map(([t, ic]) => (
              <button key={t} className="rl-btn"><Icon name={ic} size={12} stroke="var(--ink-3)"/> {t}</button>
            ))}
          </div>
  
          <div className="rl-eyebrow" style={{ marginBottom: 12 }}>quality</div>
          <div className="rl-card" style={{ padding: 22 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', columnGap: 24, rowGap: 18, fontSize: 13 }}>
              {[
                ['resolution', '1080p', ['720p','1080p','4k']],
                ['frame rate', '30 fps', ['24','30','60']],
                ['quality', 'high', ['draft','standard','high','max']],
                ['format', 'mp4 · h.264', ['mp4','mov','webm']],
                ['audio', 'aac · 192k', ['128','192','256']],
                ['captions', 'burned in', ['off','burned','srt']],
              ].map(([k, v, opts]) => (
                <div key={k}>
                  <div className="rl-eyebrow">{k}</div>
                  <div style={{ marginTop: 6, fontSize: 14, fontWeight: 500 }}>{v}</div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 8, flexWrap: 'wrap' }}>
                    {opts.map(o => <div key={o} className={'rl-chip' + (
                      (k === 'resolution' && o === '1080p') ||
                      (k === 'frame rate' && o === '30') ||
                      (k === 'quality' && o === 'high') ||
                      (k === 'format' && o === 'mp4') ||
                      (k === 'audio' && o === '192') ||
                      (k === 'captions' && o === 'burned')
                    ? ' rl-chip--active' : '')} style={{ height: 22, fontSize: 11 }}>{o}</div>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
  
        <div style={{ borderLeft: '1px solid var(--hairline)', background: 'rgba(10,11,14,0.5)', padding: 32, display: 'flex', flexDirection: 'column', gap: 18, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(400px 300px at 50% 30%, rgba(139,92,246,0.12), transparent 60%)' }}></div>
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 18, height: '100%' }}>
            <div className="rl-eyebrow">preview</div>
            <Still variant="rl-still--cream" tc="0:34" badge="tiktok · 9:16" caption={<span><span className="rl-serif" style={{ display: 'block', fontSize: 18 }}>the perfect</span><b style={{ background: 'var(--ai-grad)', padding: '4px 12px', borderRadius: 6, fontSize: 18, boxShadow: 'var(--ai-glow-sm)', display: 'inline-block', marginTop: 4 }}>weekday breakfast</b></span>} style={{ width: '100%', aspectRatio: '9/16', height: 460, borderRadius: 14, boxShadow: 'var(--shadow-lg)', alignSelf: 'center' }}/>
            <div className="rl-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span style={{ color: 'var(--ink-2)' }}>duration</span><span className="rl-num">0:34.0</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span style={{ color: 'var(--ink-2)' }}>file size · est.</span><span className="rl-num">~ 12 mb</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span style={{ color: 'var(--ink-2)' }}>captions</span><span className="rl-num">23 lines</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span style={{ color: 'var(--ink-2)' }}>music license</span><span style={{ color: 'var(--success)', display: 'inline-flex', alignItems: 'center', gap: 4 }}><Icon name="check" size={11} stroke="currentColor" strokeWidth={2}/> cleared</span></div>
            </div>
            <button className="rl-btn rl-btn--ai" style={{ justifyContent: 'center', height: 52, fontSize: 15, borderRadius: 14 }}>
              <Icon name="share" size={16} stroke="#fff"/> export to tiktok
            </button>
            <div className="rl-mono" style={{ textAlign: 'center', textTransform: 'none' }}>or press <Kbd>⌘</Kbd> <Kbd>E</Kbd></div>
          </div>
        </div>
      </div>
    </Frame>
  );
  
  // ── MOBILE ────────────────────────────────────────────────────
  const Mobile = () => (
    <Frame width={430} height={900} style={{ borderRadius: 52, border: '10px solid #050608', overflow: 'hidden', boxShadow: '0 0 0 1px var(--hairline-strong), 0 32px 80px rgba(0,0,0,0.5)' }}>
      <div style={{ height: 42, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', fontSize: 13, fontWeight: 500 }}>
        <span className="rl-num">9:41</span>
        <span style={{ color: 'var(--ink-2)', fontSize: 11, letterSpacing: '.04em' }}>●●●  ◬</span>
      </div>
      <div style={{ position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)', width: 120, height: 30, background: '#050608', borderRadius: 99 }}></div>
  
      <div style={{ padding: '8px 22px 14px', display: 'flex', flexDirection: 'column', gap: 16, height: 'calc(100% - 92px)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Logo size={22} />
          <div className="rl-chip rl-chip--live" style={{ background: 'rgba(74,222,128,0.10)', borderColor: 'rgba(74,222,128,0.3)' }}><Icon name="mac" size={11} stroke="var(--success)"/> sam's mac</div>
        </div>
  
        <div>
          <div className="rl-h1" style={{ fontSize: 30, lineHeight: 1.05 }}>
            send footage <span className="rl-serif" style={{ color: 'var(--ink-3)' }}>to your</span> <span style={{ background: 'var(--ai-grad)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>editor</span>
          </div>
          <div style={{ color: 'var(--ink-2)', fontSize: 13, marginTop: 8 }}>auto-imports into the open project.</div>
        </div>
  
        <div className="rl-ai-card rl-ai-card--glow" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 46, height: 46, borderRadius: 99, background: 'var(--ai-grad)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--ai-glow-sm)' }}>
            <Icon name="plus" size={20} stroke="#fff" strokeWidth={2}/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 500 }}>pick from camera roll</div>
            <div className="rl-mono" style={{ textTransform: 'none' }}>recent · favorites · all</div>
          </div>
          <Icon name="chev-r" size={14} stroke="var(--ink-2)"/>
        </div>
  
        <div className="rl-card" style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--raised-2)', border: '1px solid var(--hairline-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="mic" size={16} stroke="var(--ink)"/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>record + auto-send</div>
            <div className="rl-mono" style={{ textTransform: 'none' }}>tap to open camera</div>
          </div>
          <Icon name="chev-r" size={14} stroke="var(--ink-3)"/>
        </div>
  
        <div>
          <div className="rl-eyebrow" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>queue <span style={{ color: 'var(--ink-3)', textTransform: 'none' }}>3 clips · 1.2 gb</span></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { t: 'IMG_0144', d: '0:18', p: 100, v: 'rl-still--cream' },
              { t: 'IMG_0145', d: '0:32', p: 64,  v: 'rl-still--sage' },
              { t: 'IMG_0146', d: '0:09', p: 0,   v: 'rl-still--cool' },
            ].map(c => (
              <div key={c.t} className="rl-card" style={{ padding: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
                <Still variant={c.v} tc={null} style={{ width: 60, height: 60, borderRadius: 10 }} grain={false}/>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 14, fontWeight: 500 }}>{c.t}</span>
                    <span className="rl-num" style={{ fontSize: 11, color: 'var(--ink-3)' }}>{c.d}</span>
                  </div>
                  <div className="rl-track" style={{ marginTop: 8, height: 5 }}>
                    <i style={{ width: c.p + '%', background: c.p === 100 ? 'var(--success)' : 'var(--ai-grad)' }}></i>
                  </div>
                  <div className="rl-mono" style={{ marginTop: 4, textTransform: 'none' }}>{c.p === 100 ? 'on your mac' : c.p === 0 ? 'queued' : `uploading · ${c.p}%`}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
  
        <button className="rl-btn rl-btn--ai rl-btn--lg" style={{ justifyContent: 'center', height: 48, marginTop: 'auto' }}>open on mac</button>
      </div>
  
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 84, borderTop: '1px solid var(--hairline)', background: 'rgba(10,11,14,0.85)', backdropFilter: 'blur(20px)', display: 'flex', justifyContent: 'space-around', alignItems: 'flex-start', padding: '12px 18px 24px' }}>
        {[
          ['send','plus', true],
          ['record','mic'],
          ['review','caption'],
          ['more','kebab'],
        ].map(([t, icon, a]) => (
          <div key={t} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, color: a ? 'var(--ink)' : 'var(--ink-3)' }}>
            {a ? <AISpark size={18}/> : <Icon name={icon} size={18} stroke="currentColor"/>}
            <span className="rl-mono" style={{ color: 'inherit', fontSize: 10 }}>{t}</span>
          </div>
        ))}
      </div>
    </Frame>
  );
  
  Object.assign(window, { Home, Import, AIAssist, Effects, Captions, Audio, Export, Mobile });
  