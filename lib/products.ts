export const products = [
  { id: "ebook-next", name: "Guide Next.js", description: "Guide pratique pour maîtriser l’App Router.", amount: 1900 },
  { id: "ui-kit", name: "UI Kit Premium", description: "Composants modernes réutilisables.", amount: 2900 },
  { id: "audit", name: "Audit de projet", description: "Analyse technique et recommandations.", amount: 4900 }
] as const;

export const premiumPlan = {
  id: "premium-monthly",
  name: "Abonnement Premium",
  description: "Accès mensuel à la zone réservée.",
  amount: 990
};
