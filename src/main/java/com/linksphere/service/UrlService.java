
package com.linksphere.service;

import com.linksphere.dto.CreateUrlRequest;
import com.linksphere.dto.UrlResponse;
import com.linksphere.entity.Url;
import com.linksphere.entity.User;
import com.linksphere.exception.ResourceNotFoundException;
import com.linksphere.repository.UrlRepository;
import com.linksphere.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.security.SecureRandom;
import java.util.List;

@Service
public class UrlService {

    private static final String ALPHABET =
            "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

    private static final int CODE_LENGTH = 7;

    private final UrlRepository urlRepository;
    private final UserRepository userRepository;

    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    public UrlService(
            UrlRepository urlRepository,
            UserRepository userRepository) {

        this.urlRepository = urlRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public UrlResponse create(CreateUrlRequest request, String email) {

        User user = findUserByEmail(email);

        String normalizedUrl =
                validateAndNormalizeUrl(request.originalUrl());

        String code = generateUniqueCode();

        Url saved = urlRepository.save(
                new Url(normalizedUrl, code, user)
        );

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<UrlResponse> findAll(String email) {

        User user = findUserByEmail(email);

        return urlRepository.findAllByUserId(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public UrlResponse findByCode(String code, String email) {

        User user = findUserByEmail(email);

        Url url = urlRepository
                .findByShortCodeAndUserId(code, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Short URL not found"));

        return toResponse(url);
    }

    // Public redirect lookup with Redis caching
    @Cacheable(cacheNames = "urlRedirects", key = "#code")
    @Transactional(readOnly = true)
    public String getOriginalUrl(String code) {

        return urlRepository.findByShortCode(code)
                .map(Url::getOriginalUrl)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Short URL not found"));
    }

    // Evict cached URL after successful deletion
    @CacheEvict(cacheNames = "urlRedirects", key = "#code")
    @Transactional
    public void delete(String code, String email) {

        User user = findUserByEmail(email);

        Url url = urlRepository
                .findByShortCodeAndUserId(code, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Short URL not found"));

        urlRepository.delete(url);
    }

    private User findUserByEmail(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    private String validateAndNormalizeUrl(String value) {

        try {
            URI uri = URI.create(value.trim());

            String scheme = uri.getScheme();

            if (scheme == null ||
                    !(scheme.equalsIgnoreCase("http")
                            || scheme.equalsIgnoreCase("https")) ||
                    uri.getHost() == null) {

                throw new IllegalArgumentException();
            }

            return uri.toString();

        } catch (IllegalArgumentException ex) {

            throw new IllegalArgumentException(
                    "Please provide a valid HTTP or HTTPS URL");
        }
    }

    private String generateUniqueCode() {

        for (int attempt = 0; attempt < 10; attempt++) {

            StringBuilder code = new StringBuilder(CODE_LENGTH);

            for (int i = 0; i < CODE_LENGTH; i++) {

                code.append(
                        ALPHABET.charAt(
                                secureRandom.nextInt(ALPHABET.length())
                        )
                );
            }

            if (!urlRepository.existsByShortCode(code.toString())) {
                return code.toString();
            }
        }

        throw new IllegalStateException(
                "Could not generate a unique short code. Please retry.");
    }

    private UrlResponse toResponse(Url url) {

        String normalizedBase = baseUrl.endsWith("/")
                ? baseUrl.substring(0, baseUrl.length() - 1)
                : baseUrl;

        return new UrlResponse(
                url.getShortCode(),
                url.getOriginalUrl(),
                normalizedBase + "/" + url.getShortCode(),
                url.getCreatedAt()
        );
    }
}
