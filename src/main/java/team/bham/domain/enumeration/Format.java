package team.bham.domain.enumeration;

/**
 * The Format enumeration.
 */
public enum Format {
    HARDBACK("Hardback"),
    PAPERBACK("Paperback");

    private final String value;

    Format(String value) {
        this.value = value;
    }

    public String getValue() {
        return value;
    }
}
