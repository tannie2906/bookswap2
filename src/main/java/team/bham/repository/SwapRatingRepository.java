package team.bham.repository;

import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;
import team.bham.domain.SwapRating;

/**
 * Spring Data JPA repository for the SwapRating entity.
 */
@SuppressWarnings("unused")
@Repository
public interface SwapRatingRepository extends JpaRepository<SwapRating, Long> {}
