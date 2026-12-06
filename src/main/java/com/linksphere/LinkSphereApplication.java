package com.linksphere;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class LinkSphereApplication {

    public static void main(String[] args) {
        SpringApplication.run(LinkSphereApplication.class, args);
    }
}