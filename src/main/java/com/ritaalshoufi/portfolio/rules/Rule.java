package com.ritaalshoufi.portfolio.rules;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** When the field compares to the value, then do the action. */
public record Rule(
        @NotBlank @Size(max = 40) String field,
        @NotNull Operator operator,
        @NotNull @Size(max = 40) String value,
        @NotBlank @Size(max = 80) String then) {
}
