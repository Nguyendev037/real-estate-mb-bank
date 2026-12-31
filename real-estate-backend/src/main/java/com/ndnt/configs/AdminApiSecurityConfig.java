package com.ndnt.configs;

import com.ndnt.filters.JwtFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

/** Quyền của khu quản trị. Mặc định chỉ quản trị viên; nhân viên được mở đúng những gì liệt kê ở đây. */
@Configuration
@RequiredArgsConstructor
public class AdminApiSecurityConfig {
    private static final String BASE = "/api/secure/admin";

    private final JwtFilter jwtFilter;
    private final CorsConfigurationSource corsConfigurationSource;

    @Bean
    @Order(0)
    public SecurityFilterChain adminApiSecurityFilterChain(HttpSecurity http) throws Exception {
        http.securityMatcher(BASE + "/**")
                .cors(config -> config.configurationSource(corsConfigurationSource))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(BASE + "/catalogs/roles").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, BASE + "/workspace", BASE + "/schedule", BASE + "/catalogs/*",
                                BASE + "/properties", BASE + "/properties/counts", BASE + "/properties/{id}", BASE + "/properties/{id}/review", BASE + "/interactions")
                        .hasAnyRole("STAFF", "ADMIN")
                        .requestMatchers(HttpMethod.POST, BASE + "/properties", BASE + "/interactions").hasAnyRole("STAFF", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, BASE + "/properties/{id}", BASE + "/interactions/{id}").hasAnyRole("STAFF", "ADMIN")
                        .anyRequest().hasRole("ADMIN"))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
