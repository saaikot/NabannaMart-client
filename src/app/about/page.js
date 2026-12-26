import Link from "next/link";
import SiteHeader from "@/components/layout/SiteHeader";

const steps = [
  ["01", "Choose a harvest", "Explore upcoming crops and listings shared by verified Farmer Groups."],
  ["02", "Place a pre-order", "Choose the quantity you need and provide your delivery information."],
  ["03", "Pay securely", "Complete the available payment flow and follow the order from your workspace."],
  ["04", "Receive your harvest", "Track fulfilment updates as the Farmer Group prepares and dispatches your order."],
];

export default function AboutPage() {
  return (
    <main className="marketplace-page">
      <SiteHeader />
      <section className="marketplace-hero"><div className="container"><span className="section-kicker">OUR PURPOSE</span><h1>Closer to the source.</h1><p>NabannaMart connects buyers with upcoming harvests from verified Farmer Groups across Bangladesh.</p></div></section>
      <section id="how-it-works" className="container marketplace-content">
        <div className="marketplace-heading"><div><span className="section-kicker">HOW IT WORKS</span><h2>From farm to family</h2></div></div>
        <div className="crop-grid">{steps.map(([number,title,description]) => <article className="crop-card" key={number}><div className="crop-card-body"><span className="crop-origin">STEP {number}</span><h3>{title}</h3><p>{description}</p></div></article>)}</div>
        <div className="marketplace-empty"><h3>Support transparent local agriculture</h3><p>Discover crop batches, learn about their origin and follow your order progress in one place.</p><Link href="/marketplace" className="batch-details-link">Explore harvest batches ↗</Link></div>
      </section>
    </main>
  );
}
