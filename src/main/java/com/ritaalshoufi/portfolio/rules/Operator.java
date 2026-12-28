package com.ritaalshoufi.portfolio.rules;

import java.math.BigDecimal;
import java.util.regex.Pattern;

/** The comparisons a rule can make. */
public enum Operator {

    EQUALS("is"),
    NOT_EQUALS("is not"),
    GREATER_THAN("is more than"),
    LESS_THAN("is less than");

    private static final Pattern NUMBER = Pattern.compile("-?\\d{1,12}(\\.\\d{1,6})?");

    private final String words;

    Operator(String words) {
        this.words = words;
    }

    String words() {
        return words;
    }

    /** Compares as numbers when both sides are numbers; more and less never match text. */
    boolean matches(String actual, String expected) {
        boolean numbers = NUMBER.matcher(actual).matches() && NUMBER.matcher(expected).matches();
        int order = numbers ? new BigDecimal(actual).compareTo(new BigDecimal(expected)) : 0;
        boolean same = numbers ? order == 0 : actual.equals(expected);
        return switch (this) {
            case EQUALS -> same;
            case NOT_EQUALS -> !same;
            case GREATER_THAN -> numbers && order > 0;
            case LESS_THAN -> numbers && order < 0;
        };
    }
}
