import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import { Monogram, useToast } from "./ui.jsx";

export default function OrganisationList({ isAdmin }) {
  const notify = useToast();
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(q.trim());
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api(
      "/organisations?size=8&page=" +
        page +
        "&q=" +
        encodeURIComponent(debounced),
    )
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setError("");
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.message);
          notify(e.message, "bad");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debounced, page]);

  return (
    <section>
      <div className="row between wrap gap page-head">
        <div>
          <h1>Organisations</h1>
          <p className="muted">
            Companies that recruit from the institute, with their HR contacts.
          </p>
        </div>
        {isAdmin && (
          <a className="btn primary" href="#/new">
            Register organisation
          </a>
        )}
      </div>

      <div className="search">
        <input
          type="search"
          placeholder="Search by organisation, address, or HR name or email"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={100}
          aria-label="Search organisations"
        />
      </div>

      {error && !data && <div className="banner bad">{error}</div>}

      <div className={"ledger" + (loading ? " dim" : "")} aria-busy={loading}>
        {data && data.items.length === 0 && (
          <div className="empty">
            {debounced ? (
              <>
                No organisation matches “{debounced}”. Try part of a name, a
                city, or an HR email.
              </>
            ) : (
              <>
                No organisations yet.{" "}
                {isAdmin
                  ? "Register the first one to get started."
                  : "An outreach officer needs to register them."}
              </>
            )}
          </div>
        )}
        {data &&
          data.items.map((o) => (
            <a key={o.id} className="ledger-row" href={"#/org/" + o.id}>
              <Monogram name={o.name} />
              <div className="ledger-main">
                <strong>{o.name}</strong>
                <span className="muted">{o.address}</span>
              </div>
              <div className="ledger-hr">
                {o.hrContacts.slice(0, 2).map((h) => (
                  <span key={h.id} className="chip">
                    {h.firstName} {h.lastName || ""}
                  </span>
                ))}
                {o.hrContacts.length > 2 && (
                  <span className="chip quiet">
                    +{o.hrContacts.length - 2} more
                  </span>
                )}
              </div>
            </a>
          ))}
      </div>

      {data && data.totalPages > 1 && (
        <div className="row between pager">
          <span className="muted">
            {data.totalItems} organisations, page {data.page + 1} of{" "}
            {data.totalPages}
          </span>
          <div className="row gap">
            <button
              className="btn"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            <button
              className="btn"
              disabled={page + 1 >= data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
