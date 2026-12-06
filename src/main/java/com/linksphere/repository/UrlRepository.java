
package com.linksphere.repository;

import com.linksphere.entity.Url;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UrlRepository extends JpaRepository<Url, Long> {

    Optional<Url> findByShortCode(String shortCode);

    Optional<Url> findByShortCodeAndUserId(String shortCode, Long userId);

    List<Url> findAllByUserId(Long userId);

    boolean existsByShortCode(String shortCode);

    void deleteByShortCode(String shortCode);
}
