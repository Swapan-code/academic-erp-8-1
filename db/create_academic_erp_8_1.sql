CREATE DATABASE IF NOT EXISTS academic_erp;
USE academic_erp;

CREATE TABLE departments (
  department_id INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  capacity      INT NOT NULL,
  CONSTRAINT uq_departments_name UNIQUE (name)
);

CREATE TABLE employees (
  employee_id     INT AUTO_INCREMENT PRIMARY KEY,
  first_name      VARCHAR(100) NOT NULL,
  last_name       VARCHAR(100),
  email           VARCHAR(150) NOT NULL,
  title           VARCHAR(100),
  photograph_path VARCHAR(255),
  department      INT NOT NULL,
  CONSTRAINT uq_employees_email UNIQUE (email),
  CONSTRAINT fk_employees_department
    FOREIGN KEY (department) REFERENCES departments (department_id)
);

CREATE TABLE organisations (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(150) NOT NULL,
  address VARCHAR(500) NOT NULL,
  CONSTRAINT uq_organisations_name UNIQUE (name)
);

CREATE TABLE organisation_hr (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  first_name      VARCHAR(100) NOT NULL,
  last_name       VARCHAR(100),
  email           VARCHAR(150) NOT NULL,
  contact_number  VARCHAR(10)  NOT NULL,
  organisation_id INT NOT NULL,
  CONSTRAINT uq_org_hr_email UNIQUE (email),
  CONSTRAINT fk_org_hr_organisation
    FOREIGN KEY (organisation_id) REFERENCES organisations (id)
    ON DELETE CASCADE
);
