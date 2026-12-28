package com.ritaalshoufi.portfolio.claims;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

import com.ritaalshoufi.portfolio.claims.Claim.Service;
import com.ritaalshoufi.portfolio.claims.Claim.Sex;

class ClaimCheckerTest {

    private final ClaimChecker checker = new ClaimChecker();

    @Test
    void acceptsAClaimThatBreaksNoRule() {
        assertDecision(Decision.ACCEPTED, new Claim(Service.GENERAL_VISIT, Sex.MALE, 40, false));
        assertDecision(Decision.ACCEPTED, new Claim(Service.MRI_SCAN, Sex.FEMALE, 34, true));
    }

    @Test
    void rejectsAMaternityScanForAMalePatient() {
        assertDecision(Decision.REJECTED, new Claim(Service.MATERNITY_SCAN, Sex.MALE, 30, true));
    }

    @Test
    void childCheckupStopsAtFourteen() {
        assertDecision(Decision.ACCEPTED, new Claim(Service.CHILD_CHECKUP, Sex.FEMALE, 13, false));
        assertDecision(Decision.REJECTED, new Claim(Service.CHILD_CHECKUP, Sex.FEMALE, 14, false));
    }

    @Test
    void sendsAnMriWithoutApprovalToReview() {
        assertDecision(Decision.REVIEW, new Claim(Service.MRI_SCAN, Sex.FEMALE, 34, false));
    }

    private void assertDecision(Decision expected, Claim claim) {
        assertEquals(expected, checker.check(claim).decision());
    }
}
