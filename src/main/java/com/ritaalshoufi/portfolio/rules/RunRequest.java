package com.ritaalshoufi.portfolio.rules;

import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RunRequest(
        @NotNull @Size(max = 10) Map<String, @NotNull @Size(max = 40) String> facts,
        @NotNull @Size(max = 8) List<@NotNull @Valid Rule> rules) {
}
