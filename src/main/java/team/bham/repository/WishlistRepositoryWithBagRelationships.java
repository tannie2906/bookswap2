package team.bham.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import team.bham.domain.Wishlist;

public interface WishlistRepositoryWithBagRelationships {
    Optional<Wishlist> fetchBagRelationships(Optional<Wishlist> wishlist);

    List<Wishlist> fetchBagRelationships(List<Wishlist> wishlists);

    Page<Wishlist> fetchBagRelationships(Page<Wishlist> wishlists);
}
