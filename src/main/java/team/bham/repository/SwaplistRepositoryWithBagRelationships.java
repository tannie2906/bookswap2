package team.bham.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import team.bham.domain.Swaplist;

public interface SwaplistRepositoryWithBagRelationships {
    Optional<Swaplist> fetchBagRelationships(Optional<Swaplist> swaplist);

    List<Swaplist> fetchBagRelationships(List<Swaplist> swaplists);

    Page<Swaplist> fetchBagRelationships(Page<Swaplist> swaplists);
}
