package edu.iiitb.erp.service;

import edu.iiitb.erp.dto.*;
import edu.iiitb.erp.entity.Organisation;
import edu.iiitb.erp.entity.OrganisationHR;
import edu.iiitb.erp.exception.*;
import edu.iiitb.erp.repository.OrganisationHrRepository;
import edu.iiitb.erp.repository.OrganisationRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

@Service
public class OrganisationService {

    private final OrganisationRepository orgRepo;
    private final OrganisationHrRepository hrRepo;

    public OrganisationService(OrganisationRepository orgRepo, OrganisationHrRepository hrRepo) {
        this.orgRepo = orgRepo;
        this.hrRepo = hrRepo;
    }

    // ---------- read / search ----------
    @Transactional(readOnly = true)
    public PageResponse<OrganisationResponse> search(String q, int page, int size) {
        if (q != null && q.length() > 100) {
            throw new BusinessRuleException("Search text must be at most 100 characters");
        }
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        Page<Organisation> result = orgRepo.search(likePattern(q),
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.ASC, "name")));
        return new PageResponse<>(result.getContent().stream().map(OrganisationResponse::of).toList(),
                result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public OrganisationResponse get(Integer id) {
        return OrganisationResponse.of(find(id));
    }

    // ---------- create ----------
    @Transactional
    public OrganisationResponse register(OrganisationRequest req) {
        String name = req.name().trim();
        if (orgRepo.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("name", "An organisation named '" + name + "' already exists");
        }
        Set<String> seen = new HashSet<>();
        for (int i = 0; i < req.hrContacts().size(); i++) {
            String email = req.hrContacts().get(i).email().trim().toLowerCase(Locale.ROOT);
            if (!seen.add(email)) {
                throw new DuplicateResourceException("hrContacts[" + i + "].email", "HR email '" + email + "' is repeated in this form");
            }
            if (hrRepo.existsByEmailIgnoreCase(email)) {
                throw new DuplicateResourceException("hrContacts[" + i + "].email", "HR email '" + email + "' is already used");
            }
        }
        Organisation o = new Organisation();
        o.setName(name);
        o.setAddress(req.address().trim());
        req.hrContacts().forEach(h -> o.addHr(toEntity(new OrganisationHR(), h)));
        return OrganisationResponse.of(orgRepo.save(o));
    }

    // ---------- update ----------
    @Transactional
    public OrganisationResponse update(Integer id, OrganisationUpdateRequest req) {
        Organisation o = find(id);
        String name = req.name().trim();
        if (orgRepo.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new DuplicateResourceException("name", "An organisation named '" + name + "' already exists");
        }
        o.setName(name);
        o.setAddress(req.address().trim());
        return OrganisationResponse.of(orgRepo.save(o));
    }

    // ---------- delete ----------
    @Transactional
    public void delete(Integer id) {
        Organisation o = find(id);
        orgRepo.delete(o); // HR contacts are removed by cascade
    }

    // ---------- HR contacts ----------
    @Transactional
    public HrResponse addHr(Integer orgId, HrRequest req) {
        Organisation o = find(orgId);
        String email = req.email().trim();
        if (hrRepo.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("email", "HR email '" + email + "' is already used");
        }
        OrganisationHR hr = toEntity(new OrganisationHR(), req);
        o.addHr(hr);
        orgRepo.saveAndFlush(o);
        return HrResponse.of(hr);
    }

    @Transactional
    public HrResponse updateHr(Integer orgId, Integer hrId, HrRequest req) {
        OrganisationHR hr = findHr(orgId, hrId);
        String email = req.email().trim();
        if (hrRepo.existsByEmailIgnoreCaseAndIdNot(email, hrId)) {
            throw new DuplicateResourceException("email", "HR email '" + email + "' is already used");
        }
        return HrResponse.of(hrRepo.save(toEntity(hr, req)));
    }

    @Transactional
    public void removeHr(Integer orgId, Integer hrId) {
        Organisation o = find(orgId);
        OrganisationHR hr = findHr(orgId, hrId);
        if (o.getHrContacts().size() <= 1) {
            throw new BusinessRuleException("An organisation needs at least one HR contact");
        }
        o.getHrContacts().remove(hr); // orphanRemoval deletes the row
    }

    // ---------- helpers ----------
    private Organisation find(Integer id) {
        return orgRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Organisation not found"));
    }

    private OrganisationHR findHr(Integer orgId, Integer hrId) {
        OrganisationHR hr = hrRepo.findById(hrId).orElseThrow(() -> new ResourceNotFoundException("HR contact not found"));
        if (!hr.getOrganisation().getId().equals(orgId)) {
            throw new ResourceNotFoundException("HR contact not found");
        }
        return hr;
    }

    private OrganisationHR toEntity(OrganisationHR hr, HrRequest r) {
        hr.setFirstName(r.firstName().trim());
        hr.setLastName(r.lastName() == null || r.lastName().isBlank() ? null : r.lastName().trim());
        hr.setEmail(r.email().trim());
        hr.setContactNumber(r.contactNumber().trim());
        return hr;
    }

    /** '!' escapes LIKE wildcards so users can search for literal % and _ */
    private String likePattern(String q) {
        if (q == null || q.isBlank()) return "%";
        String e = q.trim().toLowerCase(Locale.ROOT)
                .replace("!", "!!").replace("%", "!%").replace("_", "!_");
        return "%" + e + "%";
    }
}
