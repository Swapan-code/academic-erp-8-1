// Mirrors the server-side rules so people get instant feedback. The server remains the authority.
const NAME_RE = /^[\p{L} .'-]*$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateHr(h, prefix = "") {
  const e = {};
  const first = h.firstName.trim();
  if (!first) e[prefix + "firstName"] = "First name is required";
  else if (first.length > 100)
    e[prefix + "firstName"] = "First name must be at most 100 characters";
  else if (!NAME_RE.test(first))
    e[prefix + "firstName"] = "First name contains invalid characters";

  const last = h.lastName.trim();
  if (last.length > 100)
    e[prefix + "lastName"] = "Last name must be at most 100 characters";
  else if (!NAME_RE.test(last))
    e[prefix + "lastName"] = "Last name contains invalid characters";

  const email = h.email.trim();
  if (!email) e[prefix + "email"] = "Email is required";
  else if (!EMAIL_RE.test(email))
    e[prefix + "email"] = "Enter a valid email address";
  else if (email.length > 150)
    e[prefix + "email"] = "Email must be at most 150 characters";

  if (!h.contactNumber.trim())
    e[prefix + "contactNumber"] = "Contact number is required";
  else if (!/^[0-9]{10}$/.test(h.contactNumber.trim()))
    e[prefix + "contactNumber"] = "Contact number must be 10 digits";
  return e;
}

export function validateOrg(o) {
  const e = {};
  const name = o.name.trim();
  if (!name) e.name = "Organisation name is required";
  else if (name.length < 2 || name.length > 150)
    e.name = "Organisation name must be 2 to 150 characters";
  const addr = o.address.trim();
  if (!addr) e.address = "Address is required";
  else if (addr.length > 500)
    e.address = "Address must be at most 500 characters";
  return e;
}

export const emptyHr = () => ({
  firstName: "",
  lastName: "",
  email: "",
  contactNumber: "",
});
