package com.example.trpg.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Compatibility endpoint used by the unchanged web client. */
@RestController
public class ModuleController {
    private final ObjectMapper mapper;
    private final Path dataRoot;

    public ModuleController(ObjectMapper mapper, @Value("${trpg.data-root:./data}") String dataRoot) {
        this.mapper = mapper;
        this.dataRoot = Path.of(dataRoot).toAbsolutePath().normalize();
    }

    @GetMapping("/api/modules")
    public Map<String, Object> list() {
        Path file = dataRoot.resolve("modules.json").normalize();
        if (!file.startsWith(dataRoot) || !Files.exists(file)) {
            return Map.of("modules", List.of());
        }
        try {
            Map<String, Object> data = mapper.readValue(Files.readString(file), new TypeReference<>() {});
            Object modules = data.get("modules");
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("modules", modules instanceof List<?> ? modules : List.of());
            return result;
        } catch (Exception ignored) {
            return Map.of("modules", List.of());
        }
    }
}
