package com.ritaalshoufi.portfolio;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class PortfolioApplicationTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void homePageShowsTheProfile() throws Exception {
        mvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Rita Alshoufi")));
    }

    @Test
    void profileIsAlsoServedAsJson() throws Exception {
        mvc.perform(get("/api/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Rita Alshoufi"));
    }

    @Test
    void rejectsAnImpossibleAge() throws Exception {
        mvc.perform(post("/api/claims/check")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"service":"MRI_SCAN","sex":"FEMALE","age":500,"approved":false}
                                """))
                .andExpect(status().isBadRequest());
    }
}
