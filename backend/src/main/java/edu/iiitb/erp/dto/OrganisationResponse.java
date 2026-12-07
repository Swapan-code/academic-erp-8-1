package edu.iiitb.erp.dto;

import edu.iiitb.erp.entity.Organisation;
import java.util.List;

public record OrganisationResponse(Integer id, String name, String address, List<HrResponse> hrContacts) {
    public static OrganisationResponse of(Organisation o) {
        return new OrganisationResponse(o.getId(), o.getName(), o.getAddress(),
                o.getHrContacts().stream().map(HrResponse::of).toList());
    }
}
