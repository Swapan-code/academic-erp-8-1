package edu.iiitb.erp.dto;

import jakarta.validation.constraints.*;

public record HrRequest(
        @NotBlank(message = "First name is required")
        @Size(max = 100, message = "First name must be at most 100 characters")
        @Pattern(regexp = "^[\\p{L} .'-]*$", message = "First name contains invalid characters")
        String firstName,

        @Size(max = 100, message = "Last name must be at most 100 characters")
        @Pattern(regexp = "^[\\p{L} .'-]*$", message = "Last name contains invalid characters")
        String lastName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 150, message = "Email must be at most 150 characters")
        String email,

        @NotBlank(message = "Contact number is required")
        @Pattern(regexp = "^[0-9]{10}$", message = "Contact number must be 10 digits")
        String contactNumber) {
}
