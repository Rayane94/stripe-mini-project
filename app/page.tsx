import Link from "next/link";

export default function HomePage() {
  return (
    <main className="hero">
      <h1>Application de monétisation numérique</h1>
      <p className="muted">
        Authentification, achats ponctuels et abonnement Premium avec Next.js et Stripe.
      </p>

      <div className="hero-actions">
        <Link className="button" href="/shop">
          Voir la boutique
        </Link>
        <Link className="button secondary" href="/premium">
          Espace Premium
        </Link>
      </div>
    </main>
  );
}
