package com.ritaalshoufi.portfolio.rules;

import java.util.List;

public record RunResult(List<String> actions, List<Outcome> outcomes) {

    public record Outcome(boolean fired, String reason) {
    }
}
