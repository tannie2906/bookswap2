package team.bham.domain;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import team.bham.web.rest.TestUtil;

class SwaplistTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Swaplist.class);
        Swaplist swaplist1 = new Swaplist();
        swaplist1.setId(1L);
        Swaplist swaplist2 = new Swaplist();
        swaplist2.setId(swaplist1.getId());
        assertThat(swaplist1).isEqualTo(swaplist2);
        swaplist2.setId(2L);
        assertThat(swaplist1).isNotEqualTo(swaplist2);
        swaplist1.setId(null);
        assertThat(swaplist1).isNotEqualTo(swaplist2);
    }
}
