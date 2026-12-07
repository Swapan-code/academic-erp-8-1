package edu.iiitb.erp.security;

import edu.iiitb.erp.entity.Employee;
import edu.iiitb.erp.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * After Google verifies the person, map the Google email to an Employee.
 * Employee in the admin department (Outreach) -> ROLE_ADMIN, any other employee -> ROLE_USER,
 * unknown email -> login rejected.
 */
@Service
public class EmployeeOidcUserService extends OidcUserService {

    private final EmployeeRepository employees;
    private final String adminDepartment;

    public EmployeeOidcUserService(EmployeeRepository employees, @Value("${app.admin-department}") String adminDepartment) {
        this.employees = employees;
        this.adminDepartment = adminDepartment;
    }

    @Override
    public OidcUser loadUser(OidcUserRequest request) throws OAuth2AuthenticationException {
        OidcUser google = super.loadUser(request);
        String email = google.getEmail();
        Employee emp = email == null ? null : employees.findByEmailIgnoreCase(email).orElse(null);
        if (emp == null) {
            throw new OAuth2AuthenticationException(new OAuth2Error("not_registered"), "Email is not a registered employee");
        }
        boolean admin = emp.getDepartment() != null
                && adminDepartment.equalsIgnoreCase(emp.getDepartment().getName());
        String role = admin ? "ROLE_ADMIN" : "ROLE_USER";
        return new DefaultOidcUser(List.of(new SimpleGrantedAuthority(role)), google.getIdToken(), google.getUserInfo());
    }
}
