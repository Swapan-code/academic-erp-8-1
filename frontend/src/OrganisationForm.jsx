import React, { useState } from "react";
import { api, fieldErrorMap } from "./api.js";
import { Field, HrFields, useToast } from "./ui.jsx";
import { emptyHr, validateHr, validateOrg } from "./validate.js";

export default function OrganisationForm() {
  const notify = useToast();
  const [org, setOrg] = useState({ name: "", address: "" });
  const [hr, setHr] = useState([emptyHr()]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateOrg(org);
    hr.forEach((h, i) => Object.assign(errs, validateHr(h, "hr." + i + ".")));
    const emails = hr.map((h) => h.email.trim().toLowerCase()).filter(Boolean);
    hr.forEach((h, i) => {
      const em = h.email.trim().toLowerCase();
      if (em && emails.indexOf(em) !== i)
        errs["hr." + i + ".email"] = "This email is repeated in the form";
    });
    setErrors(errs);
    if (Object.keys(errs).length) {
      notify("Please correct the highlighted fields", "bad");
      return;
    }

    setSaving(true);
    try {
      const created = await api("/organisations", {
        method: "POST",
        body: {
          name: org.name.trim(),
          address: org.address.trim(),
          hrContacts: hr,
        },
      });
      notify("Organisation registered");
      window.location.hash = "#/org/" + created.id;
    } catch (err) {
      setErrors(fieldErrorMap(err));
      notify(err.message, "bad");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <a className="back" href="#/">
        Back to organisations
      </a>
      <h1>Register organisation</h1>
      <form onSubmit={submit} noValidate className="stack">
        <fieldset>
          <legend>Organisation</legend>
          <Field label="Name" error={errors.name}>
            <input
              value={org.name}
              maxLength={150}
              onChange={(e) => setOrg({ ...org, name: e.target.value })}
            />
          </Field>
          <Field label="Address" error={errors.address}>
            <textarea
              rows={3}
              value={org.address}
              maxLength={500}
              onChange={(e) => setOrg({ ...org, address: e.target.value })}
            />
          </Field>
        </fieldset>

        {hr.map((h, i) => (
          <fieldset key={i}>
            <legend>HR contact {hr.length > 1 ? i + 1 : ""}</legend>
            <HrFields
              value={h}
              errors={errors}
              prefix={"hr." + i + "."}
              onChange={(v) => setHr(hr.map((x, j) => (j === i ? v : x)))}
            />
            {hr.length > 1 && (
              <button
                type="button"
                className="btn small"
                onClick={() => setHr(hr.filter((_, j) => j !== i))}
              >
                Remove this contact
              </button>
            )}
          </fieldset>
        ))}
        {hr.length < 10 && (
          <button
            type="button"
            className="btn"
            onClick={() => setHr([...hr, emptyHr()])}
          >
            Add another HR contact
          </button>
        )}

        <div className="row end gap">
          <a className="btn" href="#/">
            Cancel
          </a>
          <button className="btn primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Register organisation"}
          </button>
        </div>
      </form>
    </section>
  );
}
