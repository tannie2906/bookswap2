package team.bham.domain;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.io.Serializable;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import javax.persistence.*;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

/**
 * A Swaplist.
 */
@Entity
@Table(name = "swaplist")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class Swaplist implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sequenceGenerator")
    @SequenceGenerator(name = "sequenceGenerator")
    @Column(name = "id")
    private Long id;

    @Column(name = "time_added")
    private Instant timeAdded;

    @JsonIgnoreProperties(value = { "user", "userBookPairs", "wishlist", "swaplist", "matches", "swapRatings" }, allowSetters = true)
    @OneToOne
    @JoinColumn(unique = true)
    private UserProfile userProfile;

    @ManyToMany
    @JoinTable(
        name = "rel_swaplist__book",
        joinColumns = @JoinColumn(name = "swaplist_id"),
        inverseJoinColumns = @JoinColumn(name = "book_id")
    )
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
    @JsonIgnoreProperties(value = { "userBookPairs", "wishlists", "swaplists" }, allowSetters = true)
    private Set<Book> books = new HashSet<>();

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public Swaplist id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Instant getTimeAdded() {
        return this.timeAdded;
    }

    public Swaplist timeAdded(Instant timeAdded) {
        this.setTimeAdded(timeAdded);
        return this;
    }

    public void setTimeAdded(Instant timeAdded) {
        this.timeAdded = timeAdded;
    }

    public UserProfile getUserProfile() {
        return this.userProfile;
    }

    public void setUserProfile(UserProfile userProfile) {
        this.userProfile = userProfile;
    }

    public Swaplist userProfile(UserProfile userProfile) {
        this.setUserProfile(userProfile);
        return this;
    }

    public Set<Book> getBooks() {
        return this.books;
    }

    public void setBooks(Set<Book> books) {
        this.books = books;
    }

    public Swaplist books(Set<Book> books) {
        this.setBooks(books);
        return this;
    }

    public Swaplist addBook(Book book) {
        this.books.add(book);
        book.getSwaplists().add(this);
        return this;
    }

    public Swaplist removeBook(Book book) {
        this.books.remove(book);
        book.getSwaplists().remove(this);
        return this;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Swaplist)) {
            return false;
        }
        return id != null && id.equals(((Swaplist) o).id);
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "Swaplist{" +
            "id=" + getId() +
            ", timeAdded='" + getTimeAdded() + "'" +
            "}";
    }
}
