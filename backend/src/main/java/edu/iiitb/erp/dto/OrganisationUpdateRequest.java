package edu.iiitb.erp.dto;

import jakarta.validation.constraints.*;

public record OrganisationUpdateRequest(
        @NotBlank(message = "Organisation name is required")
        @Size(min = 2, max = 150, message = "Organisation name must be 2 to 150 characters")
        String name,

        @NotBlank(message = "Address is required")
        @Size(max = 500, message = "Address must be at most 500 characters")
        String address) {
}
