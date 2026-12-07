package edu.iiitb.erp.repository;

import edu.iiitb.erp.entity.Organisation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrganisationRepository extends JpaRepository<Organisation, Integer> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Integer id);

    // '!' is the LIKE escape character (a backslash is awkward across JPQL/MySQL)
    @Query(value = """
            select distinct o from Organisation o left join o.hrContacts h
            where lower(o.name) like :q escape '!'
               or lower(o.address) like :q escape '!'
               or lower(h.firstName) like :q escape '!'
               or lower(coalesce(h.lastName, '')) like :q escape '!'
               or lower(concat(h.firstName, ' ', coalesce(h.lastName, ''))) like :q escape '!'
               or lower(h.email) like :q escape '!'
            """,
           countQuery = """
            select count(distinct o) from Organisation o left join o.hrContacts h
            where lower(o.name) like :q escape '!'
               or lower(o.address) like :q escape '!'
               or lower(h.firstName) like :q escape '!'
               or lower(coalesce(h.lastName, '')) like :q escape '!'
               or lower(concat(h.firstName, ' ', coalesce(h.lastName, ''))) like :q escape '!'
               or lower(h.email) like :q escape '!'
            """)
    Page<Organisation> search(@Param("q") String q, Pageable pageable);
}
