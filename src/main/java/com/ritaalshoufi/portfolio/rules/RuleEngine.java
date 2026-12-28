package com.ritaalshoufi.portfolio.rules;

import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

import org.springframework.stereotype.Service;

/** A small rule engine: checks every rule against the facts and explains each result. */
@Service
public class RuleEngine {

    public RunResult run(RunRequest request) {
        List<RunResult.Outcome> outcomes = request.rules().stream()
                .map(rule -> check(rule, request.facts()))
                .toList();

        List<String> actions = IntStream.range(0, outcomes.size())
                .filter(i -> outcomes.get(i).fired())
                .mapToObj(i -> request.rules().get(i).then())
                .distinct()
                .toList();

        return new RunResult(actions, outcomes);
    }

    private RunResult.Outcome check(Rule rule, Map<String, String> facts) {
        String actual = facts.get(rule.field());
        if (actual == null) {
            return new RunResult.Outcome(false, "There is no fact called " + rule.field());
        }
        boolean fired = rule.operator().matches(actual, rule.value());
        String reason = "%s is %s, and the rule needs: %s %s".formatted(
                rule.field(), actual, rule.operator().words(), rule.value());
        return new RunResult.Outcome(fired, reason);
    }
}
