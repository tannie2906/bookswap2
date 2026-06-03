package team.bham.repository;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;
import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import org.hibernate.annotations.QueryHints;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import team.bham.domain.Matches;

/**
 * Utility repository to load bag relationships based on https://vladmihalcea.com/hibernate-multiplebagfetchexception/
 */
public class MatchesRepositoryWithBagRelationshipsImpl implements MatchesRepositoryWithBagRelationships {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public Optional<Matches> fetchBagRelationships(Optional<Matches> matches) {
        return matches.map(this::fetchSwaps);
    }

    @Override
    public Page<Matches> fetchBagRelationships(Page<Matches> matches) {
        return new PageImpl<>(fetchBagRelationships(matches.getContent()), matches.getPageable(), matches.getTotalElements());
    }

    @Override
    public List<Matches> fetchBagRelationships(List<Matches> matches) {
        return Optional.of(matches).map(this::fetchSwaps).orElse(Collections.emptyList());
    }

    Matches fetchSwaps(Matches result) {
        return entityManager
            .createQuery("select matches from Matches matches left join fetch matches.swaps where matches is :matches", Matches.class)
            .setParameter("matches", result)
            .setHint(QueryHints.PASS_DISTINCT_THROUGH, false)
            .getSingleResult();
    }

    List<Matches> fetchSwaps(List<Matches> matches) {
        HashMap<Object, Integer> order = new HashMap<>();
        IntStream.range(0, matches.size()).forEach(index -> order.put(matches.get(index).getId(), index));
        List<Matches> result = entityManager
            .createQuery(
                "select distinct matches from Matches matches left join fetch matches.swaps where matches in :matches",
                Matches.class
            )
            .setParameter("matches", matches)
            .setHint(QueryHints.PASS_DISTINCT_THROUGH, false)
            .getResultList();
        Collections.sort(result, (o1, o2) -> Integer.compare(order.get(o1.getId()), order.get(o2.getId())));
        return result;
    }
}
