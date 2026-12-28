package com.ritaalshoufi.portfolio.claims;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** A made-up claim for the demo. It never holds real patient data. */
public record Claim(
        @NotNull Service service,
        @NotNull Sex sex,
        @NotNull @Min(0) @Max(120) Integer age,
        boolean approved) {

    public enum Service {
        GENERAL_VISIT, MATERNITY_SCAN, CHILD_CHECKUP, MRI_SCAN
    }

    public enum Sex {
        FEMALE, MALE
    }
}
