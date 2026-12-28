package com.ritaalshoufi.portfolio.web;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;

import com.ritaalshoufi.portfolio.profile.Profile;
import com.ritaalshoufi.portfolio.skills.SkillService;

@Controller
class PageController {

    private final Profile profile;
    private final SkillService skills;

    PageController(Profile profile, SkillService skills) {
        this.profile = profile;
        this.skills = skills;
    }

    @ModelAttribute("profile")
    Profile profile() {
        return profile;
    }

    @GetMapping("/")
    String home(Model model) {
        model.addAttribute("skills", skills.all());
        return "index";
    }

    @GetMapping("/cv")
    String cv() {
        return "cv";
    }
}
