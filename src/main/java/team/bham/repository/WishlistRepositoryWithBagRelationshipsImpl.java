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
import team.bham.domain.Wishlist;

/**
 * Utility repository to load bag relationships based on https://vladmihalcea.com/hibernate-multiplebagfetchexception/
 */
public class WishlistRepositoryWithBagRelationshipsImpl implements WishlistRepositoryWithBagRelationships {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public Optional<Wishlist> fetchBagRelationships(Optional<Wishlist> wishlist) {
        return wishlist.map(this::fetchBooks);
    }

    @Override
    public Page<Wishlist> fetchBagRelationships(Page<Wishlist> wishlists) {
        return new PageImpl<>(fetchBagRelationships(wishlists.getContent()), wishlists.getPageable(), wishlists.getTotalElements());
    }

    @Override
    public List<Wishlist> fetchBagRelationships(List<Wishlist> wishlists) {
        return Optional.of(wishlists).map(this::fetchBooks).orElse(Collections.emptyList());
    }

    Wishlist fetchBooks(Wishlist result) {
        return entityManager
            .createQuery(
                "select wishlist from Wishlist wishlist left join fetch wishlist.books where wishlist is :wishlist",
                Wishlist.class
            )
            .setParameter("wishlist", result)
            .setHint(QueryHints.PASS_DISTINCT_THROUGH, false)
            .getSingleResult();
    }

    List<Wishlist> fetchBooks(List<Wishlist> wishlists) {
        HashMap<Object, Integer> order = new HashMap<>();
        IntStream.range(0, wishlists.size()).forEach(index -> order.put(wishlists.get(index).getId(), index));
        List<Wishlist> result = entityManager
            .createQuery(
                "select distinct wishlist from Wishlist wishlist left join fetch wishlist.books where wishlist in :wishlists",
                Wishlist.class
            )
            .setParameter("wishlists", wishlists)
            .setHint(QueryHints.PASS_DISTINCT_THROUGH, false)
            .getResultList();
        Collections.sort(result, (o1, o2) -> Integer.compare(order.get(o1.getId()), order.get(o2.getId())));
        return result;
    }
}
