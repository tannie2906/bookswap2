package team.bham.web.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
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
import team.bham.domain.Swaplist;
import team.bham.repository.SwaplistRepository;

/**
 * Integration tests for the {@link SwaplistResource} REST controller.
 */
@IntegrationTest
@ExtendWith(MockitoExtension.class)
@AutoConfigureMockMvc
@WithMockUser
class SwaplistResourceIT {

    private static final Instant DEFAULT_TIME_ADDED = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_TIME_ADDED = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final String ENTITY_API_URL = "/api/swaplists";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong count = new AtomicLong(random.nextInt() + (2 * Integer.MAX_VALUE));

    @Autowired
    private SwaplistRepository swaplistRepository;

    @Mock
    private SwaplistRepository swaplistRepositoryMock;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restSwaplistMockMvc;

    private Swaplist swaplist;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Swaplist createEntity(EntityManager em) {
        Swaplist swaplist = new Swaplist().timeAdded(DEFAULT_TIME_ADDED);
        return swaplist;
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Swaplist createUpdatedEntity(EntityManager em) {
        Swaplist swaplist = new Swaplist().timeAdded(UPDATED_TIME_ADDED);
        return swaplist;
    }

    @BeforeEach
    public void initTest() {
        swaplist = createEntity(em);
    }

    @Test
    @Transactional
    void createSwaplist() throws Exception {
        int databaseSizeBeforeCreate = swaplistRepository.findAll().size();
        // Create the Swaplist
        restSwaplistMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(swaplist)))
            .andExpect(status().isCreated());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeCreate + 1);
        Swaplist testSwaplist = swaplistList.get(swaplistList.size() - 1);
        assertThat(testSwaplist.getTimeAdded()).isEqualTo(DEFAULT_TIME_ADDED);
    }

    @Test
    @Transactional
    void createSwaplistWithExistingId() throws Exception {
        // Create the Swaplist with an existing ID
        swaplist.setId(1L);

        int databaseSizeBeforeCreate = swaplistRepository.findAll().size();

        // An entity with an existing ID cannot be created, so this API call must fail
        restSwaplistMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(swaplist)))
            .andExpect(status().isBadRequest());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void getAllSwaplists() throws Exception {
        // Initialize the database
        swaplistRepository.saveAndFlush(swaplist);

        // Get all the swaplistList
        restSwaplistMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(swaplist.getId().intValue())))
            .andExpect(jsonPath("$.[*].timeAdded").value(hasItem(DEFAULT_TIME_ADDED.toString())));
    }

    @SuppressWarnings({ "unchecked" })
    void getAllSwaplistsWithEagerRelationshipsIsEnabled() throws Exception {
        when(swaplistRepositoryMock.findAllWithEagerRelationships(any())).thenReturn(new PageImpl(new ArrayList<>()));

        restSwaplistMockMvc.perform(get(ENTITY_API_URL + "?eagerload=true")).andExpect(status().isOk());

        verify(swaplistRepositoryMock, times(1)).findAllWithEagerRelationships(any());
    }

    @SuppressWarnings({ "unchecked" })
    void getAllSwaplistsWithEagerRelationshipsIsNotEnabled() throws Exception {
        when(swaplistRepositoryMock.findAllWithEagerRelationships(any())).thenReturn(new PageImpl(new ArrayList<>()));

        restSwaplistMockMvc.perform(get(ENTITY_API_URL + "?eagerload=false")).andExpect(status().isOk());
        verify(swaplistRepositoryMock, times(1)).findAll(any(Pageable.class));
    }

    @Test
    @Transactional
    void getSwaplist() throws Exception {
        // Initialize the database
        swaplistRepository.saveAndFlush(swaplist);

        // Get the swaplist
        restSwaplistMockMvc
            .perform(get(ENTITY_API_URL_ID, swaplist.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(swaplist.getId().intValue()))
            .andExpect(jsonPath("$.timeAdded").value(DEFAULT_TIME_ADDED.toString()));
    }

    @Test
    @Transactional
    void getNonExistingSwaplist() throws Exception {
        // Get the swaplist
        restSwaplistMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingSwaplist() throws Exception {
        // Initialize the database
        swaplistRepository.saveAndFlush(swaplist);

        int databaseSizeBeforeUpdate = swaplistRepository.findAll().size();

        // Update the swaplist
        Swaplist updatedSwaplist = swaplistRepository.findById(swaplist.getId()).get();
        // Disconnect from session so that the updates on updatedSwaplist are not directly saved in db
        em.detach(updatedSwaplist);
        updatedSwaplist.timeAdded(UPDATED_TIME_ADDED);

        restSwaplistMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedSwaplist.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(updatedSwaplist))
            )
            .andExpect(status().isOk());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeUpdate);
        Swaplist testSwaplist = swaplistList.get(swaplistList.size() - 1);
        assertThat(testSwaplist.getTimeAdded()).isEqualTo(UPDATED_TIME_ADDED);
    }

    @Test
    @Transactional
    void putNonExistingSwaplist() throws Exception {
        int databaseSizeBeforeUpdate = swaplistRepository.findAll().size();
        swaplist.setId(count.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restSwaplistMockMvc
            .perform(
                put(ENTITY_API_URL_ID, swaplist.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(swaplist))
            )
            .andExpect(status().isBadRequest());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchSwaplist() throws Exception {
        int databaseSizeBeforeUpdate = swaplistRepository.findAll().size();
        swaplist.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwaplistMockMvc
            .perform(
                put(ENTITY_API_URL_ID, count.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(swaplist))
            )
            .andExpect(status().isBadRequest());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamSwaplist() throws Exception {
        int databaseSizeBeforeUpdate = swaplistRepository.findAll().size();
        swaplist.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwaplistMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(swaplist)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateSwaplistWithPatch() throws Exception {
        // Initialize the database
        swaplistRepository.saveAndFlush(swaplist);

        int databaseSizeBeforeUpdate = swaplistRepository.findAll().size();

        // Update the swaplist using partial update
        Swaplist partialUpdatedSwaplist = new Swaplist();
        partialUpdatedSwaplist.setId(swaplist.getId());

        restSwaplistMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedSwaplist.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(partialUpdatedSwaplist))
            )
            .andExpect(status().isOk());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeUpdate);
        Swaplist testSwaplist = swaplistList.get(swaplistList.size() - 1);
        assertThat(testSwaplist.getTimeAdded()).isEqualTo(DEFAULT_TIME_ADDED);
    }

    @Test
    @Transactional
    void fullUpdateSwaplistWithPatch() throws Exception {
        // Initialize the database
        swaplistRepository.saveAndFlush(swaplist);

        int databaseSizeBeforeUpdate = swaplistRepository.findAll().size();

        // Update the swaplist using partial update
        Swaplist partialUpdatedSwaplist = new Swaplist();
        partialUpdatedSwaplist.setId(swaplist.getId());

        partialUpdatedSwaplist.timeAdded(UPDATED_TIME_ADDED);

        restSwaplistMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedSwaplist.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(partialUpdatedSwaplist))
            )
            .andExpect(status().isOk());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeUpdate);
        Swaplist testSwaplist = swaplistList.get(swaplistList.size() - 1);
        assertThat(testSwaplist.getTimeAdded()).isEqualTo(UPDATED_TIME_ADDED);
    }

    @Test
    @Transactional
    void patchNonExistingSwaplist() throws Exception {
        int databaseSizeBeforeUpdate = swaplistRepository.findAll().size();
        swaplist.setId(count.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restSwaplistMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, swaplist.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(swaplist))
            )
            .andExpect(status().isBadRequest());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchSwaplist() throws Exception {
        int databaseSizeBeforeUpdate = swaplistRepository.findAll().size();
        swaplist.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwaplistMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, count.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(swaplist))
            )
            .andExpect(status().isBadRequest());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamSwaplist() throws Exception {
        int databaseSizeBeforeUpdate = swaplistRepository.findAll().size();
        swaplist.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwaplistMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(TestUtil.convertObjectToJsonBytes(swaplist)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Swaplist in the database
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteSwaplist() throws Exception {
        // Initialize the database
        swaplistRepository.saveAndFlush(swaplist);

        int databaseSizeBeforeDelete = swaplistRepository.findAll().size();

        // Delete the swaplist
        restSwaplistMockMvc
            .perform(delete(ENTITY_API_URL_ID, swaplist.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        List<Swaplist> swaplistList = swaplistRepository.findAll();
        assertThat(swaplistList).hasSize(databaseSizeBeforeDelete - 1);
    }
}
