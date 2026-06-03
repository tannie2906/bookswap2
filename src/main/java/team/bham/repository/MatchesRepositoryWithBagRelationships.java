package team.bham.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import team.bham.domain.Matches;

public interface MatchesRepositoryWithBagRelationships {
    Optional<Matches> fetchBagRelationships(Optional<Matches> matches);

    List<Matches> fetchBagRelationships(List<Matches> matches);

    Page<Matches> fetchBagRelationships(Page<Matches> matches);
}
