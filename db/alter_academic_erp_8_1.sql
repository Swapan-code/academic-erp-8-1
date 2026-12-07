USE academic_erp;

ALTER TABLE organisations
  ADD CONSTRAINT chk_org_name_len CHECK (CHAR_LENGTH(TRIM(name)) >= 2);

ALTER TABLE organisation_hr
  ADD CONSTRAINT chk_org_hr_contact CHECK (contact_number REGEXP '^[0-9]{10}$');

CREATE INDEX idx_org_hr_last_name ON organisation_hr (last_name);
