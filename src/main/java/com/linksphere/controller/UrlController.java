package com.linksphere.controller;

import com.linksphere.dto.CreateUrlRequest;
import com.linksphere.dto.UrlResponse;
import com.linksphere.service.UrlService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<UrlResponse> create(@Valid @RequestBody CreateUrlRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(urlService.create(request));
    }

    @GetMapping
    public List<UrlResponse> findAll() {
        return urlService.findAll();
    }

    @GetMapping("/{code}")
    public UrlResponse findByCode(@PathVariable String code) {
        return urlService.findByCode(code);
    }

    @DeleteMapping("/{code}")
    public ResponseEntity<Void> delete(@PathVariable String code) {
        urlService.delete(code);
        return ResponseEntity.noContent().build();
    }
}
