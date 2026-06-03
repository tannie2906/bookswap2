package team.bham.repository;

import java.util.Collection;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import team.bham.domain.Book;
import team.bham.domain.UserBookPair;
import team.bham.domain.UserProfile;

/**
 * Spring Data JPA repository for the UserBookPair entity.
 */
@SuppressWarnings("unused")
@Repository
public interface UserBookPairRepository extends JpaRepository<UserBookPair, Long> {
    @Query("SELECT ubp FROM UserBookPair ubp WHERE ubp.book.id = :bookID AND ubp.userProfile.id = :userID")
    Optional<UserBookPair> findPairFromIDs(@Param("bookID") long bookID, @Param("userID") long userID);

    @Query("SELECT ubp.userProfile FROM UserBookPair ubp WHERE ubp.book.id = :bookId AND NOT (ubp.userProfile.id = :userId)")
    Collection<UserProfile> findUsersOffering(@Param("bookId") long bookId, @Param("userId") long userId);

    @Query("SELECT ubp.book FROM UserBookPair ubp WHERE ubp.userProfile.id = :userId")
    Collection<Book> findBooksOffered(@Param("userId") long userId);

    @Query("SELECT ubp FROM UserBookPair ubp WHERE ubp.userProfile.id = :userID")
    Collection<UserBookPair> findRelatedToUser(@Param("userID") long userID);
}
