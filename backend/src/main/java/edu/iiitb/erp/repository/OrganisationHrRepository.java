package edu.iiitb.erp.repository;

import edu.iiitb.erp.entity.OrganisationHR;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrganisationHrRepository extends JpaRepository<OrganisationHR, Integer> {
    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Integer id);
}
