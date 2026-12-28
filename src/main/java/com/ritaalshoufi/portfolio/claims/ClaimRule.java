package com.ritaalshoufi.portfolio.claims;

import java.util.function.Predicate;

/** One rule: when the condition holds, then the claim gets this decision. */
record ClaimRule(String when, String then, Decision decision, Predicate<Claim> condition) {

    boolean matches(Claim claim) {
        return condition.test(claim);
    }
}
