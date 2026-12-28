package com.ritaalshoufi.portfolio.profile;

import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** All the text on the site. The values live in portfolio.yml. */
@ConfigurationProperties(prefix = "portfolio")
public record Profile(
        String name,
        String title,
        String location,
        String intro,
        List<String> about,
        Links links,
        List<Figure> figures,
        Job job,
        List<Project> projects,
        List<Step> journey,
        List<SkillGroup> skills,
        Education education,
        List<Certificate> certificates,
        List<Language> languages) {

    public record Links(String email, String linkedin, String github) {
    }

    public record Figure(String value, String label) {
    }

    public record Job(String company, String title, String period, List<Area> areas) {
    }

    public record Area(String name, List<String> points) {
    }

    public record Project(String name, String kind, String type, String text, List<String> did, List<String> tools) {
    }

    /** One stop of a request on its way through the application. */
    public record Step(String name, String text, String code) {
    }

    public record SkillGroup(String name, List<String> items) {
    }

    public record Education(String degree, String school, String graduated, String grade, String project) {
    }

    public record Certificate(String name, String issuer) {
    }

    public record Language(String name, String level) {
    }
}
