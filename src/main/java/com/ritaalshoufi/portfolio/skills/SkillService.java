package com.ritaalshoufi.portfolio.skills;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import com.ritaalshoufi.portfolio.profile.Profile;

/** Links every skill to the work, projects and courses that mention it. */
@Service
public class SkillService {

    private final List<Skill> skills;

    public SkillService(Profile profile) {
        Map<String, String> places = places(profile);
        this.skills = profile.skills().stream()
                .flatMap(group -> group.items().stream()
                        .map(name -> new Skill(name, group.name(), placesMentioning(name, places))))
                .toList();
    }

    public List<Skill> all() {
        return skills;
    }

    public List<Skill> find(String text) {
        String wanted = text.strip().toLowerCase(Locale.ROOT);
        return skills.stream()
                .filter(skill -> skill.name().toLowerCase(Locale.ROOT).contains(wanted)
                        || skill.group().toLowerCase(Locale.ROOT).contains(wanted))
                .toList();
    }

    private static Map<String, String> places(Profile profile) {
        Map<String, String> places = new LinkedHashMap<>();
        profile.job().areas().forEach(area -> places.put(
                area.name() + " at " + profile.job().company(), String.join(" ", area.points())));
        profile.projects().forEach(project -> places.put(
                project.name(), project.text() + " " + String.join(", ", project.tools())));
        profile.certificates().forEach(course -> places.put(course.name(), course.name()));
        return places;
    }

    private static List<String> placesMentioning(String skill, Map<String, String> places) {
        Pattern word = Pattern.compile("(?<!\\w)" + Pattern.quote(skill) + "(?!\\w)", Pattern.CASE_INSENSITIVE);
        return places.entrySet().stream()
                .filter(place -> word.matcher(place.getValue()).find())
                .map(Map.Entry::getKey)
                .toList();
    }
}
