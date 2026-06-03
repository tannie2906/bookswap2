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
import team.bham.domain.Swaplist;

/**
 * Utility repository to load bag relationships based on https://vladmihalcea.com/hibernate-multiplebagfetchexception/
 */
public class SwaplistRepositoryWithBagRelationshipsImpl implements SwaplistRepositoryWithBagRelationships {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public Optional<Swaplist> fetchBagRelationships(Optional<Swaplist> swaplist) {
        return swaplist.map(this::fetchBooks);
    }

    @Override
    public Page<Swaplist> fetchBagRelationships(Page<Swaplist> swaplists) {
        return new PageImpl<>(fetchBagRelationships(swaplists.getContent()), swaplists.getPageable(), swaplists.getTotalElements());
    }

    @Override
    public List<Swaplist> fetchBagRelationships(List<Swaplist> swaplists) {
        return Optional.of(swaplists).map(this::fetchBooks).orElse(Collections.emptyList());
    }

    Swaplist fetchBooks(Swaplist result) {
        return entityManager
            .createQuery(
                "select swaplist from Swaplist swaplist left join fetch swaplist.books where swaplist is :swaplist",
                Swaplist.class
            )
            .setParameter("swaplist", result)
            .setHint(QueryHints.PASS_DISTINCT_THROUGH, false)
            .getSingleResult();
    }

    List<Swaplist> fetchBooks(List<Swaplist> swaplists) {
        HashMap<Object, Integer> order = new HashMap<>();
        IntStream.range(0, swaplists.size()).forEach(index -> order.put(swaplists.get(index).getId(), index));
        List<Swaplist> result = entityManager
            .createQuery(
                "select distinct swaplist from Swaplist swaplist left join fetch swaplist.books where swaplist in :swaplists",
                Swaplist.class
            )
            .setParameter("swaplists", swaplists)
            .setHint(QueryHints.PASS_DISTINCT_THROUGH, false)
            .getResultList();
        Collections.sort(result, (o1, o2) -> Integer.compare(order.get(o1.getId()), order.get(o2.getId())));
        return result;
    }
}
