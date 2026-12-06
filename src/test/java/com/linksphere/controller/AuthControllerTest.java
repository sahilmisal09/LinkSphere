
package com.linksphere.controller;

import com.linksphere.dto.AuthResponse;
import com.linksphere.dto.LoginRequest;
import com.linksphere.dto.RegisterRequest;
import com.linksphere.service.AuthService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    AuthService authService;

    @InjectMocks
    AuthController authController;

    @Test
    void registerReturnsCreatedResponse() {
        RegisterRequest request = new RegisterRequest();

        AuthResponse response = new AuthResponse(
                "token", 1L, "Test User", "test@example.com"
        );

        when(authService.register(request)).thenReturn(response);

        var result = authController.register(request);

        assertEquals(HttpStatus.CREATED, result.getStatusCode());
        assertEquals(response, result.getBody());
    }

    @Test
    void loginReturnsOkResponse() {
        LoginRequest request = new LoginRequest();

        AuthResponse response = new AuthResponse(
                "token", 1L, "Test User", "test@example.com"
        );

        when(authService.login(request)).thenReturn(response);

        var result = authController.login(request);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertEquals(response, result.getBody());
    }
}
