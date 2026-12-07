import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import { ToastProvider } from "./ui.jsx";
import OrganisationList from "./OrganisationList.jsx";
import OrganisationForm from "./OrganisationForm.jsx";
import OrganisationDetail from "./OrganisationDetail.jsx";

function useHashRoute() {
  const read = () => window.location.hash.replace(/^#/, "") || "/";
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

const LOGIN_MESSAGES = {
  not_registered:
    "That Google account is not a registered employee. Sign in with your institute employee account.",
  failed: "Google sign-in did not complete. Please try again.",
};

function Login() {
  const reason = new URLSearchParams(window.location.search).get("loginError");
  return (
    <main className="login">
      <h1>Academic ERP</h1>
      <p className="muted">Organisation registry for Alumni and Placement</p>
      {reason && (
        <div className="banner bad">
          {LOGIN_MESSAGES[reason] || LOGIN_MESSAGES.failed}
        </div>
      )}
      <a className="btn primary big" href="/oauth2/authorization/google">
        Sign in with Google
      </a>
    </main>
  );
}

function Shell({ me }) {
  const route = useHashRoute();
  const isAdmin = me.role === "ADMIN";
  const logout = async () => {
    try {
      await api("/logout", { method: "POST" });
    } catch {
      /* session may already be gone */
    }
    window.location.href = "/";
  };

  let view;
  const m = route.match(/^\/org\/(\d+)$/);
  if (route === "/new")
    view = isAdmin ? (
      <OrganisationForm />
    ) : (
      <div className="banner bad">
        Only outreach officers can register organisations.
      </div>
    );
  else if (m)
    view = <OrganisationDetail id={m[1]} isAdmin={isAdmin} key={m[1]} />;
  else view = <OrganisationList isAdmin={isAdmin} />;

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#/">
          Academic ERP
        </a>
        <div className="row gap center">
          <span className="who">
            {me.name}
            <small>{isAdmin ? "Outreach admin" : "View only"}</small>
          </span>
          <button className="btn small" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>
      <main className="container">{view}</main>
    </>
  );
}

export default function App() {
  const [me, setMe] = useState(undefined); // undefined = loading, null = signed out

  useEffect(() => {
    api("/me")
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  if (me === undefined) return <p className="muted center-msg">Loading…</p>;
  return <ToastProvider>{me ? <Shell me={me} /> : <Login />}</ToastProvider>;
}
