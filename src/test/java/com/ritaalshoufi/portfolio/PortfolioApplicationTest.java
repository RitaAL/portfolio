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
    void pagesShowTheProfile() throws Exception {
        for (String path : new String[] {"/", "/cv"}) {
            mvc.perform(get(path))
                    .andExpect(status().isOk())
                    .andExpect(content().string(containsString("Rita Alshoufi")));
        }
    }

    @Test
    void skillsKnowWhereTheyAreUsed() throws Exception {
        mvc.perform(get("/api/skills").param("q", "drools"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Drools"))
                .andExpect(jsonPath("$[0].usedIn[0]").value("Rule authoring at Santechture"));
    }

    @Test
    void runsRulesSentByAVisitor() throws Exception {
        run("total", "120").andExpect(status().isOk())
                .andExpect(jsonPath("$.actions[0]").value("Free delivery"));
    }

    @Test
    void refusesARuleWithoutAField() throws Exception {
        run("", "120").andExpect(status().isBadRequest());
    }

    private org.springframework.test.web.servlet.ResultActions run(String field, String total) throws Exception {
        return mvc.perform(post("/api/rules/run")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"facts":{"total":"%s"},
                         "rules":[{"field":"%s","operator":"GREATER_THAN","value":"100","then":"Free delivery"}]}
                        """.formatted(total, field)));
    }
}
