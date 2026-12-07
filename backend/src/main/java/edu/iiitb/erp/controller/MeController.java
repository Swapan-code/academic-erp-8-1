package edu.iiitb.erp.controller;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class MeController {

    @GetMapping("/api/me")
    public Map<String, String> me(Authentication auth) {
        OidcUser user = (OidcUser) auth.getPrincipal();
        String role = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")) ? "ADMIN" : "USER";
        return Map.of("email", String.valueOf(user.getEmail()), "name", String.valueOf(user.getFullName()), "role", role);
    }
}
