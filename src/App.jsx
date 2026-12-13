const h = React.createElement;

const useCases = [
  {
    id: 'personal',
    label: 'Personal',
    title: 'Your day, already in motion.',
    prompt: '“Reply to Tolu and move my 3pm to Friday.”',
    response: 'DAMEON drafts the reply, checks your calendar and shows the changes before anything is sent.',
    bullets: ['Email drafts ready to review', 'Calendar changes prepared', 'Reminders and follow-ups kept together'],
    image: '/assets/product/task-centre-dashboard.webp',
    alt: 'DAMEON task centre showing a request, a prepared plan and recorded activity.'
  },
  {
    id: 'communities',
    label: 'Communities',
    title: 'Keep the community moving.',
    prompt: '“Welcome new members and remove spam.”',
    response: 'DAMEON finds the accounts and prepares the moderation action. You approve the consequential step.',
    bullets: ['Welcome messages prepared', 'Spam accounts surfaced for review', 'Announcements scheduled with permission'],
    image: '/assets/product/mobile-approval.webp',
    alt: 'DAMEON mobile approval screen for reviewing a community moderation action.'
  },
  {
    id: 'work',
    label: 'Work',
    title: 'Turn conversations into follow-through.',
    prompt: '“Turn today’s meeting into tasks.”',
    response: 'DAMEON reads the notes you share, finds the action items and prepares the next steps for your team.',
    bullets: ['Meeting actions brought together', 'Tasks prepared for connected tools', 'Updates ready to share with the team'],
    image: '/assets/product/mobile-task-centre.webp',
    alt: 'DAMEON mobile task centre showing a request, prepared actions and approval controls.'
  }
];

const workflow = [
  ['Ask', 'Type or say it naturally — “Abeg, sort my day.”'],
  ['Understand', 'DAMEON reads relevant connected context.'],
  ['Plan', 'The steps and intended changes are made visible.'],
  ['Approve', 'You confirm consequential actions first.'],
  ['Do', 'DAMEON carries out the authorised work.'],
  ['Report', 'Completed, failed and partial results are recorded honestly.']
];

const connections = [
  { name: 'Gmail', icon: 'Gmail.svg', note: 'Email' },
  { name: 'Google Calendar', icon: 'Google_Calendar.svg', note: 'Calendar' },
  { name: 'Google Drive', icon: 'Google_Drive.svg', note: 'Files' },
  { name: 'Meta', icon: 'Meta.svg', note: 'Social' },
  { name: 'WhatsApp', icon: 'WhatsApp.svg', note: 'Messaging' },
  { name: 'Instagram', icon: 'Instagram.svg', note: 'Creator' },
  { name: 'Telegram', icon: 'Telegram.svg', note: 'Communities' },
  { name: 'Discord', icon: 'Discord.svg', note: 'Communities' },
  { name: 'ElevenLabs', icon: 'ElevenLabs.svg', note: 'Voice' }
];

function Icon({ name = 'arrow', size = 18, className = '' }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className };
  const paths = {
    arrow: [h('path', { key: 'a1', d: 'M4.5 12h14' }), h('path', { key: 'a2', d: 'm12.5 5 7 7-7 7' })],
    chevron: [h('path', { key: 'c1', d: 'm6 9 6 6 6-6' })],
    check: [h('path', { key: 'k1', d: 'm5 12.5 4.3 4L19 7' })],
    link: [h('path', { key: 'l1', d: 'M10 13.5 8.8 14.7a4 4 0 0 1-5.7-5.7l3.2-3.2a4 4 0 0 1 5.7 0' }), h('path', { key: 'l2', d: 'm14 10.5 1.2-1.2a4 4 0 0 1 5.7 5.7l-3.2 3.2a4 4 0 0 1-5.7 0' }), h('path', { key: 'l3', d: 'm8.5 15.5 7-7' })],
    shield: [h('path', { key: 's1', d: 'M12 3 19 6v5.4c0 4.4-2.8 7.7-7 9.6-4.2-1.9-7-5.2-7-9.6V6l7-3Z' }), h('path', { key: 's2', d: 'm9 12 2 2 4-4' })],
    clock: [h('circle', { key: 't1', cx: '12', cy: '12', r: '8.5' }), h('path', { key: 't2', d: 'M12 7v5l3 2' })],
    spark: [h('path', { key: 'p1', d: 'm12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z' }), h('path', { key: 'p2', d: 'm19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z' })],
    menu: [h('path', { key: 'm1', d: 'M4 7h16M4 12h16M4 17h16' })],
    close: [h('path', { key: 'x1', d: 'm6 6 12 12M18 6 6 18' })],
    message: [h('path', { key: 'msg1', d: 'M20 11.5a7.5 7.5 0 0 1-8 7.5 8.7 8.7 0 0 1-3.5-.7L4 20l1.6-3.7A7.4 7.4 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z' })]
  };
  return h('svg', common, ...(paths[name] || paths.arrow));
}

function Logo({ inverse = false }) {
  return <img className="brand-logo" src={inverse ? '/assets/logos/dameon-horizontal-white.svg' : '/assets/logos/dameon-horizontal-ink.svg'} alt="DAMEON" width="154" height="34" />;
}

class DameonLandingApp extends React.Component {
  constructor(props) {
    super(props);
    this.state = { activeCase: 0, menuOpen: false, formStatus: 'idle', formError: '' };
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  setCase(index) { this.setState({ activeCase: index }); }

  async handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      email: String(values.get('email') || '').trim(),
      interest: String(values.get('interest') || 'Personal'),
      website: String(values.get('website') || '')
    };
    if (!payload.email) {
      this.setState({ formStatus: 'error', formError: 'Enter your email address to join the waitlist.' });
      return;
    }
    this.setState({ formStatus: 'submitting', formError: '' });
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'We could not save your request. Please try again.');
      this.setState({ formStatus: result.duplicate ? 'duplicate' : 'success' });
      form.reset();
    } catch (error) {
      this.setState({ formStatus: 'error', formError: error.message || 'The waitlist service is unavailable. Please try again.' });
    }
  }

  render() {
    const active = useCases[this.state.activeCase];
    const navItems = [ ['Product', '#workflow'], ['Use cases', '#use-cases'], ['Connections', '#connections'], ['Trust', '#trust'], ['Roadmap', '#roadmap'] ];
    return (
      <div className="site-shell">
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="site-header">
          <div className="header-inner page-width">
            <a className="brand-link" href="#top" aria-label="DAMEON home"><Logo /></a>
            <button className="mobile-menu-toggle" type="button" aria-label={this.state.menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={this.state.menuOpen} onClick={() => this.setState({ menuOpen: !this.state.menuOpen })}>
              <Icon name={this.state.menuOpen ? 'close' : 'menu'} size={22} />
            </button>
            <nav className={this.state.menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
              {navItems.map(([label, href]) => <a key={label} href={href} onClick={() => this.setState({ menuOpen: false })}>{label}</a>)}
              <a className="nav-mobile-cta" href="#waitlist" onClick={() => this.setState({ menuOpen: false })}>Join the waitlist <Icon name="arrow" size={16} /></a>
            </nav>
            <a className="button button-small button-primary header-cta" href="#waitlist">Join the waitlist <Icon name="arrow" size={16} /></a>
          </div>
        </header>

        <main id="main">
          <section className="hero-section" id="top">
            <div className="hero-inner page-width">
              <div className="hero-copy">
                <p className="category-line"><span className="category-mark"></span> Personal AI Operator</p>
                <h1>Your digital world,<br /><span>working together.</span></h1>
                <p className="hero-description">DAMEON connects your apps, understands what is happening across them, and carries out authorised work. You review the plan and approve what matters.</p>
                <div className="hero-actions">
                  <a className="button button-primary" href="#waitlist">Join the waitlist <Icon name="arrow" size={18} /></a>
                  <a className="text-link" href="#workflow">See how it works <Icon name="arrow" size={17} /></a>
                </div>
                <div className="hero-points" aria-label="How DAMEON works">
                  <span><Icon name="link" size={16} /> Connect your tools</span>
                  <span><Icon name="shield" size={16} /> Approve what matters</span>
                  <span><Icon name="check" size={16} /> See what got done</span>
                </div>
              </div>
              <div className="hero-visual" aria-label="DAMEON product preview">
                <div className="hero-image-frame">
                  <img src="/assets/product/dameon-exploded-view.webp" alt="DAMEON dashboard on a laptop and phone, with visible task plan and approval layers." width="1648" height="1024" fetchPriority="high" />
                </div>
                <div className="hero-receipt">
                  <div className="receipt-icon"><Icon name="check" size={17} /></div>
                  <div><strong>Plan ready to review</strong><span>Approval stays with you.</span></div>
                </div>
              </div>
            </div>
            <div className="hero-bottom page-width">
              <span>One operator across the apps you already use.</span>
              <span className="hero-bottom-note">Built by DAMEON Technologies</span>
            </div>
          </section>

          <section className="problem-section section-pad" id="product">
            <div className="page-width problem-grid">
              <div className="section-intro">
                <p className="eyebrow">The everyday problem</p>
                <h2>Your digital life is spread across too many places.</h2>
                <p>Email in one app. Meetings in another. Conversations and tasks somewhere else. You are left moving information between them.</p>
              </div>
              <div className="fragmented-panel">
                <div className="fragmented-top">
                  <span className="panel-label">What you use today</span>
                  <span className="panel-caption">Different apps. Separate context.</span>
                </div>
                <div className="fragmented-grid">
                  {['Email', 'Calendar', 'Messages', 'Communities', 'Files', 'Work tools'].map((item, i) => <div className="fragment-item" key={item}><span className={`fragment-symbol fragment-${i + 1}`}>{['M', '31', '↗', '◎', '▤', '↳'][i]}</span><span>{item}</span></div>)}
                </div>
                <div className="fragmented-result">
                  <span className="result-mark"><img src="/assets/logos/dameon-mark-blue.svg" alt="" width="24" height="18" /></span>
                  <div><strong>One operator. Shared context.</strong><span>DAMEON connects the information and the work.</span></div>
                  <Icon name="arrow" size={20} />
                </div>
              </div>
            </div>
          </section>

          <section className="workflow-section section-pad" id="workflow">
            <div className="page-width workflow-grid">
              <div className="workflow-copy">
                <p className="eyebrow eyebrow-light">From request to result</p>
                <h2>You set the outcome.<br /><span>DAMEON moves the work.</span></h2>
                <p>It does more than generate a suggestion. DAMEON understands the task, plans the steps, asks before consequential actions and reports what happened.</p>
                <a className="text-link text-link-light" href="#trust">How control works <Icon name="arrow" size={17} /></a>
              </div>
              <div className="workflow-visual">
                <div className="exploded-stack" aria-label="Six stages of DAMEON task execution">
                  {workflow.map(([title, description], index) => (
                    <div className={`exploded-card exploded-card-${index + 1}`} key={title}>
                      <span className="exploded-index">{String(index + 1).padStart(2, '0')}</span>
                      <div className="exploded-card-copy"><strong>{title}</strong><span>{description}</span></div>
                      <span className={`exploded-status ${index === 3 ? 'status-review' : index === 5 ? 'status-done' : ''}`}>{index === 3 ? 'Review' : index === 5 ? 'Recorded' : 'Ready'}</span>
                    </div>
                  ))}
                </div>
                <div className="workflow-caption"><Icon name="shield" size={16} /> Consequential actions wait for your approval.</div>
              </div>
            </div>
          </section>

          <section className="usecases-section section-pad" id="use-cases">
            <div className="page-width">
              <div className="usecases-heading">
                <div className="section-intro usecases-intro">
                  <p className="eyebrow">Three ways to use one operator</p>
                  <h2>Personal life, communities and work.</h2>
                </div>
                <p>DAMEON adapts to the work in front of you, while keeping the same plan, permission and activity model.</p>
              </div>
              <div className="image-accordion">
                <div className="accordion-list" role="tablist" aria-label="DAMEON use cases">
                  {useCases.map((item, index) => (
                    <button className={this.state.activeCase === index ? 'accordion-trigger active' : 'accordion-trigger'} type="button" role="tab" aria-selected={this.state.activeCase === index} aria-controls="usecase-panel" id={`usecase-tab-${item.id}`} key={item.id} onClick={() => this.setCase(index)}>
                      <span className="accordion-number">0{index + 1}</span>
                      <span className="accordion-title-group"><strong>{item.label}</strong><small>{item.prompt}</small></span>
                      <span className="accordion-arrow"><Icon name="arrow" size={18} /></span>
                    </button>
                  ))}
                </div>
                <div className="accordion-panel" id="usecase-panel" role="tabpanel" aria-labelledby={`usecase-tab-${active.id}`}>
                  <div className="accordion-panel-copy">
                    <p className="active-case-label">{active.label}</p>
                    <h3>{active.title}</h3>
                    <p>{active.response}</p>
                    <ul>{active.bullets.map((bullet) => <li key={bullet}><Icon name="check" size={16} />{bullet}</li>)}</ul>
                  </div>
                  <div className={`accordion-image-wrap image-${active.id}`}>
                    <img key={active.image} src={active.image} alt={active.alt} width="1000" height="700" loading="eager" />
                    <span className="image-corner-label">DAMEON / {active.label.toUpperCase()}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="connections-section section-pad" id="connections">
            <div className="page-width connections-grid">
              <div className="connections-copy">
                <p className="eyebrow">A connected ecosystem</p>
                <h2>One operator.<br /><span>Many services.</span></h2>
                <p>The roadmap brings together everyday work tools, communication spaces and creator platforms. Each connection has its own permissions and capability limits.</p>
                <p className="small-note">Connection availability depends on each platform’s access and approval. A logo here identifies an ecosystem, not a partnership or a live integration guarantee.</p>
                <a className="text-link" href="#roadmap">Explore the build stages <Icon name="arrow" size={17} /></a>
              </div>
              <div className="spiral-gallery" aria-label="DAMEON app ecosystem">
                <svg className="spiral-path" viewBox="0 0 700 510" fill="none" aria-hidden="true">
                  <path d="M350 256 C350 210 409 185 455 211 C522 250 506 341 438 385 C345 444 220 386 203 291 C184 184 270 92 381 98 C509 105 601 217 571 343" stroke="#B8C7F7" strokeWidth="2" strokeDasharray="5 8" />
                  <path d="M350 256 C350 230 382 218 407 230 C444 247 438 295 405 316 C355 349 284 318 278 260 C271 196 323 151 390 155" stroke="#0B3BFF" strokeWidth="2.5" strokeDasharray="3 9" />
                </svg>
                <div className="spiral-core"><img src="/assets/logos/dameon-mark-blue.svg" alt="DAMEON" width="62" height="46" /></div>
                {connections.map((item, index) => (
                  <div className={`spiral-node spiral-node-${index + 1}`} key={item.name}>
                    {item.icon ? <img src={`/assets/logos/${item.icon}`} alt="" width="22" height="22" loading="eager" /> : <span className="text-node-mark">{item.name.slice(0, 1)}</span>}
                    <span className="spiral-node-name">{item.name}</span>
                  </div>
                ))}
                <p className="spiral-caption">Connect once. DAMEON works within the access you grant.</p>
              </div>
            </div>
          </section>

          <section className="trust-section section-pad" id="trust">
            <div className="page-width trust-grid">
              <div className="trust-copy">
                <p className="eyebrow eyebrow-light">Trust and control</p>
                <h2>You stay in control of every connection.</h2>
                <p>DAMEON should be clear about what it can access, what it plans to do and what it has actually completed.</p>
                <div className="trust-list">
                  <div><span className="trust-icon"><Icon name="shield" size={19} /></span><div><strong>Approval before consequential actions</strong><p>You review the action before DAMEON carries it out.</p></div></div>
                  <div><span className="trust-icon"><Icon name="link" size={19} /></span><div><strong>Permissions you can revoke</strong><p>Disconnect an app and its access stops.</p></div></div>
                  <div><span className="trust-icon"><Icon name="clock" size={19} /></span><div><strong>Memory and activity you can inspect</strong><p>Review what DAMEON remembers and what it did.</p></div></div>
                </div>
              </div>
              <div className="trust-visual">
                <div className="trust-image-frame"><img src="/assets/product/mobile-approval.webp" alt="A DAMEON mobile approval screen showing the action, an approve button and the logged result." width="585" height="1055" loading="eager" /></div>
                <div className="trust-record-card">
                  <div className="record-heading"><span className="record-status"></span><strong>Activity recorded</strong></div>
                  <div className="record-row"><span>Message drafted</span><b>Ready</b></div>
                  <div className="record-row"><span>Calendar change</span><b>Approved</b></div>
                  <div className="record-row"><span>Action history</span><b>Saved</b></div>
                </div>
              </div>
            </div>
          </section>

          <section className="roadmap-section section-pad" id="roadmap">
            <div className="page-width">
              <div className="roadmap-head">
                <div className="section-intro"><p className="eyebrow">The product roadmap</p><h2>Built in stages.<br />Opened by evidence.</h2></div>
                <p>No launch dates are promised in the roadmap. Each stage opens when the product foundation and safety gates before it are working.</p>
              </div>
              <div className="roadmap-track">
                {[
                  ['Product foundation', 'Task centre, account, memory, approvals and activity history'],
                  ['First operator workflows', 'Google, Microsoft 365, Telegram, Discord, Notion and GitHub'],
                  ['Collaboration and work', 'Slack, Trello, Asana, Zoom, Apple, voice and meeting follow-up'],
                  ['Meta and creator ecosystems', 'Meta messaging, creator platforms and the optional Sellapage bridge'],
                  ['Developer platform and extras', 'Public API, SDKs, webhooks, connector and agent kits, Studio and extras']
                ].map(([title, description], index) => (
                  <div className={`roadmap-stage ${index === 0 ? 'roadmap-stage-first' : ''}`} key={title}>
                    <span className="stage-number">0{index + 1}</span>
                    <span className="stage-dot"></span>
                    <strong>{title}</strong><p>{description}</p>
                  </div>
                ))}
              </div>
              <div className="roadmap-extra"><p className="roadmap-footnote">Roadmap stages describe direction, not a promise that every listed platform or capability is available today.</p><div className="roadmap-measure"><span>North star</span><strong>Delegated tasks completed successfully each week.</strong></div><p className="roadmap-market">The rollout begins in Nigeria, then moves outward in phases.</p></div>
            </div>
          </section>

          <section className="waitlist-section section-pad" id="waitlist">
            <div className="page-width waitlist-panel">
              <div className="waitlist-copy">
                <p className="eyebrow eyebrow-light">Early access</p>
                <h2>Make room for the work that matters.</h2>
                <p>Join the DAMEON waitlist for product updates and early-access announcements as the first operator workflows are ready.</p>
                <div className="waitlist-brand"><Logo inverse /><span>Connect your tools. Delegate your work. Get things done.</span></div>
              </div>
              <div className="waitlist-form-wrap">
                {this.state.formStatus === 'success' || this.state.formStatus === 'duplicate' ? (
                  <div className="form-success" role="status"><span className="success-check"><Icon name="check" size={22} /></span><h3>{this.state.formStatus === 'duplicate' ? 'You’re already on the list.' : 'You’re on the list.'}</h3><p>{this.state.formStatus === 'duplicate' ? 'That email is already registered for DAMEON updates.' : 'Thanks for your interest. We’ll share updates when early access is ready.'}</p><button className="text-link text-link-light" type="button" onClick={() => this.setState({ formStatus: 'idle' })}>Add another email</button></div>
                ) : (
                  <form className="waitlist-form" onSubmit={this.handleSubmit} noValidate>
                    <h3>Get updates from DAMEON.</h3>
                    <p>One email address is all you need to start.</p>
                    <label htmlFor="waitlist-email">Email address</label>
                    <input id="waitlist-email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" required maxLength="254" />
                    <label htmlFor="waitlist-interest">What best describes you?</label>
                    <select id="waitlist-interest" name="interest" defaultValue="Personal">
                      <option>Personal</option><option>Community</option><option>Team</option><option>Developer</option>
                    </select>
                    <div className="honeypot" aria-hidden="true"><label htmlFor="waitlist-website">Leave this field empty</label><input id="waitlist-website" name="website" type="text" tabIndex="-1" autoComplete="off" /></div>
                    <button className="button button-primary form-submit" type="submit" disabled={this.state.formStatus === 'submitting'}>{this.state.formStatus === 'submitting' ? 'Joining…' : 'Join the waitlist'} <Icon name="arrow" size={18} /></button>
                    {this.state.formStatus === 'error' && <p className="form-error" role="alert">{this.state.formError}</p>}
                    <p className="form-privacy">By joining, you agree to receive DAMEON product and early-access updates. Your email and selected interest are stored for waitlist administration.</p>
                  </form>
                )}
              </div>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="page-width footer-main">
            <div className="footer-brand"><a href="#top" aria-label="DAMEON home"><Logo inverse /></a><p>Your digital world,<br />working together.</p></div>
            <div className="footer-links"><div><strong>Explore</strong><a href="#workflow">How it works</a><a href="#use-cases">Use cases</a><a href="#connections">Connections</a></div><div><strong>DAMEON</strong><a href="#trust">Trust and control</a><a href="#roadmap">Roadmap</a><a href="#waitlist">Early access</a></div></div>
          </div>
          <div className="page-width footer-bottom"><span>© {new Date().getFullYear()} DAMEON Technologies.</span><span>Built around permission, context and completed work.</span></div>
        </footer>
      </div>
    );
  }
}

window.DameonLandingApp = DameonLandingApp;
