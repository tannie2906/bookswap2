package team.bham.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import team.bham.domain.Swap;

/**
 * Spring Data JPA repository for the Swap entity.
 */
@SuppressWarnings("unused")
@Repository
public interface SwapRepository extends JpaRepository<Swap, Long> {
    @Query("SELECT s FROM Swap s WHERE (s.pair1.userProfile.id = :userId) OR (s.pair2.userProfile.id = :userId)")
    List<Swap> findAllRelevantSwaps(@Param("userId") long userId);

    @Modifying
    @Query("UPDATE Swap s SET s.status = 'ACCEPTED' WHERE s.id = :swapID")
    @Transactional
    public void setSwapToAccepted(@Param("swapID") long swapID);

    @Modifying
    @Query("UPDATE Swap s SET s.status = 'REJECTED' WHERE s.id = :swapID")
    @Transactional
    public void setSwapToRejected(@Param("swapID") long swapID);

    @Query("SELECT s FROM Swap s WHERE s.pair1.id = :pair1Id AND s.pair2.id = :pair2Id")
    List<Swap> getSwapFormedOfPairs(@Param("pair1Id") long pair1Id, @Param("pair2Id") long pair2Id);

    @Modifying
    @Query("UPDATE Swap s SET s.pair1 = NULL WHERE s.pair1.id = :pairID")
    @Transactional
    public void removePairFromPair1(@Param("pairID") long pairID);

    @Modifying
    @Query("UPDATE Swap s SET s.pair2 = NULL WHERE s.pair2.id = :pairID")
    @Transactional
    public void removePairFromPair2(@Param("pairID") long pairID);

    @Modifying
    @Query("UPDATE Swap s SET s.status = 'REJECTED' WHERE (s.pair1.id = :pair1ID) OR (s.pair2.id = :pair2ID)")
    @Transactional
    public void setToRejectedBasedOnPairs(@Param("pair1ID") long pair1ID, @Param("pair2ID") long pair2ID);
}
