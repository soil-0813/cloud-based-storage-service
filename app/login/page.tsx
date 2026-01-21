"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import "../auth.css";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async () => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      // Direct access to IonDrive protocol
      router.push("/drive");
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="logo-icon small">I</div>
        <h2>
          ION<span>CLOUD</span>
        </h2>
        <p className="sub">DIGITAL VAULT ACCESS</p>

        <input
          placeholder="Protocol Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Secure Key"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="error">{error}</p>}

        <button className="btn gradient" onClick={handleLogin}>
          INITIALIZE SESSION
        </button>

        <p className="link">
          Need a new clearance level? <a href="/signup">Sign up</a>
        </p>
      </div>
    </div>
  );
}
