package com.example.trpg;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.startsWith;

@SpringBootTest
@AutoConfigureMockMvc
class ApiSmokeTest {
    @Autowired MockMvc mvc;

    @Test void stateAndConfigAreAvailable() throws Exception {
        mvc.perform(get("/api/state")).andExpect(status().isOk())
                .andExpect(jsonPath("$.schemaVersion").value(1))
                .andExpect(jsonPath("$.node").value("spring-boot"));
        mvc.perform(get("/api/config")).andExpect(status().isOk())
                .andExpect(jsonPath("$.model").exists());
    }

    @Test void stateCarriesTheSavedRosterWithSceneAndImagePaths() throws Exception {
        mvc.perform(get("/api/state"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.character.name").exists())
                .andExpect(jsonPath("$.characters.length()").value(org.hamcrest.Matchers.greaterThan(0)))
                .andExpect(jsonPath("$.characters[0].scene").value("user:pure-academy"))
                .andExpect(jsonPath("$.characters[0].image").value(startsWith("/assets/")));
    }

    @Test void rollAcceptsLegacyExprAndRejectsBadExpr() throws Exception {
        mvc.perform(post("/api/roll").contentType(MediaType.APPLICATION_JSON).content("{\"expr\":\"2d6+1\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.faces.length()").value(2))
                .andExpect(jsonPath("$.total").exists());
        mvc.perform(post("/api/roll").contentType(MediaType.APPLICATION_JSON).content("{\"expr\":\"rm -rf\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").value("BAD_EXPR"));
    }

    @Test void healthTestReturnsBackendMarker() throws Exception {
        mvc.perform(post("/api/test").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.ok").value(true))
                .andExpect(jsonPath("$.backend").value("spring-boot"));
    }
}
