# Academic ERP - Use Case 8.1: Organisation Registration (MT2026103)

Outreach employees register organisations with HR contacts, and view, search, modify and delete them.
Google OAuth login with two roles: **ADMIN** (employee of the Outreach department) and **USER** (any other employee, view and search only).

Stack: Spring Boot 3 (Java 17+), Spring Security OAuth2, JPA, MySQL 8, React 18 + Vite.

## 1. Database
```
mysql -u root -p < db/create_academic_erp_8_1.sql
mysql -u root -p < db/alter_academic_erp_8_1.sql
mysql -u root -p < db/insert_academic_erp_8_1.sql
```
Before running the insert script, replace `outreach.admin@gmail.com` (ADMIN) and `normal.user@gmail.com` (USER) with your two real Gmail accounts.

## 2. Google OAuth client
1. Google Cloud Console > APIs & Services > Credentials > Create OAuth client ID (Web application).
2. Authorised redirect URI: `http://localhost:5173/login/oauth2/code/google`
3. Add both demo Gmail accounts as test users on the consent screen.

## 3. Run the backend
```
cd backend
export DB_USER=root DB_PASSWORD=yourpassword
export GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=...
mvn spring-boot:run
```

## 4. Run the frontend
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 (always use this URL, not :8080; Vite proxies /api and /oauth2 to the backend).

## Where things live
| Concern | File |
|---|---|
| REST endpoints and role checks | `controller/OrganisationController.java` |
| Business rules (duplicates, last HR, delete restriction, search) | `service/OrganisationService.java` |
| Search query | `repository/OrganisationRepository.java` |
| Request validation rules | `dto/*Request.java` (server), `frontend/src/validate.js` (client) |
| Role mapping (Outreach => ADMIN) | `security/EmployeeOidcUserService.java`, `app.admin-department` property |
| Security, CSRF, 401/403 JSON | `security/SecurityConfig.java` |
| Error to HTTP status mapping | `exception/GlobalExceptionHandler.java` |
| Screens | `frontend/src/OrganisationList / Form / Detail.jsx` |

## Quick API check (after login the session cookie is needed, so use the browser)
`GET /api/organisations?q=tata&page=0&size=10`, `POST /api/organisations`, `PUT /api/organisations/{id}`,
`DELETE /api/organisations/{id}`, `POST|PUT|DELETE /api/organisations/{id}/hr[/{hrId}]`.
