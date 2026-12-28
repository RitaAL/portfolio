package com.ritaalshoufi.portfolio.web;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ritaalshoufi.portfolio.profile.Profile;
import com.ritaalshoufi.portfolio.rules.RuleEngine;
import com.ritaalshoufi.portfolio.rules.RunRequest;
import com.ritaalshoufi.portfolio.rules.RunResult;
import com.ritaalshoufi.portfolio.skills.Skill;
import com.ritaalshoufi.portfolio.skills.SkillService;

@RestController
@RequestMapping("/api")
class ApiController {

    private final Profile profile;
    private final SkillService skills;
    private final RuleEngine engine;

    ApiController(Profile profile, SkillService skills, RuleEngine engine) {
        this.profile = profile;
        this.skills = skills;
        this.engine = engine;
    }

    @GetMapping("/profile")
    Profile profile() {
        return profile;
    }

    @GetMapping("/projects")
    List<Profile.Project> projects() {
        return profile.projects();
    }

    @GetMapping("/skills")
    List<Skill> skills(@RequestParam(name = "q", defaultValue = "") String q) {
        return skills.find(q);
    }

    @PostMapping("/rules/run")
    RunResult run(@Valid @RequestBody RunRequest request) {
        return engine.run(request);
    }
}
