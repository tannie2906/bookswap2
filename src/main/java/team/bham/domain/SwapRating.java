package team.bham.domain;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.io.Serializable;
import javax.persistence.*;
import javax.validation.constraints.*;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

/**
 * A SwapRating.
 */
@Entity
@Table(name = "swap_rating")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class SwapRating implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sequenceGenerator")
    @SequenceGenerator(name = "sequenceGenerator")
    @Column(name = "id")
    private Long id;

    @DecimalMin(value = "0")
    @DecimalMax(value = "10")
    @Column(name = "user_rating")
    private Float userRating;

    @DecimalMin(value = "0")
    @DecimalMax(value = "10")
    @Column(name = "book_rating")
    private Float bookRating;

    @ManyToOne
    @JsonIgnoreProperties(value = { "user", "userBookPairs", "wishlist", "swaplist", "matches", "swapRatings" }, allowSetters = true)
    private UserProfile userProfile;

    @ManyToOne
    @JsonIgnoreProperties(value = { "user1rating", "user2rating", "pair1", "pair2", "swapRatings", "matches" }, allowSetters = true)
    private Swap swap;

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public SwapRating id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Float getUserRating() {
        return this.userRating;
    }

    public SwapRating userRating(Float userRating) {
        this.setUserRating(userRating);
        return this;
    }

    public void setUserRating(Float userRating) {
        this.userRating = userRating;
    }

    public Float getBookRating() {
        return this.bookRating;
    }

    public SwapRating bookRating(Float bookRating) {
        this.setBookRating(bookRating);
        return this;
    }

    public void setBookRating(Float bookRating) {
        this.bookRating = bookRating;
    }

    public UserProfile getUserProfile() {
        return this.userProfile;
    }

    public void setUserProfile(UserProfile userProfile) {
        this.userProfile = userProfile;
    }

    public SwapRating userProfile(UserProfile userProfile) {
        this.setUserProfile(userProfile);
        return this;
    }

    public Swap getSwap() {
        return this.swap;
    }

    public void setSwap(Swap swap) {
        this.swap = swap;
    }

    public SwapRating swap(Swap swap) {
        this.setSwap(swap);
        return this;
    }

    public boolean isComplete() {
        return this.userRating != null && this.bookRating != null;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof SwapRating)) {
            return false;
        }
        return id != null && id.equals(((SwapRating) o).id);
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "SwapRating{" +
            "id=" + getId() +
            ", userRating=" + getUserRating() +
            ", bookRating=" + getBookRating() +
            "}";
    }
}
