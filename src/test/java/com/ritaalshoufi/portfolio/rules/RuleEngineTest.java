package com.ritaalshoufi.portfolio.rules;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

class RuleEngineTest {

    private final RuleEngine engine = new RuleEngine();

    @Test
    void collectsTheActionsOfTheRulesThatFire() {
        RunResult result = run(
                new Rule("total", Operator.GREATER_THAN, "100", "Free delivery"),
                new Rule("total", Operator.LESS_THAN, "50", "Suggest more items"),
                new Rule("member", Operator.EQUALS, "yes", "Add a discount"));

        assertEquals(List.of("Free delivery", "Add a discount"), result.actions());
    }

    @Test
    void theLimitItselfIsNotMoreThanTheLimit() {
        assertFalse(run(new Rule("total", Operator.GREATER_THAN, "120", "x")).outcomes().get(0).fired());
    }

    @Test
    void comparesNumbersByValue() {
        assertEquals(List.of("same"), run(new Rule("total", Operator.EQUALS, "120.0", "same")).actions());
    }

    @Test
    void aMissingFactNeverFires() {
        assertEquals(List.of(), run(new Rule("colour", Operator.NOT_EQUALS, "red", "x")).actions());
    }

    private RunResult run(Rule... rules) {
        return engine.run(new RunRequest(Map.of("total", "120", "member", "yes"), List.of(rules)));
    }
}
