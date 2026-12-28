package com.ritaalshoufi.portfolio.claims;

import java.util.List;

public record CheckResult(Decision decision, String message, List<RuleOutcome> rules) {

    public record RuleOutcome(String when, String then, boolean fired) {
    }
}
