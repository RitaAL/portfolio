package com.ritaalshoufi.portfolio.skills;

import java.util.List;

/** A skill and the places on the site that mention it. */
public record Skill(String name, String group, List<String> usedIn) {
}
