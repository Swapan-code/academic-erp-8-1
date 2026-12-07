package edu.iiitb.erp.controller;

import edu.iiitb.erp.dto.*;
import edu.iiitb.erp.service.OrganisationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/organisations")
public class OrganisationController {

    private final OrganisationService service;

    public OrganisationController(OrganisationService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','USER')")
    public PageResponse<OrganisationResponse> list(@RequestParam(required = false) String q,
                                                   @RequestParam(defaultValue = "0") int page,
                                                   @RequestParam(defaultValue = "10") int size) {
        return service.search(q, page, size);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','USER')")
    public OrganisationResponse get(@PathVariable Integer id) {
        return service.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public OrganisationResponse register(@Valid @RequestBody OrganisationRequest req) {
        return service.register(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public OrganisationResponse update(@PathVariable Integer id, @Valid @RequestBody OrganisationUpdateRequest req) {
        return service.update(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }

    @PostMapping("/{id}/hr")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public HrResponse addHr(@PathVariable Integer id, @Valid @RequestBody HrRequest req) {
        return service.addHr(id, req);
    }

    @PutMapping("/{id}/hr/{hrId}")
    @PreAuthorize("hasRole('ADMIN')")
    public HrResponse updateHr(@PathVariable Integer id, @PathVariable Integer hrId, @Valid @RequestBody HrRequest req) {
        return service.updateHr(id, hrId, req);
    }

    @DeleteMapping("/{id}/hr/{hrId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void removeHr(@PathVariable Integer id, @PathVariable Integer hrId) {
        service.removeHr(id, hrId);
    }
}
