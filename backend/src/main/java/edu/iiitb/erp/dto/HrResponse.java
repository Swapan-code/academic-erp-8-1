package edu.iiitb.erp.dto;

import edu.iiitb.erp.entity.OrganisationHR;

public record HrResponse(Integer id, String firstName, String lastName, String email, String contactNumber) {
    public static HrResponse of(OrganisationHR h) {
        return new HrResponse(h.getId(), h.getFirstName(), h.getLastName(), h.getEmail(), h.getContactNumber());
    }
}
