"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type User = {
  id: number;
  name: string;
  email: string;
  isPremium: boolean;
};

export default function Nav() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  const loadUser = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        setUser(null);
        return;
      }

      const data = await response.json();
      setUser(data.user ?? null);
    } catch (error) {
      console.error("Impossible de récupérer la session :", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [pathname, loadUser]);

  useEffect(() => {
    const onAuthChanged = () => loadUser();
    window.addEventListener("auth-changed", onAuthChanged);
    return () => window.removeEventListener("auth-changed", onAuthChanged);
  }, [loadUser]);

  async function logout() {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      alert("La déconnexion a échoué.");
      return;
    }

    setUser(null);
    window.dispatchEvent(new Event("auth-changed"));
    router.replace("/");
    router.refresh();
  }

  return (
    <nav className="nav">
      <div className="nav-inner">
        <Link href="/" className="brand">
          MonetizApp
        </Link>

        <div className="nav-links">
          <Link href="/shop">Boutique</Link>
          <Link href="/premium">Premium</Link>

          {!loading &&
            (user ? (
              <>
                <span className="user-name">
                  {user.name}
                  {user.isPremium ? " ★" : ""}
                </span>
                <button type="button" className="secondary" onClick={logout}>
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link href="/login">Connexion</Link>
                <Link className="button" href="/register">
                  Inscription
                </Link>
              </>
            ))}
        </div>
      </div>
    </nav>
  );
}
