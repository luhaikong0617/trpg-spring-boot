package com.example.trpg;

import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ChatApiTest {
    @Autowired MockMvc mvc;

    @Test void chatWithoutEnvironmentKeyIsClearError() throws Exception {
        Assumptions.assumeTrue(System.getenv("DEEPSEEK_API_KEY") == null || System.getenv("DEEPSEEK_API_KEY").isBlank());
        mvc.perform(post("/api/chat").contentType(MediaType.APPLICATION_JSON)
                .content("{\"messages\":[{\"role\":\"user\",\"content\":\"ping\"}]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("NO_KEY"))
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("DEEPSEEK_API_KEY")));
    }

    @Test void streamAliasAlsoReturnsClearNoKeyError() throws Exception {
        Assumptions.assumeTrue(System.getenv("DEEPSEEK_API_KEY") == null || System.getenv("DEEPSEEK_API_KEY").isBlank());
        mvc.perform(post("/api/chat/stream").contentType(MediaType.APPLICATION_JSON)
                .content("{\"messages\":[{\"role\":\"user\",\"content\":\"ping\"}]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("NO_KEY"));
    }
}
