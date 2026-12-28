package com.ritaalshoufi.portfolio.web;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import com.ritaalshoufi.portfolio.claims.Claim;
import com.ritaalshoufi.portfolio.claims.ClaimChecker;
import com.ritaalshoufi.portfolio.profile.Profile;

@Controller
class PageController {

    /** Shown when the page opens, so the demo starts with a rule already fired. */
    private static final Claim FIRST_CLAIM =
            new Claim(Claim.Service.MRI_SCAN, Claim.Sex.FEMALE, 34, false);

    private final Profile profile;
    private final ClaimChecker checker;

    PageController(Profile profile, ClaimChecker checker) {
        this.profile = profile;
        this.checker = checker;
    }

    @GetMapping("/")
    String home(Model model) {
        model.addAttribute("profile", profile);
        model.addAttribute("result", checker.check(FIRST_CLAIM));
        return "index";
    }
}
