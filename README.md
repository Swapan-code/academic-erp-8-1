# Academic ERP: Organisation Registration (Use Case 8.1)

Web application for the Alumni and Placement module of the Academic ERP. Employees of the Outreach department register
organisations together with their HR contacts, and can view, search, modify and delete them.

**Author:** Swapan Aggarwal (MT2026103)

## Features
- Register an organisation with its address and one or more HR contacts (first name, last name, email, contact number).
- View a paginated list of organisations and a detail page with all HR contacts.
- Search by organisation name, address, or HR name and email (partial and case-insensitive).
- Modify organisation details; add, edit and remove individual HR contacts.
- Delete an organisation together with its HR contacts, after confirmation.
- Validation on both client and server, with clear error messages instead of server errors.

## Roles (Google OAuth with RBAC)
| Role | Who | Access |
|---|---|---|
| ADMIN | Employee of the **Outreach** department | Full access: register, view, search, modify, delete |
| USER | Any other registered employee | View and search only |

After Google verifies the sign-in, the Google email is matched against the `employees` table. Unknown emails are rejected.

## Technology
Spring Boot 3 (Java 17+), Spring Security OAuth2 Client, Spring Data JPA, MySQL 8, React 18 with Vite.

## Setup

### 1. Database
Run the scripts in this order:
```
mysql -u root -p < db/create_academic_erp_8_1.sql
mysql -u root -p < db/alter_academic_erp_8_1.sql
mysql -u root -p < db/insert_academic_erp_8_1.sql
```
The insert script creates the Outreach and Estate departments and two employees: an Outreach employee (ADMIN) and an Estate
employee (USER). Their `email` values must be the Gmail addresses used to sign in.

### 2. Google OAuth client
1. In Google Cloud Console, create an OAuth client ID of type *Web application*.
2. Add both authorised redirect URIs:
   - `http://localhost:5173/login/oauth2/code/google`
   - `http://localhost:8080/login/oauth2/code/google`
3. On the OAuth consent screen, add the Admin and User Gmail accounts as test users.

### 3. Backend
Configuration is read from environment variables (no secrets are stored in the repository):

| Variable | Meaning |
|---|---|
| `DB_USER` | MySQL user (default `root`) |
| `DB_PASSWORD` | MySQL password |
| `GOOGLE_CLIENT_ID` | OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret |

```
cd backend
mvn spring-boot:run
```
The backend listens on port 8080.

### 4. Frontend
```
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**. The Vite dev server proxies `/api` and `/oauth2` to the backend, so always use this address.

## Project structure
```
db/          create_, alter_ and insert_ SQL scripts
backend/     Spring Boot application (controller, service, repository, entity, dto, security, exception)
frontend/    React application (list, register form, detail pages)
docs/        Project report
```

## Where things live
| Concern | Location |
|---|---|
| REST endpoints and role checks | `backend/.../controller/OrganisationController.java` |
| Business rules (unique name and HR email, last HR contact, search) | `backend/.../service/OrganisationService.java` |
| Search query | `backend/.../repository/OrganisationRepository.java` |
| Request validation (server / client) | `backend/.../dto/*Request.java` / `frontend/src/validate.js` |
| Role mapping (Outreach = ADMIN) | `backend/.../security/EmployeeOidcUserService.java`, property `app.admin-department` |
| Security, CSRF, JSON 401 and 403 | `backend/.../security/SecurityConfig.java` |
| Error to HTTP status mapping | `backend/.../exception/GlobalExceptionHandler.java` |
| Screens | `frontend/src/OrganisationList.jsx`, `OrganisationForm.jsx`, `OrganisationDetail.jsx` |

## REST API
| Method and path | Role | Purpose |
|---|---|---|
| `GET /api/organisations?q=&page=&size=` | ADMIN, USER | List and search |
| `GET /api/organisations/{id}` | ADMIN, USER | Organisation detail |
| `POST /api/organisations` | ADMIN | Register organisation with HR contacts |
| `PUT /api/organisations/{id}` | ADMIN | Modify name and address |
| `DELETE /api/organisations/{id}` | ADMIN | Delete organisation and its HR contacts |
| `POST /api/organisations/{id}/hr` | ADMIN | Add HR contact |
| `PUT /api/organisations/{id}/hr/{hrId}` | ADMIN | Modify HR contact |
| `DELETE /api/organisations/{id}/hr/{hrId}` | ADMIN | Remove HR contact (the last one cannot be removed) |
| `GET /api/me` | Any signed-in user | Current user and role |

Errors are returned as JSON: `{timestamp, status, error, message, fieldErrors[]}`.