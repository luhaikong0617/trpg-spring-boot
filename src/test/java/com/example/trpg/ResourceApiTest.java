package com.example.trpg;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ResourceApiTest {
    @Autowired MockMvc mvc;

    @Test void saveRevisionsKeepOldSnapshot() throws Exception {
        String id="save"+System.currentTimeMillis();
        mvc.perform(post("/api/saves").contentType(MediaType.APPLICATION_JSON)
                .content("{\"save\":{\"id\":\""+id+"\",\"title\":\"初始\",\"messages\":[]}}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.revision").value(1));
        mvc.perform(put("/api/saves/"+id).contentType(MediaType.APPLICATION_JSON)
                .content("{\"save\":{\"title\":\"更新\",\"messages\":[{\"role\":\"user\",\"content\":\"hi\"}]}}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.revision").value(2));
        mvc.perform(get("/api/saves/"+id+"/revisions")).andExpect(status().isOk())
                .andExpect(jsonPath("$.revisions.length()").value(1));
        mvc.perform(delete("/api/saves/"+id)).andExpect(status().isOk());
    }

    @Test void scenarioAndCharacterContractsWork() throws Exception {
        String suffix=String.valueOf(System.currentTimeMillis()), scenarioId="scene"+suffix, characterId="char"+suffix;
        mvc.perform(post("/api/scenarios").contentType(MediaType.APPLICATION_JSON)
                .content("{\"id\":\""+scenarioId+"\",\"title\":\"测试剧本\",\"text\":\"# 第一幕\\n内容\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(scenarioId))
                .andExpect(jsonPath("$.sections").value(1));
        mvc.perform(get("/api/scenarios/"+scenarioId)).andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("测试剧本"));
        mvc.perform(post("/api/characters").contentType(MediaType.APPLICATION_JSON)
                .content("{\"character\":{\"id\":\""+characterId+"\",\"name\":\"调查员\",\"level\":1}}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(characterId));
        mvc.perform(get("/api/characters/"+characterId)).andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("调查员"));
        mvc.perform(delete("/api/scenarios/"+scenarioId)).andExpect(status().isOk());
        mvc.perform(delete("/api/characters/"+characterId)).andExpect(status().isOk());
    }

    @Test void importedCharacterImagesArePresentAndServed() throws Exception {
        mvc.perform(get("/api/state")).andExpect(status().isOk())
                .andExpect(jsonPath("$.character.image").value("/assets/93941345f7b780d2066de440.jpg"))
                .andExpect(jsonPath("$.characters.length()").value(159));
        mvc.perform(get("/api/characters/player")).andExpect(status().isOk())
                .andExpect(jsonPath("$.image").value("/assets/93941345f7b780d2066de440.jpg"));
        mvc.perform(get("/assets/93941345f7b780d2066de440.jpg")).andExpect(status().isOk());
        mvc.perform(get("/assets/t240/d5cf6008ac82d63a7fdaf08d.jpg"))
                .andExpect(status().isOk()).andExpect(content().contentTypeCompatibleWith("image/jpeg"));
        mvc.perform(get("/assets/../../pom.xml")).andExpect(status().isNotFound());
    }
    @Test void assetUploadUsesHashNameAndRejectsInvalidName() throws Exception {
        String png="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
        mvc.perform(post("/api/assets").contentType(MediaType.APPLICATION_JSON)
                .content("{\"dataUrl\":\""+png+"\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.url").value(org.hamcrest.Matchers.startsWith("/assets/")));
        mvc.perform(get("/assets/not-an-asset.png")).andExpect(status().isNotFound());
        mvc.perform(get("/api/wiki")).andExpect(status().isOk()).andExpect(jsonPath("$.entries").isArray());
    }
}


