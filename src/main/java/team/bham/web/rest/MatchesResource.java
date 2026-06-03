package team.bham.web.rest;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import team.bham.domain.Matches;
import team.bham.domain.Swap;
import team.bham.domain.User;
import team.bham.repository.MatchesRepository;
import team.bham.repository.SwapRepository;
import team.bham.security.SecurityUtils;
import team.bham.service.UserService;
import team.bham.web.rest.errors.BadRequestAlertException;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;

/**
 * REST controller for managing {@link team.bham.domain.Matches}.
 */
@RestController
@RequestMapping("/api")
@Transactional
public class MatchesResource {

    private final Logger log = LoggerFactory.getLogger(MatchesResource.class);

    private static final String ENTITY_NAME = "matches";

    @Value("${jhipster.clientApp.name}")
    private String applicationName;

    private final MatchesRepository matchesRepository;
    private final SwapRepository swapRepository;

    public MatchesResource(MatchesRepository matchesRepository, SwapRepository swapRepository) {
        this.matchesRepository = matchesRepository;
        this.swapRepository = swapRepository;
    }

    /**
     * {@code POST  /matches} : Create a new matches.
     *
     * @param matches the matches to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new matches, or with status {@code 400 (Bad Request)} if the matches has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("/matches")
    public ResponseEntity<Matches> createMatches(@RequestBody Matches matches) throws URISyntaxException {
        log.debug("REST request to save Matches : {}", matches);
        if (matches.getId() != null) {
            throw new BadRequestAlertException("A new matches cannot already have an ID", ENTITY_NAME, "idexists");
        }
        Matches result = matchesRepository.save(matches);
        return ResponseEntity
            .created(new URI("/api/matches/" + result.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, result.getId().toString()))
            .body(result);
    }

    /**
     * {@code PUT  /matches/:id} : Updates an existing matches.
     *
     * @param id the id of the matches to save.
     * @param matches the matches to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated matches,
     * or with status {@code 400 (Bad Request)} if the matches is not valid,
     * or with status {@code 500 (Internal Server Error)} if the matches couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/matches/{id}")
    public ResponseEntity<Matches> updateMatches(@PathVariable(value = "id", required = false) final Long id, @RequestBody Matches matches)
        throws URISyntaxException {
        log.debug("REST request to update Matches : {}, {}", id, matches);
        if (matches.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, matches.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!matchesRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Matches result = matchesRepository.save(matches);
        return ResponseEntity
            .ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, matches.getId().toString()))
            .body(result);
    }

    /**
     * {@code PATCH  /matches/:id} : Partial updates given fields of an existing matches, field will ignore if it is null
     *
     * @param id the id of the matches to save.
     * @param matches the matches to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated matches,
     * or with status {@code 400 (Bad Request)} if the matches is not valid,
     * or with status {@code 404 (Not Found)} if the matches is not found,
     * or with status {@code 500 (Internal Server Error)} if the matches couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/matches/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<Matches> partialUpdateMatches(
        @PathVariable(value = "id", required = false) final Long id,
        @RequestBody Matches matches
    ) throws URISyntaxException {
        log.debug("REST request to partial update Matches partially : {}, {}", id, matches);
        if (matches.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, matches.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!matchesRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<Matches> result = matchesRepository
            .findById(matches.getId())
            .map(existingMatches -> {
                return existingMatches;
            })
            .map(matchesRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, matches.getId().toString())
        );
    }

    /**
     * {@code GET  /matches} : get all the matches.
     *
     * @param eagerload flag to eager load entities from relationships (This is applicable for many-to-many).
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of matches in body.
     */
    @GetMapping("/matches")
    public List<Matches> getAllMatches(@RequestParam(required = false, defaultValue = "false") boolean eagerload) {
        log.debug("REST request to get all Matches");
        if (eagerload) {
            return matchesRepository.findAllWithEagerRelationships();
        } else {
            return matchesRepository.findAll();
        }
    }

    /**
     * {@code GET  /matches/:id} : get the "id" matches.
     *
     * @param id the id of the matches to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the matches, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/matches/{id}")
    public ResponseEntity<Matches> getMatches(@PathVariable Long id) {
        log.debug("REST request to get Matches : {}", id);
        Optional<Matches> matches = matchesRepository.findOneWithEagerRelationships(id);
        return ResponseUtil.wrapOrNotFound(matches);
    }

    private String findID() {
        return SecurityUtils.getCurrentUserLogin().get();
    }

    /**
     *
     * @return something
     */
    @GetMapping("/matches/u")
    public ResponseEntity<String> getCurrentUser() {
        log.debug("REST request to do something");
        return new ResponseEntity<>(findID(), HttpStatus.OK);
    }

    @PutMapping("/matches/accept/{id}")
    public ResponseEntity<String> acceptSwap(@PathVariable Long id) {
        log.debug("REST request to accept swap with ID: " + id);
        this.swapRepository.setSwapToAccepted(id);
        return new ResponseEntity<>("success", HttpStatus.OK);
    }

    @PutMapping("matches/decline/{id}")
    public ResponseEntity<String> declineSwap(@PathVariable Long id) {
        log.debug("REST request to decline swap with ID: " + id);
        this.swapRepository.setSwapToRejected(id);
        return new ResponseEntity<>("success", HttpStatus.OK);
    }

    @PutMapping("matches/cancel/{id}")
    public ResponseEntity<String> cancelSwap(@PathVariable Long id) {
        log.debug("REST request to cancel swap with ID: " + id);
        this.swapRepository.setSwapToRejected(id);
        return new ResponseEntity<>("success", HttpStatus.OK);
    }

    /**
     * {@code DELETE  /matches/:id} : delete the "id" matches.
     *
     * @param id the id of the matches to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/matches/{id}")
    public ResponseEntity<Void> deleteMatches(@PathVariable Long id) {
        log.debug("REST request to delete Matches : {}", id);
        matchesRepository.deleteById(id);
        return ResponseEntity
            .noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, id.toString()))
            .build();
    }
}
