package edu.iiitb.erp.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

import java.io.IOException;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final ObjectMapper mapper = new ObjectMapper();

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, EmployeeOidcUserService userService,
                                    @Value("${app.frontend-url}") String frontendUrl) throws Exception {
        http
            // SPA-friendly CSRF: token in XSRF-TOKEN cookie, echoed in X-XSRF-TOKEN header
            .csrf(csrf -> csrf.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                    .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler()))
            .authorizeHttpRequests(a -> a
                    .requestMatchers("/oauth2/**", "/login/**", "/error").permitAll()
                    .requestMatchers("/api/**").authenticated()
                    .anyRequest().permitAll())
            .oauth2Login(o -> o
                    .userInfoEndpoint(u -> u.oidcUserService(userService))
                    .defaultSuccessUrl(frontendUrl + "/", true)
                    .failureHandler((req, res, ex) -> {
                        String reason = ex.getMessage() != null && ex.getMessage().contains("not a registered")
                                ? "not_registered" : "failed";
                        res.sendRedirect(frontendUrl + "/?loginError=" + reason);
                    }))
            .logout(l -> l.logoutUrl("/api/logout")
                    .logoutSuccessHandler((req, res, auth) -> res.setStatus(HttpStatus.NO_CONTENT.value())))
            .exceptionHandling(e -> e
                    .authenticationEntryPoint((req, res, ex) -> json(res, 401, "Unauthorized", "Please sign in with Google"))
                    .accessDeniedHandler((req, res, ex) -> json(res, 403, "Forbidden", "You do not have permission to do this")));
        return http.build();
    }

    private void json(HttpServletResponse res, int status, String error, String message) throws IOException {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("timestamp", Instant.now().toString());
        m.put("status", status);
        m.put("error", error);
        m.put("message", message);
        m.put("fieldErrors", List.of());
        res.setStatus(status);
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        mapper.writeValue(res.getOutputStream(), m);
    }
}
