"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import "../auth.css";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  //SignupPage component
  const handleSignup = async () => {
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });

    if (error) {
      setError(error.message);
    } else if (data.user) {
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
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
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

        <button className="btn gradient" onClick={handleSignup}>
          CREATE ACCOUNT
        </button>

        <p className="link">
          Already have clearance? <a href="/login">Login</a>
        </p>
      </div>
    </div>
  );
}
