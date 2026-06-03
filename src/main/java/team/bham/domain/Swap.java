package team.bham.domain;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.io.Serializable;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import javax.persistence.*;
import javax.validation.constraints.*;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import team.bham.domain.enumeration.SwapStatus;

/**
 * A Swap.
 */
@Entity
@Table(name = "swap")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class Swap implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sequenceGenerator")
    @SequenceGenerator(name = "sequenceGenerator")
    @Column(name = "id")
    private Long id;

    @Column(name = "date_made")
    private Instant dateMade;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private SwapStatus status;

    @JsonIgnoreProperties(value = { "userProfile", "swap" }, allowSetters = true)
    @OneToOne
    @JoinColumn(unique = true)
    private SwapRating user1rating;

    @JsonIgnoreProperties(value = { "userProfile", "swap" }, allowSetters = true)
    @OneToOne
    @JoinColumn(unique = true)
    private SwapRating user2rating;

    @ManyToOne
    @JsonIgnoreProperties(value = { "userProfile", "book" }, allowSetters = true)
    private UserBookPair pair1;

    @ManyToOne
    @JsonIgnoreProperties(value = { "userProfile", "book" }, allowSetters = true)
    private UserBookPair pair2;

    @OneToMany(mappedBy = "swap")
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
    @JsonIgnoreProperties(value = { "userProfile", "swap" }, allowSetters = true)
    private Set<SwapRating> swapRatings = new HashSet<>();

    @ManyToMany(mappedBy = "swaps")
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
    @JsonIgnoreProperties(value = { "userProfile", "swaps" }, allowSetters = true)
    private Set<Matches> matches = new HashSet<>();

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public Swap id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Instant getDateMade() {
        return this.dateMade;
    }

    public Swap dateMade(Instant dateMade) {
        this.setDateMade(dateMade);
        return this;
    }

    public void setDateMade(Instant dateMade) {
        this.dateMade = dateMade;
    }

    public SwapStatus getStatus() {
        return this.status;
    }

    public Swap status(SwapStatus status) {
        this.setStatus(status);
        return this;
    }

    public void setStatus(SwapStatus status) {
        this.status = status;
    }

    public SwapRating getUser1rating() {
        return this.user1rating;
    }

    public void setUser1rating(SwapRating swapRating) {
        this.user1rating = swapRating;
    }

    public Swap user1rating(SwapRating swapRating) {
        this.setUser1rating(swapRating);
        return this;
    }

    public SwapRating getUser2rating() {
        return this.user2rating;
    }

    public void setUser2rating(SwapRating swapRating) {
        this.user2rating = swapRating;
    }

    public Swap user2rating(SwapRating swapRating) {
        this.setUser2rating(swapRating);
        return this;
    }

    public UserBookPair getPair1() {
        return this.pair1;
    }

    public void setPair1(UserBookPair userBookPair) {
        this.pair1 = userBookPair;
    }

    public Swap pair1(UserBookPair userBookPair) {
        this.setPair1(userBookPair);
        return this;
    }

    public UserBookPair getPair2() {
        return this.pair2;
    }

    public void setPair2(UserBookPair userBookPair) {
        this.pair2 = userBookPair;
    }

    public Swap pair2(UserBookPair userBookPair) {
        this.setPair2(userBookPair);
        return this;
    }

    public Set<SwapRating> getSwapRatings() {
        return this.swapRatings;
    }

    public void setSwapRatings(Set<SwapRating> swapRatings) {
        if (this.swapRatings != null) {
            this.swapRatings.forEach(i -> i.setSwap(null));
        }
        if (swapRatings != null) {
            swapRatings.forEach(i -> i.setSwap(this));
        }
        this.swapRatings = swapRatings;
    }

    public Swap swapRatings(Set<SwapRating> swapRatings) {
        this.setSwapRatings(swapRatings);
        return this;
    }

    public Swap addSwapRating(SwapRating swapRating) {
        this.swapRatings.add(swapRating);
        swapRating.setSwap(this);
        return this;
    }

    public Swap removeSwapRating(SwapRating swapRating) {
        this.swapRatings.remove(swapRating);
        swapRating.setSwap(null);
        return this;
    }

    public Set<Matches> getMatches() {
        return this.matches;
    }

    public void setMatches(Set<Matches> matches) {
        if (this.matches != null) {
            this.matches.forEach(i -> i.removeSwap(this));
        }
        if (matches != null) {
            matches.forEach(i -> i.addSwap(this));
        }
        this.matches = matches;
    }

    public Swap matches(Set<Matches> matches) {
        this.setMatches(matches);
        return this;
    }

    public Swap addMatches(Matches matches) {
        this.matches.add(matches);
        matches.getSwaps().add(this);
        return this;
    }

    public Swap removeMatches(Matches matches) {
        this.matches.remove(matches);
        matches.getSwaps().remove(this);
        return this;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Swap)) {
            return false;
        }
        return id != null && id.equals(((Swap) o).id);
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "Swap{" +
            "id=" + getId() +
            ", dateMade='" + getDateMade() + "'" +
            ", status='" + getStatus() + "'" +
            "}";
    }
}
