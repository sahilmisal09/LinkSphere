package com.linksphere.service;

import com.linksphere.dto.CreateUrlRequest;
import com.linksphere.dto.UrlResponse;
import com.linksphere.entity.Url;
import com.linksphere.exception.ResourceNotFoundException;
import com.linksphere.repository.UrlRepository;
import org.springframework.beans.factory.annotation.Value;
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
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    public UrlService(UrlRepository urlRepository) {
        this.urlRepository = urlRepository;
    }

    @Transactional
    public UrlResponse create(CreateUrlRequest request) {
        String normalizedUrl = validateAndNormalizeUrl(request.originalUrl());
        String code = generateUniqueCode();
        Url saved = urlRepository.save(new Url(normalizedUrl, code));
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<UrlResponse> findAll() {
        return urlRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public UrlResponse findByCode(String code) {
        Url url = urlRepository.findByShortCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Short URL not found"));
        return toResponse(url);
    }

    @Transactional(readOnly = true)
    public String getOriginalUrl(String code) {
        return urlRepository.findByShortCode(code)
                .map(Url::getOriginalUrl)
                .orElseThrow(() -> new ResourceNotFoundException("Short URL not found"));
    }

    @Transactional
    public void delete(String code) {
        Url url = urlRepository.findByShortCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Short URL not found"));
        urlRepository.delete(url);
    }

    private String validateAndNormalizeUrl(String value) {
        try {
            URI uri = URI.create(value.trim());
            String scheme = uri.getScheme();
            if (scheme == null ||
                    !(scheme.equalsIgnoreCase("http") || scheme.equalsIgnoreCase("https")) ||
                    uri.getHost() == null) {
                throw new IllegalArgumentException("Only valid HTTP or HTTPS URLs are allowed");
            }
            return uri.toString();
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Please provide a valid HTTP or HTTPS URL");
        }
    }

    private String generateUniqueCode() {
        for (int attempt = 0; attempt < 10; attempt++) {
            StringBuilder code = new StringBuilder(CODE_LENGTH);
            for (int i = 0; i < CODE_LENGTH; i++) {
                code.append(ALPHABET.charAt(secureRandom.nextInt(ALPHABET.length())));
            }
            if (!urlRepository.existsByShortCode(code.toString())) {
                return code.toString();
            }
        }
        throw new IllegalStateException("Could not generate a unique short code. Please retry.");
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
