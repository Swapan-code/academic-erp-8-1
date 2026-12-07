USE academic_erp;

INSERT INTO departments (name, capacity) VALUES
  ('Admin', 10), ('Accounts', 10), ('Outreach', 10), ('Estate', 10);

-- REPLACE with your two real demo Gmail accounts
INSERT INTO employees (first_name, last_name, email, title, department) VALUES
  ('Outreach', 'Officer', 'swapanaggarwal04@gmail.com', 'Placement Officer', 3),
  ('Estate',   'Clerk',   'swapanaggarwal02@gmail.com',    'Estate Clerk',      4);

INSERT INTO organisations (name, address) VALUES
  ('Infosys Ltd',   'Electronics City, Bengaluru, Karnataka'),
  ('Wipro Ltd',     'Sarjapur Road, Bengaluru, Karnataka'),
  ('Bosch Global',  'Adugodi, Bengaluru, Karnataka'),
  ('Tata Consultancy Services', 'Airoli, Navi Mumbai, Maharashtra');

INSERT INTO organisation_hr (first_name, last_name, email, contact_number, organisation_id) VALUES
  ('Asha',  'Rao',    'asha.rao@infosys.example.com', '9876543210', 1),
  ('Vikram','Shetty', 'vikram.s@wipro.example.com',   '9123456780', 2),
  ('Meera', 'Nair',   'meera.nair@bosch.example.com', '9988776655', 3),
  ('Rohit', 'Patil',  'rohit.p@tcs.example.com',      '9012345678', 4),
  ('Sana',  'Khan',   'sana.k@tcs.example.com',       '9090909090', 4);
