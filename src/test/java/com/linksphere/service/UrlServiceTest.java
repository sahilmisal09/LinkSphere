
package com.linksphere.service;

import com.linksphere.dto.CreateUrlRequest;
import com.linksphere.entity.Url;
import com.linksphere.entity.User;
import com.linksphere.exception.ResourceNotFoundException;
import com.linksphere.repository.UrlRepository;
import com.linksphere.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UrlServiceTest {

    @Mock
    private UrlRepository urlRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UrlService urlService;

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);
        user.setName("Test User");
        user.setEmail("test@example.com");

        ReflectionTestUtils.setField(
                urlService,
                "baseUrl",
                "http://localhost:8080"
        );
    }

    @Test
    void createUrlSuccessfully() {

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        when(urlRepository.existsByShortCode(any()))
                .thenReturn(false);

        when(urlRepository.save(any(Url.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = urlService.create(
                new CreateUrlRequest("https://example.com"),
                "test@example.com"
        );

        assertNotNull(response);

        ArgumentCaptor<Url> captor =
                ArgumentCaptor.forClass(Url.class);

        verify(urlRepository).save(captor.capture());

        Url savedUrl = captor.getValue();

        assertEquals("https://example.com", savedUrl.getOriginalUrl());
        assertEquals(7, savedUrl.getShortCode().length());
        assertEquals(1L, savedUrl.getUser().getId());
    }

    @Test
    void createUrlWithInvalidProtocolThrowsException() {

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        assertThrows(
                IllegalArgumentException.class,
                () -> urlService.create(
                        new CreateUrlRequest("ftp://example.com"),
                        "test@example.com"
                )
        );

        verify(urlRepository, never()).save(any());
    }

    @Test
    void getOriginalUrlSuccessfully() {

        Url url = new Url(
                "https://example.com",
                "ABC1234",
                user
        );

        when(urlRepository.findByShortCode("ABC1234"))
                .thenReturn(Optional.of(url));

        String result = urlService.getOriginalUrl("ABC1234");

        assertEquals("https://example.com", result);

        verify(urlRepository).findByShortCode("ABC1234");
    }

    @Test
    void getOriginalUrlWhenCodeDoesNotExistThrowsException() {

        when(urlRepository.findByShortCode("INVALID"))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> urlService.getOriginalUrl("INVALID")
        );
    }

    @Test
    void findAllUrlsForUserSuccessfully() {

        Url url = new Url(
                "https://example.com",
                "ABC1234",
                user
        );

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        when(urlRepository.findAllByUserId(1L))
                .thenReturn(List.of(url));

        var result = urlService.findAll("test@example.com");

        assertEquals(1, result.size());

        verify(urlRepository).findAllByUserId(1L);
    }

    @Test
    void deleteUrlForOwnerSuccessfully() {

        Url url = new Url(
                "https://example.com",
                "ABC1234",
                user
        );

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        when(urlRepository.findByShortCodeAndUserId("ABC1234", 1L))
                .thenReturn(Optional.of(url));

        assertDoesNotThrow(
                () -> urlService.delete("ABC1234", "test@example.com")
        );

        verify(urlRepository).delete(url);
    }
}
