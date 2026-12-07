import React, { useEffect, useState } from "react";
import { api, fieldErrorMap } from "./api.js";
import { ConfirmDialog, Field, HrFields, Monogram, useToast } from "./ui.jsx";
import { emptyHr, validateHr, validateOrg } from "./validate.js";

export default function OrganisationDetail({ id, isAdmin }) {
  const notify = useToast();
  const [org, setOrg] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | missing | error
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: "", address: "" });
  const [orgErrors, setOrgErrors] = useState({});
  const [hrEdit, setHrEdit] = useState(null); // { id|null, value }
  const [hrErrors, setHrErrors] = useState({});
  const [confirm, setConfirm] = useState(null); // { kind: 'org' } | { kind: 'hr', hr }
  const [busy, setBusy] = useState(false);

  const load = () =>
    api("/organisations/" + id)
      .then((o) => {
        setOrg(o);
        setState("ready");
      })
      .catch((e) => {
        if (e.status === 404) setState("missing");
        else {
          setState("error");
          notify(e.message, "bad");
        }
      });

  useEffect(() => {
    setState("loading");
    load();
  }, [id]);

  if (state === "loading") return <p className="muted">Loading…</p>;
  if (state === "missing")
    return (
      <section>
        <a className="back" href="#/">
          Back to organisations
        </a>
        <div className="empty">
          This organisation no longer exists. It may have been deleted.
        </div>
      </section>
    );
  if (state === "error")
    return (
      <section>
        <a className="back" href="#/">
          Back to organisations
        </a>
        <div className="banner bad">
          Could not load this organisation.{" "}
          <button className="link" onClick={load}>
            Try again
          </button>
        </div>
      </section>
    );

  const startEdit = () => {
    setDraft({ name: org.name, address: org.address });
    setOrgErrors({});
    setEditing(true);
  };

  const saveOrg = async (e) => {
    e.preventDefault();
    const errs = validateOrg(draft);
    setOrgErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const updated = await api("/organisations/" + id, {
        method: "PUT",
        body: { name: draft.name.trim(), address: draft.address.trim() },
      });
      setOrg(updated);
      setEditing(false);
      notify("Changes saved");
    } catch (err) {
      setOrgErrors(fieldErrorMap(err));
      notify(err.message, "bad");
    } finally {
      setBusy(false);
    }
  };

  const saveHr = async (e) => {
    e.preventDefault();
    const errs = validateHr(hrEdit.value);
    setHrErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const path =
        "/organisations/" + id + "/hr" + (hrEdit.id ? "/" + hrEdit.id : "");
      await api(path, {
        method: hrEdit.id ? "PUT" : "POST",
        body: hrEdit.value,
      });
      setHrEdit(null);
      await load();
      notify(hrEdit.id ? "Contact updated" : "Contact added");
    } catch (err) {
      setHrErrors(fieldErrorMap(err));
      notify(err.message, "bad");
    } finally {
      setBusy(false);
    }
  };

  const doDelete = async () => {
    setBusy(true);
    try {
      if (confirm.kind === "org") {
        await api("/organisations/" + id, { method: "DELETE" });
        notify("Organisation deleted");
        window.location.hash = "#/";
      } else {
        await api("/organisations/" + id + "/hr/" + confirm.hr.id, {
          method: "DELETE",
        });
        await load();
        notify("Contact removed");
      }
      setConfirm(null);
    } catch (err) {
      setConfirm(null);
      notify(err.message, "bad");
      if (err.status === 404) load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <a className="back" href="#/">
        Back to organisations
      </a>

      <div className="detail-head">
        <Monogram name={org.name} />
        {!editing ? (
          <div className="grow">
            <h1>{org.name}</h1>
            <p className="muted pre">{org.address}</p>
          </div>
        ) : (
          <form className="grow stack" onSubmit={saveOrg} noValidate>
            <Field label="Name" error={orgErrors.name}>
              <input
                value={draft.name}
                maxLength={150}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </Field>
            <Field label="Address" error={orgErrors.address}>
              <textarea
                rows={3}
                value={draft.address}
                maxLength={500}
                onChange={(e) =>
                  setDraft({ ...draft, address: e.target.value })
                }
              />
            </Field>
            <div className="row gap">
              <button className="btn primary" disabled={busy}>
                Save changes
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        {isAdmin && !editing && (
          <div className="row gap">
            <button className="btn" onClick={startEdit}>
              Edit details
            </button>
            <button
              className="btn danger-outline"
              onClick={() => setConfirm({ kind: "org" })}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="row between page-head">
        <h2>HR contacts</h2>
        {isAdmin && !hrEdit && (
          <button
            className="btn"
            onClick={() => {
              setHrErrors({});
              setHrEdit({ id: null, value: emptyHr() });
            }}
          >
            Add HR contact
          </button>
        )}
      </div>

      {hrEdit && (
        <form className="panel stack" onSubmit={saveHr} noValidate>
          <h3>{hrEdit.id ? "Edit HR contact" : "New HR contact"}</h3>
          <HrFields
            value={hrEdit.value}
            errors={hrErrors}
            onChange={(v) => setHrEdit({ ...hrEdit, value: v })}
          />
          <div className="row gap">
            <button className="btn primary" disabled={busy}>
              {hrEdit.id ? "Save contact" : "Add contact"}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setHrEdit(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="ledger">
        {org.hrContacts.map((h) => (
          <div key={h.id} className="ledger-row static">
            <div className="ledger-main">
              <strong>
                {h.firstName} {h.lastName || ""}
              </strong>
              <span className="muted">
                {h.email} &nbsp;|&nbsp; {h.contactNumber}
              </span>
            </div>
            {isAdmin && (
              <div className="row gap">
                <button
                  className="btn small"
                  onClick={() => {
                    setHrErrors({});
                    setHrEdit({
                      id: h.id,
                      value: {
                        firstName: h.firstName,
                        lastName: h.lastName || "",
                        email: h.email,
                        contactNumber: h.contactNumber,
                      },
                    });
                  }}
                >
                  Edit
                </button>
                <button
                  className="btn small danger-outline"
                  onClick={() => setConfirm({ kind: "hr", hr: h })}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {!isAdmin && (
        <p className="muted note">
          You have view-only access. Outreach officers can change these details.
        </p>
      )}

      {confirm && (
        <ConfirmDialog
          title={
            confirm.kind === "org"
              ? "Delete " + org.name + "?"
              : "Remove " + confirm.hr.firstName + "?"
          }
          confirmLabel={
            confirm.kind === "org" ? "Delete organisation" : "Remove contact"
          }
          busy={busy}
          onConfirm={doDelete}
          onCancel={() => setConfirm(null)}
        >
          {confirm.kind === "org" ? (
            <p>
              This also deletes its {org.hrContacts.length} HR contact(s). This
              cannot be undone.
            </p>
          ) : (
            <p>{confirm.hr.email} will be removed from this organisation.</p>
          )}
        </ConfirmDialog>
      )}
    </section>
  );
}
