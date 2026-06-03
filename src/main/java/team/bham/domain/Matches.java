package team.bham.domain;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.io.Serializable;
import java.util.HashSet;
import java.util.Set;
import javax.persistence.*;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

/**
 * A Matches.
 */
@Entity
@Table(name = "matches")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class Matches implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sequenceGenerator")
    @SequenceGenerator(name = "sequenceGenerator")
    @Column(name = "id")
    private Long id;

    @JsonIgnoreProperties(value = { "user", "userBookPairs", "wishlist", "swaplist", "matches", "swapRatings" }, allowSetters = true)
    @OneToOne
    @JoinColumn(unique = true)
    private UserProfile userProfile;

    @ManyToMany
    @JoinTable(
        name = "rel_matches__swap",
        joinColumns = @JoinColumn(name = "matches_id"),
        inverseJoinColumns = @JoinColumn(name = "swap_id")
    )
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
    @JsonIgnoreProperties(value = { "user1rating", "user2rating", "pair1", "pair2", "swapRatings", "matches" }, allowSetters = true)
    private Set<Swap> swaps = new HashSet<>();

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public Matches id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public UserProfile getUserProfile() {
        return this.userProfile;
    }

    public void setUserProfile(UserProfile userProfile) {
        this.userProfile = userProfile;
    }

    public Matches userProfile(UserProfile userProfile) {
        this.setUserProfile(userProfile);
        return this;
    }

    public Set<Swap> getSwaps() {
        return this.swaps;
    }

    public void setSwaps(Set<Swap> swaps) {
        this.swaps = swaps;
    }

    public Matches swaps(Set<Swap> swaps) {
        this.setSwaps(swaps);
        return this;
    }

    public Matches addSwap(Swap swap) {
        this.swaps.add(swap);
        swap.getMatches().add(this);
        return this;
    }

    public Matches removeSwap(Swap swap) {
        this.swaps.remove(swap);
        swap.getMatches().remove(this);
        return this;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Matches)) {
            return false;
        }
        return id != null && id.equals(((Matches) o).id);
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "Matches{" +
            "id=" + getId() +
            "}";
    }
}
