package team.bham.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import team.bham.domain.Wishlist;

/**
 * Spring Data JPA repository for the Wishlist entity.
 *
 * When extending this class, extend WishlistRepositoryWithBagRelationships too.
 * For more information refer to https://github.com/jhipster/generator-jhipster/issues/17990.
 */
@Repository
public interface WishlistRepository extends WishlistRepositoryWithBagRelationships, JpaRepository<Wishlist, Long> {
    default Optional<Wishlist> findOneWithEagerRelationships(Long id) {
        return this.fetchBagRelationships(this.findById(id));
    }

    default List<Wishlist> findAllWithEagerRelationships() {
        return this.fetchBagRelationships(this.findAll());
    }

    default Page<Wishlist> findAllWithEagerRelationships(Pageable pageable) {
        return this.fetchBagRelationships(this.findAll(pageable));
    }

    @Query("SELECT w FROM Wishlist w JOIN FETCH w.userProfile u JOIN FETCH u.user WHERE u.user.id = :userId")
    Optional<Wishlist> findByUserProfileUserId(@Param("userId") Long userId);
}
