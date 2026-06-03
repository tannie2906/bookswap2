package team.bham.domain;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.io.Serializable;
import javax.persistence.*;
import javax.validation.constraints.*;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import team.bham.domain.enumeration.PairStatus;

/**
 * A UserBookPair.
 */
@Entity
@Table(name = "user_book_pair")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class UserBookPair implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sequenceGenerator")
    @SequenceGenerator(name = "sequenceGenerator")
    @Column(name = "id")
    private Long id;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private PairStatus status;

    @Column(name = "book_condition")
    private String bookCondition;

    @ManyToOne
    @JsonIgnoreProperties(value = { "user", "userBookPairs", "wishlist", "swaplist", "matches", "swapRatings" }, allowSetters = true)
    private UserProfile userProfile;

    @ManyToOne
    @JsonIgnoreProperties(value = { "userBookPairs", "wishlists", "swaplists" }, allowSetters = true)
    private Book book;

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public UserBookPair id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public PairStatus getStatus() {
        return this.status;
    }

    public UserBookPair status(PairStatus status) {
        this.setStatus(status);
        return this;
    }

    public void setStatus(PairStatus status) {
        this.status = status;
    }

    public String getBookCondition() {
        return this.bookCondition;
    }

    public UserBookPair bookCondition(String bookCondition) {
        this.setBookCondition(bookCondition);
        return this;
    }

    public void setBookCondition(String bookCondition) {
        this.bookCondition = bookCondition;
    }

    public UserProfile getUserProfile() {
        return this.userProfile;
    }

    public void setUserProfile(UserProfile userProfile) {
        this.userProfile = userProfile;
    }

    public UserBookPair userProfile(UserProfile userProfile) {
        this.setUserProfile(userProfile);
        return this;
    }

    public Book getBook() {
        return this.book;
    }

    public void setBook(Book book) {
        this.book = book;
    }

    public UserBookPair book(Book book) {
        this.setBook(book);
        return this;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof UserBookPair)) {
            return false;
        }
        return id != null && id.equals(((UserBookPair) o).id);
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "UserBookPair{" +
            "id=" + getId() +
            ", status='" + getStatus() + "'" +
            ", bookCondition='" + getBookCondition() + "'" +
            "}";
    }
}
