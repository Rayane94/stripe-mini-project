"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Inscription impossible.");
        return;
      }

      window.dispatchEvent(new Event("auth-changed"));
      router.replace("/shop");
      router.refresh();
    } catch {
      setError("Le serveur ne répond pas.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <form className="card form" onSubmit={submit}>
        <h1>Inscription</h1>

        {error && <div className="error">{error}</div>}

        <label>
          Nom
          <input name="name" placeholder="Rayane" required />
        </label>

        <label>
          Email
          <input name="email" type="email" placeholder="rayane@example.com" required />
        </label>

        <label>
          Mot de passe
          <input
            name="password"
            type="password"
            minLength={8}
            placeholder="8 caractères minimum"
            required
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Création..." : "Créer mon compte"}
        </button>

        <p>
          Déjà inscrit ? <Link href="/login"><b>Se connecter</b></Link>
        </p>
      </form>
    </main>
  );
}
