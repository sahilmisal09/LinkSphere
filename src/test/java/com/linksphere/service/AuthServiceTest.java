
package com.linksphere.service;

import com.linksphere.dto.AuthResponse;
import com.linksphere.dto.LoginRequest;
import com.linksphere.dto.RegisterRequest;
import com.linksphere.entity.User;
import com.linksphere.repository.UserRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    UserRepository userRepository;

    @Mock
    PasswordEncoder passwordEncoder;

    @Mock
    AuthenticationManager authenticationManager;

    @Mock
    CustomUserDetailsService userDetailsService;

    @Mock
    JwtService jwtService;

    @InjectMocks
    AuthService authService;

    @Test
    void registerSuccessfully() {
        RegisterRequest request = new RegisterRequest();
        request.setName(" Test User ");
        request.setEmail(" TEST@EXAMPLE.COM ");
        request.setPassword("password123");

        User saved = new User();
        saved.setId(1L);
        saved.setName("Test User");
        saved.setEmail("test@example.com");

        UserDetails details = mock(UserDetails.class);

        when(userRepository.existsByEmail("test@example.com"))
                .thenReturn(false);
        when(passwordEncoder.encode("password123"))
                .thenReturn("encoded-password");
        when(userRepository.save(any(User.class)))
                .thenReturn(saved);
        when(userDetailsService.loadUserByUsername("test@example.com"))
                .thenReturn(details);
        when(jwtService.generateToken(details))
                .thenReturn("test-token");

        AuthResponse response = authService.register(request);

        assertEquals("test-token", response.getToken());
        assertEquals("test@example.com", response.getEmail());
        assertEquals("Test User", response.getName());

        verify(userRepository).save(any(User.class));
    }

    @Test
    void registerDuplicateEmailThrowsException() {
        RegisterRequest request = new RegisterRequest();
        request.setName("Test User");
        request.setEmail("test@example.com");
        request.setPassword("password123");

        when(userRepository.existsByEmail("test@example.com"))
                .thenReturn(true);

        assertThrows(
                IllegalArgumentException.class,
                () -> authService.register(request)
        );

        verify(userRepository, never()).save(any());
    }

    @Test
    void loginSuccessfully() {
        LoginRequest request = new LoginRequest();
        request.setEmail(" TEST@EXAMPLE.COM ");
        request.setPassword("password123");

        User user = new User();
        user.setId(1L);
        user.setName("Test User");
        user.setEmail("test@example.com");

        UserDetails details = mock(UserDetails.class);

        when(authenticationManager.authenticate(any(
                UsernamePasswordAuthenticationToken.class
        ))).thenReturn(null);

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        when(userDetailsService.loadUserByUsername("test@example.com"))
                .thenReturn(details);

        when(jwtService.generateToken(details))
                .thenReturn("login-token");

        AuthResponse response = authService.login(request);

        assertEquals("login-token", response.getToken());
        assertEquals("test@example.com", response.getEmail());

        verify(authenticationManager).authenticate(any(
                UsernamePasswordAuthenticationToken.class
        ));
    }

    @Test
    void loginWhenUserDoesNotExistThrowsException() {
        LoginRequest request = new LoginRequest();
        request.setEmail("missing@example.com");
        request.setPassword("password123");

        when(authenticationManager.authenticate(any(
                UsernamePasswordAuthenticationToken.class
        ))).thenReturn(null);

        when(userRepository.findByEmail("missing@example.com"))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> authService.login(request)
        );
    }
}
