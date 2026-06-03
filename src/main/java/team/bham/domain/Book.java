package team.bham.domain;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.io.Serializable;
import java.util.HashSet;
import java.util.Set;
import javax.persistence.*;
import javax.validation.constraints.*;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import org.hibernate.annotations.Type;
import team.bham.domain.enumeration.Format;

/**
 * A Book.
 */
@Entity
@Table(name = "book")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class Book implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sequenceGenerator")
    @SequenceGenerator(name = "sequenceGenerator")
    @Column(name = "id")
    private Long id;

    @NotNull
    @Size(min = 1)
    @Column(name = "title", nullable = false)
    private String title;

    @NotNull
    @Size(min = 1)
    @Column(name = "author", nullable = false)
    private String author;

    @Min(value = 0)
    @Max(value = 2024)
    @Column(name = "year_published")
    private Integer yearPublished;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "format", nullable = false)
    private Format format;

    @Column(name = "book_pages")
    private Integer bookPages;

    @Column(name = "publisher")
    private String publisher;

    @Column(name = "isbn")
    private String isbn;

    @Column(name = "genre")
    private String genre;

    @Lob
    @Type(type = "org.hibernate.type.TextType")
    @Column(name = "description", nullable = false)
    private String description;

    @Lob
    @Column(name = "book_cover", nullable = false)
    private byte[] bookCover;

    @NotNull
    @Column(name = "book_cover_content_type", nullable = false)
    private String bookCoverContentType;

    @Column(name = "view_count")
    private Integer viewCount = 0;

    public Integer getViewCount() {
        return viewCount;
    }

    public void setViewCount(Integer viewCount) {
        this.viewCount = viewCount;
    }

    @OneToMany(mappedBy = "book")
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
    @JsonIgnoreProperties(value = { "userProfile", "book" }, allowSetters = true)
    private Set<UserBookPair> userBookPairs = new HashSet<>();

    @ManyToMany(mappedBy = "books")
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
    @JsonIgnoreProperties(value = { "userProfile", "books" }, allowSetters = true)
    private Set<Wishlist> wishlists = new HashSet<>();

    @ManyToMany(mappedBy = "books")
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
    @JsonIgnoreProperties(value = { "userProfile", "books" }, allowSetters = true)
    private Set<Swaplist> swaplists = new HashSet<>();

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public Book id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return this.title;
    }

    public Book title(String title) {
        this.setTitle(title);
        return this;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getAuthor() {
        return this.author;
    }

    public Book author(String author) {
        this.setAuthor(author);
        return this;
    }

    public void setAuthor(String author) {
        this.author = author;
    }

    public Integer getYearPublished() {
        return this.yearPublished;
    }

    public Book yearPublished(Integer yearPublished) {
        this.setYearPublished(yearPublished);
        return this;
    }

    public void setYearPublished(Integer yearPublished) {
        this.yearPublished = yearPublished;
    }

    public Format getFormat() {
        return this.format;
    }

    public Book format(Format format) {
        this.setFormat(format);
        return this;
    }

    public void setFormat(Format format) {
        this.format = format;
    }

    public Integer getBookPages() {
        return this.bookPages;
    }

    public Book bookPages(Integer bookPages) {
        this.setBookPages(bookPages);
        return this;
    }

    public void setBookPages(Integer bookPages) {
        this.bookPages = bookPages;
    }

    public String getPublisher() {
        return this.publisher;
    }

    public Book publisher(String publisher) {
        this.setPublisher(publisher);
        return this;
    }

    public void setPublisher(String publisher) {
        this.publisher = publisher;
    }

    public String getIsbn() {
        return this.isbn;
    }

    public Book isbn(String isbn) {
        this.setIsbn(isbn);
        return this;
    }

    public void setIsbn(String isbn) {
        this.isbn = isbn;
    }

    public String getGenre() {
        return this.genre;
    }

    public Book genre(String genre) {
        this.setGenre(genre);
        return this;
    }

    public void setGenre(String genre) {
        this.genre = genre;
    }

    public String getDescription() {
        return this.description;
    }

    public Book description(String description) {
        this.setDescription(description);
        return this;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public byte[] getBookCover() {
        return this.bookCover;
    }

    public Book bookCover(byte[] bookCover) {
        this.setBookCover(bookCover);
        return this;
    }

    public void setBookCover(byte[] bookCover) {
        this.bookCover = bookCover;
    }

    public String getBookCoverContentType() {
        return this.bookCoverContentType;
    }

    public Book bookCoverContentType(String bookCoverContentType) {
        this.bookCoverContentType = bookCoverContentType;
        return this;
    }

    public void setBookCoverContentType(String bookCoverContentType) {
        this.bookCoverContentType = bookCoverContentType;
    }

    public Set<UserBookPair> getUserBookPairs() {
        return this.userBookPairs;
    }

    public void setUserBookPairs(Set<UserBookPair> userBookPairs) {
        if (this.userBookPairs != null) {
            this.userBookPairs.forEach(i -> i.setBook(null));
        }
        if (userBookPairs != null) {
            userBookPairs.forEach(i -> i.setBook(this));
        }
        this.userBookPairs = userBookPairs;
    }

    public Book userBookPairs(Set<UserBookPair> userBookPairs) {
        this.setUserBookPairs(userBookPairs);
        return this;
    }

    public Book addUserBookPair(UserBookPair userBookPair) {
        this.userBookPairs.add(userBookPair);
        userBookPair.setBook(this);
        return this;
    }

    public Book removeUserBookPair(UserBookPair userBookPair) {
        this.userBookPairs.remove(userBookPair);
        userBookPair.setBook(null);
        return this;
    }

    public Set<Wishlist> getWishlists() {
        return this.wishlists;
    }

    public void setWishlists(Set<Wishlist> wishlists) {
        if (this.wishlists != null) {
            this.wishlists.forEach(i -> i.removeBook(this));
        }
        if (wishlists != null) {
            wishlists.forEach(i -> i.addBook(this));
        }
        this.wishlists = wishlists;
    }

    public Book wishlists(Set<Wishlist> wishlists) {
        this.setWishlists(wishlists);
        return this;
    }

    public Book addWishlist(Wishlist wishlist) {
        this.wishlists.add(wishlist);
        wishlist.getBooks().add(this);
        return this;
    }

    public Book removeWishlist(Wishlist wishlist) {
        this.wishlists.remove(wishlist);
        wishlist.getBooks().remove(this);
        return this;
    }

    public Set<Swaplist> getSwaplists() {
        return this.swaplists;
    }

    public void setSwaplists(Set<Swaplist> swaplists) {
        if (this.swaplists != null) {
            this.swaplists.forEach(i -> i.removeBook(this));
        }
        if (swaplists != null) {
            swaplists.forEach(i -> i.addBook(this));
        }
        this.swaplists = swaplists;
    }

    public Book swaplists(Set<Swaplist> swaplists) {
        this.setSwaplists(swaplists);
        return this;
    }

    public Book addSwaplist(Swaplist swaplist) {
        this.swaplists.add(swaplist);
        swaplist.getBooks().add(this);
        return this;
    }

    public Book removeSwaplist(Swaplist swaplist) {
        this.swaplists.remove(swaplist);
        swaplist.getBooks().remove(this);
        return this;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Book)) {
            return false;
        }
        return id != null && id.equals(((Book) o).id);
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "Book{" +
            "id=" + getId() +
            ", title='" + getTitle() + "'" +
            ", author='" + getAuthor() + "'" +
            ", yearPublished=" + getYearPublished() +
            ", format='" + getFormat() + "'" +
            ", bookPages=" + getBookPages() +
            ", publisher='" + getPublisher() + "'" +
            ", isbn='" + getIsbn() + "'" +
            ", genre='" + getGenre() + "'" +
            ", description='" + getDescription() + "'" +
            ", bookCover='" + getBookCover() + "'" +
            ", bookCoverContentType='" + getBookCoverContentType() + "'" +
            "}";
    }
}
