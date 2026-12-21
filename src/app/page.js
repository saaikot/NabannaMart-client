
import Link from "next/link";

const categories = [
  { icon: "🌾", name: "Rice & Grains", bn: "চাল ও শস্য" },
  { icon: "🥔", name: "Vegetables", bn: "শাকসবজি" },
  { icon: "🥭", name: "Fresh Fruits", bn: "তাজা ফল" },
  { icon: "🫘", name: "Pulses", bn: "ডাল ও বীজ" },
  { icon: "🌶️", name: "Spices", bn: "মসলা" },
  { icon: "🥬", name: "Organic Produce", bn: "জৈব পণ্য" },
];

const benefits = [
  {
    number: "01",
    title: "Direct from Farmers",
    description:
      "Connect directly with verified farmer groups and reduce unnecessary middlemen.",
  },
  {
    number: "02",
    title: "Fresh & Traceable",
    description:
      "Know where your food comes from and when it is harvested.",
  },
  {
    number: "03",
    title: "Fair for Everyone",
    description:
      "Better opportunities for farmers and transparent prices for buyers.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fafaf6] text-[#183b2a]">
      <div className="bg-[#173e2b] px-5 py-2 text-center text-xs font-medium tracking-wide text-white">
        Connecting Bangladesh&apos;s farmers directly with buyers.
      </div>

      <header className="site-header">
        <div className="container nav-content">
          <Link href="/" className="brand">
            <span className="brand-mark">N</span>
            <span>
              Nabanna<span className="brand-highlight">Mart</span>
              <small>FRESH FROM THE ROOTS</small>
            </span>
          </Link>

          <nav className="desktop-nav">
            <Link href="/">Home</Link>
            <a href="#categories">Categories</a>
            <a href="#how-it-works">How it works</a>
            <a href="#about">About us</a>
          </nav>

          <div className="nav-actions">
            <Link href="/login" className="login-link">
              Log in
            </Link>
            <Link href="/register" className="primary-button nav-button">
              Get started <span>↗</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              BANGLADESH&apos;S DIGITAL AGRICULTURE MARKETPLACE
            </div>

            <h1>
              From our farms,
              <br />
              <span>to your table.</span>
            </h1>

            <p className="hero-description">
              Discover fresh harvests, support local farmers, and build a
              better food supply chain. All in one trusted marketplace.
            </p>

            <div className="hero-actions">
              <Link href="/register" className="primary-button">
                Explore the marketplace <span>↗</span>
              </Link>
              <a href="#how-it-works" className="secondary-button">
                Discover how it works <span>↓</span>
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-symbol">✓</div>
              <p>Built for farmers, farmer groups and everyday buyers.</p>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-card">
              <div className="hero-image-overlay" />
              <div className="image-label">
                <span>THE HARVEST COLLECTION</span>
                <strong>Nature&apos;s finest, delivered fresh.</strong>
              </div>
              <div className="floating-note">
                <span className="note-icon">✳</span>
                <span>
                  <strong>Farm to table</strong>
                  <small>A more connected harvest</small>
                </span>
              </div>
            </div>
            <div className="hero-side-text">
              GROWN WITH CARE · SHARED WITH TRUST
            </div>
          </div>
        </div>

        <div className="hero-bottom container">
          <span>01 — FRESHNESS</span>
          <span>02 — TRANSPARENCY</span>
          <span>03 — COMMUNITY</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </section>

      <section className="category-section" id="categories">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-kicker">EXPLORE OUR MARKET</span>
              <h2>
                Good food starts <em>at the source.</em>
              </h2>
            </div>
            <p>
              Explore agricultural products from local farmers and discover
              what is fresh this season.
            </p>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <Link
                href="/register"
                className="category-card"
                key={category.name}
              >
                <span className="category-icon">{category.icon}</span>
                <strong>{category.name}</strong>
                <small>{category.bn}</small>
                <span className="category-arrow">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="story-section" id="about">
        <div className="container story-grid">
          <div className="story-art">
            <div className="story-art-inner">
              <span className="story-big-text">
                GROW
                <br />
                TOGETHER.
              </span>
              <span className="story-stamp">
                ROOTED IN
                <br />
                BANGLADESH
              </span>
            </div>
          </div>

          <div className="story-copy">
            <span className="section-kicker">A BETTER WAY TO TRADE</span>
            <h2>
              Agriculture deserves
              <br />
              a <em>better connection.</em>
            </h2>
            <p>
              NabannaMart brings farmers, farmer groups and buyers together
              through one digital marketplace. We believe good agriculture
              begins with trust, fair opportunities and access to the right
              market.
            </p>
            <Link href="/register" className="text-link">
              Be part of the community <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="benefits-section" id="how-it-works">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-kicker">WHY NABANNAMART</span>
              <h2>
                More than a <em>marketplace.</em>
              </h2>
            </div>
            <p>
              A connected ecosystem designed to make agricultural trade
              simpler, clearer and more accessible.
            </p>
          </div>

          <div className="benefit-grid">
            {benefits.map((benefit) => (
              <article className="benefit-card" key={benefit.number}>
                <span>{benefit.number}</span>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta-content">
          <span className="section-kicker">LET&apos;S GROW TOGETHER</span>
          <h2>Be part of a better harvest.</h2>
          <p>
            Join a growing community connecting Bangladesh&apos;s agricultural
            producers and buyers.
          </p>
          <Link href="/register" className="light-button">
            Create your account <span>↗</span>
          </Link>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-content">
          <Link href="/" className="brand footer-brand">
            <span className="brand-mark">N</span>
            <span>
              Nabanna<span className="brand-highlight">Mart</span>
              <small>FRESH FROM THE ROOTS</small>
            </span>
          </Link>
          <p>Connecting harvests. Empowering communities.</p>
          <span>© 2026 NabannaMart. All rights reserved.</span>
        </div>
      </footer>
    </main>
  );
}
