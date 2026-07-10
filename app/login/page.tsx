"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Connexion impossible.");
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
        <h1>Connexion</h1>

        {error && <div className="error">{error}</div>}

        <label>
          Email
          <input name="email" type="email" placeholder="rayane@example.com" required />
        </label>

        <label>
          Mot de passe
          <input name="password" type="password" required />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Connexion..." : "Se connecter"}
        </button>

        <p>
          Pas de compte ? <Link href="/register"><b>S’inscrire</b></Link>
        </p>
      </form>
    </main>
  );
}
