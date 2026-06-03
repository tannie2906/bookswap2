package team.bham.domain;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.io.Serializable;
import java.util.HashSet;
import java.util.Set;
import javax.persistence.*;
import javax.validation.constraints.*;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

/**
 * A UserProfile.
 */
@Entity
@Table(name = "user_profile")
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
@SuppressWarnings("common-java:DuplicatedBlocks")
public class UserProfile implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sequenceGenerator")
    @SequenceGenerator(name = "sequenceGenerator")
    @Column(name = "id")
    private Long id;

    @NotNull
    @Size(min = 3)
    @Column(name = "user_name", nullable = false)
    private String userName;

    @NotNull
    @Column(name = "email_address", nullable = false)
    private String emailAddress;

    @Column(name = "location")
    private String location;

    @Column(name = "telephone_number")
    private String telephoneNumber;

    @DecimalMin(value = "0")
    @DecimalMax(value = "10")
    @Column(name = "average_user_rating")
    private Float averageUserRating;

    @DecimalMin(value = "0")
    @DecimalMax(value = "10")
    @Column(name = "average_book_rating")
    private Float averageBookRating;

    @Lob
    @Column(name = "profile_picture")
    private byte[] profilePicture;

    @Column(name = "profile_picture_content_type")
    private String profilePictureContentType;

    @OneToOne
    @JsonIgnoreProperties("userProfile") // Add this annotation to prevent infinite recursion
    @JoinColumn(unique = true)
    private User user;

    @OneToMany(mappedBy = "userProfile")
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
    @JsonIgnoreProperties(value = { "userProfile", "book" }, allowSetters = true)
    private Set<UserBookPair> userBookPairs = new HashSet<>();

    @JsonIgnoreProperties(value = { "userProfile", "books" }, allowSetters = true)
    @OneToOne(mappedBy = "userProfile", cascade = CascadeType.ALL)
    private Wishlist wishlist;

    @JsonIgnoreProperties(value = { "userProfile", "books" }, allowSetters = true)
    @OneToOne(mappedBy = "userProfile", cascade = CascadeType.ALL)
    private Swaplist swaplist;

    @JsonIgnoreProperties(value = { "userProfile", "swaps" }, allowSetters = true)
    @OneToOne(mappedBy = "userProfile")
    private Matches matches;

    @OneToMany(mappedBy = "userProfile")
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
    @JsonIgnoreProperties(value = { "userProfile", "swap" }, allowSetters = true)
    private Set<SwapRating> swapRatings = new HashSet<>();

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public UserProfile id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUserName() {
        return this.userName;
    }

    public UserProfile userName(String userName) {
        this.setUserName(userName);
        return this;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getEmailAddress() {
        return this.emailAddress;
    }

    public UserProfile emailAddress(String emailAddress) {
        this.setEmailAddress(emailAddress);
        return this;
    }

    public void setEmailAddress(String emailAddress) {
        this.emailAddress = emailAddress;
    }

    public String getLocation() {
        return this.location;
    }

    public UserProfile location(String location) {
        this.setLocation(location);
        return this;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getTelephoneNumber() {
        return this.telephoneNumber;
    }

    public UserProfile telephoneNumber(String telephoneNumber) {
        this.setTelephoneNumber(telephoneNumber);
        return this;
    }

    public void setTelephoneNumber(String telephoneNumber) {
        this.telephoneNumber = telephoneNumber;
    }

    public Float getAverageUserRating() {
        return this.averageUserRating;
    }

    public UserProfile averageUserRating(Float averageUserRating) {
        this.setAverageUserRating(averageUserRating);
        return this;
    }

    public void setAverageUserRating(Float averageUserRating) {
        this.averageUserRating = averageUserRating;
    }

    public Float getAverageBookRating() {
        return this.averageBookRating;
    }

    public UserProfile averageBookRating(Float averageBookRating) {
        this.setAverageBookRating(averageBookRating);
        return this;
    }

    public void setAverageBookRating(Float averageBookRating) {
        this.averageBookRating = averageBookRating;
    }

    public byte[] getProfilePicture() {
        return this.profilePicture;
    }

    public UserProfile profilePicture(byte[] profilePicture) {
        this.setProfilePicture(profilePicture);
        return this;
    }

    public void setProfilePicture(byte[] profilePicture) {
        this.profilePicture = profilePicture;
    }

    public String getProfilePictureContentType() {
        return this.profilePictureContentType;
    }

    public UserProfile profilePictureContentType(String profilePictureContentType) {
        this.profilePictureContentType = profilePictureContentType;
        return this;
    }

    public void setProfilePictureContentType(String profilePictureContentType) {
        this.profilePictureContentType = profilePictureContentType;
    }

    public User getUser() {
        return this.user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public UserProfile user(User user) {
        this.setUser(user);
        return this;
    }

    public Set<UserBookPair> getUserBookPairs() {
        return this.userBookPairs;
    }

    public void setUserBookPairs(Set<UserBookPair> userBookPairs) {
        if (this.userBookPairs != null) {
            this.userBookPairs.forEach(i -> i.setUserProfile(null));
        }
        if (userBookPairs != null) {
            userBookPairs.forEach(i -> i.setUserProfile(this));
        }
        this.userBookPairs = userBookPairs;
    }

    public UserProfile userBookPairs(Set<UserBookPair> userBookPairs) {
        this.setUserBookPairs(userBookPairs);
        return this;
    }

    public UserProfile addUserBookPair(UserBookPair userBookPair) {
        this.userBookPairs.add(userBookPair);
        userBookPair.setUserProfile(this);
        return this;
    }

    public UserProfile removeUserBookPair(UserBookPair userBookPair) {
        this.userBookPairs.remove(userBookPair);
        userBookPair.setUserProfile(null);
        return this;
    }

    public UserProfile() {
        // Create a new Wishlist instance when a new UserProfile is created
        this.wishlist = new Wishlist();
        this.wishlist.setUserProfile(this);
        this.swaplist = new Swaplist();
        this.swaplist.setUserProfile(this);
    }

    public Wishlist getWishlist() {
        return this.wishlist;
    }

    public void setWishlist(Wishlist wishlist) {
        //        if (this.wishlist != null) {
        //            this.wishlist.setUserProfile(null);
        //        }
        //        if (wishlist != null) {
        //            wishlist.setUserProfile(this);
        //        }
        //        this.wishlist = wishlist;
        this.wishlist = wishlist;
        wishlist.setUserProfile(this);
    }

    public UserProfile wishlist(Wishlist wishlist) {
        this.setWishlist(wishlist);
        return this;
    }

    public Swaplist getSwaplist() {
        return this.swaplist;
    }

    public void setSwaplist(Swaplist swaplist) {
        //        if (this.swaplist != null) {
        //            this.swaplist.setUserProfile(null);
        //        }
        //        if (swaplist != null) {
        //            swaplist.setUserProfile(this);
        //        }
        this.swaplist = swaplist;
        swaplist.setUserProfile(this);
    }

    public UserProfile swaplist(Swaplist swaplist) {
        this.setSwaplist(swaplist);
        return this;
    }

    public Matches getMatches() {
        return this.matches;
    }

    public void setMatches(Matches matches) {
        if (this.matches != null) {
            this.matches.setUserProfile(null);
        }
        if (matches != null) {
            matches.setUserProfile(this);
        }
        this.matches = matches;
    }

    public UserProfile matches(Matches matches) {
        this.setMatches(matches);
        return this;
    }

    public Set<SwapRating> getSwapRatings() {
        return this.swapRatings;
    }

    public void setSwapRatings(Set<SwapRating> swapRatings) {
        if (this.swapRatings != null) {
            this.swapRatings.forEach(i -> i.setUserProfile(null));
        }
        if (swapRatings != null) {
            swapRatings.forEach(i -> i.setUserProfile(this));
        }
        this.swapRatings = swapRatings;
    }

    public UserProfile swapRatings(Set<SwapRating> swapRatings) {
        this.setSwapRatings(swapRatings);
        return this;
    }

    public UserProfile addSwapRating(SwapRating swapRating) {
        this.swapRatings.add(swapRating);
        swapRating.setUserProfile(this);
        return this;
    }

    public UserProfile removeSwapRating(SwapRating swapRating) {
        this.swapRatings.remove(swapRating);
        swapRating.setUserProfile(null);
        return this;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof UserProfile)) {
            return false;
        }
        return id != null && id.equals(((UserProfile) o).id);
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "UserProfile{" +
            "id=" + getId() +
            ", userName='" + getUserName() + "'" +
            ", emailAddress='" + getEmailAddress() + "'" +
            ", location='" + getLocation() + "'" +
            ", telephoneNumber='" + getTelephoneNumber() + "'" +
            ", averageUserRating=" + getAverageUserRating() +
            ", averageBookRating=" + getAverageBookRating() +
            ", profilePicture='" + getProfilePicture() + "'" +
            ", profilePictureContentType='" + getProfilePictureContentType() + "'" +
            "}";
    }
}
