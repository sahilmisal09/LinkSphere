
package com.linksphere.controller;

import com.linksphere.service.UrlService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RedirectControllerTest {

    @Mock
    UrlService urlService;

    @InjectMocks
    RedirectController redirectController;

    @Test
    void redirectReturnsFoundResponse() {
        when(urlService.getOriginalUrl("ABC1234"))
                .thenReturn("https://example.com");

        var response = redirectController.redirect("ABC1234");

        assertEquals(HttpStatus.FOUND, response.getStatusCode());
        assertEquals(
                "https://example.com",
                response.getHeaders().getFirst(HttpHeaders.LOCATION)
        );
    }

    @Test
    void redirectUsesCorrectShortCode() {
        when(urlService.getOriginalUrl("XYZ9876"))
                .thenReturn("https://google.com");

        redirectController.redirect("XYZ9876");

        verify(urlService).getOriginalUrl("XYZ9876");
    }
}
