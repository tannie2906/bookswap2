package team.bham.web.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;
import javax.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import team.bham.IntegrationTest;
import team.bham.domain.Swap;
import team.bham.domain.enumeration.SwapStatus;
import team.bham.repository.SwapRepository;

/**
 * Integration tests for the {@link SwapResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class SwapResourceIT {

    private static final Instant DEFAULT_DATE_MADE = Instant.ofEpochMilli(0L);
    private static final Instant UPDATED_DATE_MADE = Instant.now().truncatedTo(ChronoUnit.MILLIS);

    private static final SwapStatus DEFAULT_STATUS = SwapStatus.ACCEPTED;
    private static final SwapStatus UPDATED_STATUS = SwapStatus.REJECTED;

    private static final String ENTITY_API_URL = "/api/swaps";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong count = new AtomicLong(random.nextInt() + (2 * Integer.MAX_VALUE));

    @Autowired
    private SwapRepository swapRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restSwapMockMvc;

    private Swap swap;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Swap createEntity(EntityManager em) {
        Swap swap = new Swap().dateMade(DEFAULT_DATE_MADE).status(DEFAULT_STATUS);
        return swap;
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Swap createUpdatedEntity(EntityManager em) {
        Swap swap = new Swap().dateMade(UPDATED_DATE_MADE).status(UPDATED_STATUS);
        return swap;
    }

    @BeforeEach
    public void initTest() {
        swap = createEntity(em);
    }

    @Test
    @Transactional
    void createSwap() throws Exception {
        int databaseSizeBeforeCreate = swapRepository.findAll().size();
        // Create the Swap
        restSwapMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(swap)))
            .andExpect(status().isCreated());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeCreate + 1);
        Swap testSwap = swapList.get(swapList.size() - 1);
        assertThat(testSwap.getDateMade()).isEqualTo(DEFAULT_DATE_MADE);
        assertThat(testSwap.getStatus()).isEqualTo(DEFAULT_STATUS);
    }

    @Test
    @Transactional
    void createSwapWithExistingId() throws Exception {
        // Create the Swap with an existing ID
        swap.setId(1L);

        int databaseSizeBeforeCreate = swapRepository.findAll().size();

        // An entity with an existing ID cannot be created, so this API call must fail
        restSwapMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(swap)))
            .andExpect(status().isBadRequest());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkStatusIsRequired() throws Exception {
        int databaseSizeBeforeTest = swapRepository.findAll().size();
        // set the field null
        swap.setStatus(null);

        // Create the Swap, which fails.

        restSwapMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(swap)))
            .andExpect(status().isBadRequest());

        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllSwaps() throws Exception {
        // Initialize the database
        swapRepository.saveAndFlush(swap);

        // Get all the swapList
        restSwapMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(swap.getId().intValue())))
            .andExpect(jsonPath("$.[*].dateMade").value(hasItem(DEFAULT_DATE_MADE.toString())))
            .andExpect(jsonPath("$.[*].status").value(hasItem(DEFAULT_STATUS.toString())));
    }

    @Test
    @Transactional
    void getSwap() throws Exception {
        // Initialize the database
        swapRepository.saveAndFlush(swap);

        // Get the swap
        restSwapMockMvc
            .perform(get(ENTITY_API_URL_ID, swap.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(swap.getId().intValue()))
            .andExpect(jsonPath("$.dateMade").value(DEFAULT_DATE_MADE.toString()))
            .andExpect(jsonPath("$.status").value(DEFAULT_STATUS.toString()));
    }

    @Test
    @Transactional
    void getNonExistingSwap() throws Exception {
        // Get the swap
        restSwapMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingSwap() throws Exception {
        // Initialize the database
        swapRepository.saveAndFlush(swap);

        int databaseSizeBeforeUpdate = swapRepository.findAll().size();

        // Update the swap
        Swap updatedSwap = swapRepository.findById(swap.getId()).get();
        // Disconnect from session so that the updates on updatedSwap are not directly saved in db
        em.detach(updatedSwap);
        updatedSwap.dateMade(UPDATED_DATE_MADE).status(UPDATED_STATUS);

        restSwapMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedSwap.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(updatedSwap))
            )
            .andExpect(status().isOk());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeUpdate);
        Swap testSwap = swapList.get(swapList.size() - 1);
        assertThat(testSwap.getDateMade()).isEqualTo(UPDATED_DATE_MADE);
        assertThat(testSwap.getStatus()).isEqualTo(UPDATED_STATUS);
    }

    @Test
    @Transactional
    void putNonExistingSwap() throws Exception {
        int databaseSizeBeforeUpdate = swapRepository.findAll().size();
        swap.setId(count.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restSwapMockMvc
            .perform(
                put(ENTITY_API_URL_ID, swap.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(swap))
            )
            .andExpect(status().isBadRequest());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchSwap() throws Exception {
        int databaseSizeBeforeUpdate = swapRepository.findAll().size();
        swap.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwapMockMvc
            .perform(
                put(ENTITY_API_URL_ID, count.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(swap))
            )
            .andExpect(status().isBadRequest());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamSwap() throws Exception {
        int databaseSizeBeforeUpdate = swapRepository.findAll().size();
        swap.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwapMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(swap)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateSwapWithPatch() throws Exception {
        // Initialize the database
        swapRepository.saveAndFlush(swap);

        int databaseSizeBeforeUpdate = swapRepository.findAll().size();

        // Update the swap using partial update
        Swap partialUpdatedSwap = new Swap();
        partialUpdatedSwap.setId(swap.getId());

        partialUpdatedSwap.dateMade(UPDATED_DATE_MADE);

        restSwapMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedSwap.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(partialUpdatedSwap))
            )
            .andExpect(status().isOk());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeUpdate);
        Swap testSwap = swapList.get(swapList.size() - 1);
        assertThat(testSwap.getDateMade()).isEqualTo(UPDATED_DATE_MADE);
        assertThat(testSwap.getStatus()).isEqualTo(DEFAULT_STATUS);
    }

    @Test
    @Transactional
    void fullUpdateSwapWithPatch() throws Exception {
        // Initialize the database
        swapRepository.saveAndFlush(swap);

        int databaseSizeBeforeUpdate = swapRepository.findAll().size();

        // Update the swap using partial update
        Swap partialUpdatedSwap = new Swap();
        partialUpdatedSwap.setId(swap.getId());

        partialUpdatedSwap.dateMade(UPDATED_DATE_MADE).status(UPDATED_STATUS);

        restSwapMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedSwap.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(partialUpdatedSwap))
            )
            .andExpect(status().isOk());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeUpdate);
        Swap testSwap = swapList.get(swapList.size() - 1);
        assertThat(testSwap.getDateMade()).isEqualTo(UPDATED_DATE_MADE);
        assertThat(testSwap.getStatus()).isEqualTo(UPDATED_STATUS);
    }

    @Test
    @Transactional
    void patchNonExistingSwap() throws Exception {
        int databaseSizeBeforeUpdate = swapRepository.findAll().size();
        swap.setId(count.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restSwapMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, swap.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(swap))
            )
            .andExpect(status().isBadRequest());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchSwap() throws Exception {
        int databaseSizeBeforeUpdate = swapRepository.findAll().size();
        swap.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwapMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, count.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(swap))
            )
            .andExpect(status().isBadRequest());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamSwap() throws Exception {
        int databaseSizeBeforeUpdate = swapRepository.findAll().size();
        swap.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwapMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(TestUtil.convertObjectToJsonBytes(swap)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Swap in the database
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteSwap() throws Exception {
        // Initialize the database
        swapRepository.saveAndFlush(swap);

        int databaseSizeBeforeDelete = swapRepository.findAll().size();

        // Delete the swap
        restSwapMockMvc
            .perform(delete(ENTITY_API_URL_ID, swap.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        List<Swap> swapList = swapRepository.findAll();
        assertThat(swapList).hasSize(databaseSizeBeforeDelete - 1);
    }
}
