
package com.linksphere.controller;

import com.linksphere.dto.CreateUrlRequest;
import com.linksphere.dto.UrlResponse;
import com.linksphere.service.UrlService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/urls")
public class UrlController {

    private final UrlService urlService;

    public UrlController(UrlService urlService) {
        this.urlService = urlService;
    }

    @PostMapping
    public ResponseEntity<UrlResponse> create(
            @Valid @RequestBody CreateUrlRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(urlService.create(request, userDetails.getUsername()));
    }

    @GetMapping
    public List<UrlResponse> findAll(
            @AuthenticationPrincipal UserDetails userDetails) {

        return urlService.findAll(userDetails.getUsername());
    }

    @GetMapping("/{code}")
    public UrlResponse findByCode(
            @PathVariable String code,
            @AuthenticationPrincipal UserDetails userDetails) {

        return urlService.findByCode(code, userDetails.getUsername());
    }

    @DeleteMapping("/{code}")
    public ResponseEntity<Void> delete(
            @PathVariable String code,
            @AuthenticationPrincipal UserDetails userDetails) {

        urlService.delete(code, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
