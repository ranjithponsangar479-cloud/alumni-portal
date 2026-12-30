package com.esec.alumni.repository;

import com.esec.alumni.model.AlumniProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AlumniProfileRepository extends JpaRepository<AlumniProfile, Long> {

    /** Verified alumni directory with optional multi-filter — mirrors the frontend search. */
    @Query("""
        SELECT p FROM AlumniProfile p
        JOIN p.user u
        WHERE u.verified = true AND u.role = 'ALUMNI'
          AND (:q IS NULL OR LOWER(u.name) LIKE LOWER(CONCAT('%', :q, '%'))
                          OR LOWER(p.company) LIKE LOWER(CONCAT('%', :q, '%'))
                          OR LOWER(p.jobRole) LIKE LOWER(CONCAT('%', :q, '%'))
                          OR LOWER(p.city) LIKE LOWER(CONCAT('%', :q, '%')))
          AND (:batch IS NULL OR p.graduationYear = :batch)
          AND (:dept IS NULL OR p.department = :dept)
          AND (:company IS NULL OR LOWER(p.company) LIKE LOWER(CONCAT('%', :company, '%')))
          AND (:city IS NULL OR LOWER(p.city) LIKE LOWER(CONCAT('%', :city, '%')))
        ORDER BY p.createdAt DESC
        """)
    List<AlumniProfile> searchDirectory(@Param("q") String q,
                                        @Param("batch") Integer batch,
                                        @Param("dept") String dept,
                                        @Param("company") String company,
                                        @Param("city") String city);

    Optional<AlumniProfile> findByUserId(Long userId);
    List<AlumniProfile> findByUserVerifiedTrue();
}
