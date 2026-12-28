package com.ritaalshoufi.portfolio.claims;

import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;

/** Runs a claim through a few sample rules. The rules are examples, not real payer rules. */
@Service
public class ClaimChecker {

    private static final int ADULT_CARE_AGE = 14;

    private final List<ClaimRule> rules = List.of(
            new ClaimRule("Maternity scan and patient is male", "Reject the claim", Decision.REJECTED,
                    c -> c.service() == Claim.Service.MATERNITY_SCAN && c.sex() == Claim.Sex.MALE),
            new ClaimRule("Child check-up and patient is 14 or older", "Reject the claim", Decision.REJECTED,
                    c -> c.service() == Claim.Service.CHILD_CHECKUP && c.age() >= ADULT_CARE_AGE),
            new ClaimRule("MRI scan without prior approval", "Send to review", Decision.REVIEW,
                    c -> c.service() == Claim.Service.MRI_SCAN && !c.approved()));

    public CheckResult check(Claim claim) {
        Decision decision = rules.stream()
                .filter(rule -> rule.matches(claim))
                .map(ClaimRule::decision)
                .max(Comparator.naturalOrder())
                .orElse(Decision.ACCEPTED);

        List<CheckResult.RuleOutcome> outcomes = rules.stream()
                .map(rule -> new CheckResult.RuleOutcome(rule.when(), rule.then(), rule.matches(claim)))
                .toList();

        return new CheckResult(decision, messageFor(decision), outcomes);
    }

    private static String messageFor(Decision decision) {
        return switch (decision) {
            case ACCEPTED -> "Accepted: no rule fired";
            case REVIEW -> "Needs review";
            case REJECTED -> "Rejected";
        };
    }
}
