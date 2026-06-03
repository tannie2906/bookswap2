package team.bham.repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import team.bham.domain.Book;
import team.bham.domain.UserProfile;

/**
 * Spring Data JPA repository for the Book entity.
 */
@SuppressWarnings("unused")
@Repository
public interface BookRepository extends JpaRepository<Book, Long> {
    Set<Book> findByTitleIgnoreCaseContaining(String title);
    Set<Book> findByAuthorIgnoreCaseContaining(String author);
    Set<Book> findByGenreIgnoreCaseContaining(String genre);
    Book findByIsbn(String isbn);

    @Query("SELECT b FROM Book b WHERE b.id = :bookId")
    Optional<Book> findByID(@Param("bookId") long userId);
}
