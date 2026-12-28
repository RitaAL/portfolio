package com.ritaalshoufi.portfolio.web;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ritaalshoufi.portfolio.claims.CheckResult;
import com.ritaalshoufi.portfolio.claims.Claim;
import com.ritaalshoufi.portfolio.claims.ClaimChecker;
import com.ritaalshoufi.portfolio.profile.Profile;

@RestController
@RequestMapping("/api")
class ApiController {

    private final Profile profile;
    private final ClaimChecker checker;

    ApiController(Profile profile, ClaimChecker checker) {
        this.profile = profile;
        this.checker = checker;
    }

    @GetMapping("/profile")
    Profile profile() {
        return profile;
    }

    @PostMapping("/claims/check")
    CheckResult check(@Valid @RequestBody Claim claim) {
        return checker.check(claim);
    }
}
