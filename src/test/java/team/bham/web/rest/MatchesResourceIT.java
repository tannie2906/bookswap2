package team.bham.web.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;
import javax.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import team.bham.IntegrationTest;
import team.bham.domain.Matches;
import team.bham.repository.MatchesRepository;

/**
 * Integration tests for the {@link MatchesResource} REST controller.
 */
@IntegrationTest
@ExtendWith(MockitoExtension.class)
@AutoConfigureMockMvc
@WithMockUser
class MatchesResourceIT {

    private static final String ENTITY_API_URL = "/api/matches";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong count = new AtomicLong(random.nextInt() + (2 * Integer.MAX_VALUE));

    @Autowired
    private MatchesRepository matchesRepository;

    @Mock
    private MatchesRepository matchesRepositoryMock;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restMatchesMockMvc;

    private Matches matches;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Matches createEntity(EntityManager em) {
        Matches matches = new Matches();
        return matches;
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Matches createUpdatedEntity(EntityManager em) {
        Matches matches = new Matches();
        return matches;
    }

    @BeforeEach
    public void initTest() {
        matches = createEntity(em);
    }

    @Test
    @Transactional
    void createMatches() throws Exception {
        int databaseSizeBeforeCreate = matchesRepository.findAll().size();
        // Create the Matches
        restMatchesMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(matches)))
            .andExpect(status().isCreated());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeCreate + 1);
        Matches testMatches = matchesList.get(matchesList.size() - 1);
    }

    @Test
    @Transactional
    void createMatchesWithExistingId() throws Exception {
        // Create the Matches with an existing ID
        matches.setId(1L);

        int databaseSizeBeforeCreate = matchesRepository.findAll().size();

        // An entity with an existing ID cannot be created, so this API call must fail
        restMatchesMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(matches)))
            .andExpect(status().isBadRequest());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void getAllMatches() throws Exception {
        // Initialize the database
        matchesRepository.saveAndFlush(matches);

        // Get all the matchesList
        restMatchesMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(matches.getId().intValue())));
    }

    @SuppressWarnings({ "unchecked" })
    void getAllMatchesWithEagerRelationshipsIsEnabled() throws Exception {
        when(matchesRepositoryMock.findAllWithEagerRelationships(any())).thenReturn(new PageImpl(new ArrayList<>()));

        restMatchesMockMvc.perform(get(ENTITY_API_URL + "?eagerload=true")).andExpect(status().isOk());

        verify(matchesRepositoryMock, times(1)).findAllWithEagerRelationships(any());
    }

    @SuppressWarnings({ "unchecked" })
    void getAllMatchesWithEagerRelationshipsIsNotEnabled() throws Exception {
        when(matchesRepositoryMock.findAllWithEagerRelationships(any())).thenReturn(new PageImpl(new ArrayList<>()));

        restMatchesMockMvc.perform(get(ENTITY_API_URL + "?eagerload=false")).andExpect(status().isOk());
        verify(matchesRepositoryMock, times(1)).findAll(any(Pageable.class));
    }

    @Test
    @Transactional
    void getMatches() throws Exception {
        // Initialize the database
        matchesRepository.saveAndFlush(matches);

        // Get the matches
        restMatchesMockMvc
            .perform(get(ENTITY_API_URL_ID, matches.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(matches.getId().intValue()));
    }

    @Test
    @Transactional
    void getNonExistingMatches() throws Exception {
        // Get the matches
        restMatchesMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingMatches() throws Exception {
        // Initialize the database
        matchesRepository.saveAndFlush(matches);

        int databaseSizeBeforeUpdate = matchesRepository.findAll().size();

        // Update the matches
        Matches updatedMatches = matchesRepository.findById(matches.getId()).get();
        // Disconnect from session so that the updates on updatedMatches are not directly saved in db
        em.detach(updatedMatches);

        restMatchesMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedMatches.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(updatedMatches))
            )
            .andExpect(status().isOk());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeUpdate);
        Matches testMatches = matchesList.get(matchesList.size() - 1);
    }

    @Test
    @Transactional
    void putNonExistingMatches() throws Exception {
        int databaseSizeBeforeUpdate = matchesRepository.findAll().size();
        matches.setId(count.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restMatchesMockMvc
            .perform(
                put(ENTITY_API_URL_ID, matches.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(matches))
            )
            .andExpect(status().isBadRequest());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchMatches() throws Exception {
        int databaseSizeBeforeUpdate = matchesRepository.findAll().size();
        matches.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restMatchesMockMvc
            .perform(
                put(ENTITY_API_URL_ID, count.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(matches))
            )
            .andExpect(status().isBadRequest());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamMatches() throws Exception {
        int databaseSizeBeforeUpdate = matchesRepository.findAll().size();
        matches.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restMatchesMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(matches)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateMatchesWithPatch() throws Exception {
        // Initialize the database
        matchesRepository.saveAndFlush(matches);

        int databaseSizeBeforeUpdate = matchesRepository.findAll().size();

        // Update the matches using partial update
        Matches partialUpdatedMatches = new Matches();
        partialUpdatedMatches.setId(matches.getId());

        restMatchesMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedMatches.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(partialUpdatedMatches))
            )
            .andExpect(status().isOk());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeUpdate);
        Matches testMatches = matchesList.get(matchesList.size() - 1);
    }

    @Test
    @Transactional
    void fullUpdateMatchesWithPatch() throws Exception {
        // Initialize the database
        matchesRepository.saveAndFlush(matches);

        int databaseSizeBeforeUpdate = matchesRepository.findAll().size();

        // Update the matches using partial update
        Matches partialUpdatedMatches = new Matches();
        partialUpdatedMatches.setId(matches.getId());

        restMatchesMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedMatches.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(partialUpdatedMatches))
            )
            .andExpect(status().isOk());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeUpdate);
        Matches testMatches = matchesList.get(matchesList.size() - 1);
    }

    @Test
    @Transactional
    void patchNonExistingMatches() throws Exception {
        int databaseSizeBeforeUpdate = matchesRepository.findAll().size();
        matches.setId(count.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restMatchesMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, matches.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(matches))
            )
            .andExpect(status().isBadRequest());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchMatches() throws Exception {
        int databaseSizeBeforeUpdate = matchesRepository.findAll().size();
        matches.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restMatchesMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, count.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(matches))
            )
            .andExpect(status().isBadRequest());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamMatches() throws Exception {
        int databaseSizeBeforeUpdate = matchesRepository.findAll().size();
        matches.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restMatchesMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(TestUtil.convertObjectToJsonBytes(matches)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Matches in the database
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteMatches() throws Exception {
        // Initialize the database
        matchesRepository.saveAndFlush(matches);

        int databaseSizeBeforeDelete = matchesRepository.findAll().size();

        // Delete the matches
        restMatchesMockMvc
            .perform(delete(ENTITY_API_URL_ID, matches.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        List<Matches> matchesList = matchesRepository.findAll();
        assertThat(matchesList).hasSize(databaseSizeBeforeDelete - 1);
    }
}
