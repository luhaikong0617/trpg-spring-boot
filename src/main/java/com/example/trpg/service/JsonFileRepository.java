package com.example.trpg.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;

@Service
public class JsonFileRepository {
    private final ObjectMapper mapper;
    private final Path root;

    public JsonFileRepository(ObjectMapper mapper, @Value("${trpg.data-root:./data}") String dataRoot) {
        this.mapper = mapper;
        this.root = Path.of(dataRoot).toAbsolutePath().normalize();
    }

    @PostConstruct
    public void init() throws IOException {
        for (String name : List.of("characters", "scenarios", "saves", "assets", "scenarios/wiki")) {
            Files.createDirectories(root.resolve(name));
        }
    }

    public Path directory(String name) throws IOException {
        Path dir = root.resolve(name).normalize();
        if (!dir.startsWith(root)) throw new IOException("invalid data directory");
        Files.createDirectories(dir);
        return dir;
    }

    public Map<String,Object> readObject(Path file) {
        try { return mapper.readValue(Files.readString(file), new TypeReference<>() {}); }
        catch (Exception e) { return null; }
    }

    public void writeObject(Path file, Object value) throws IOException {
        Files.createDirectories(file.getParent());
        Path temp = file.resolveSibling(file.getFileName() + ".tmp");
        Files.writeString(temp, mapper.writerWithDefaultPrettyPrinter().writeValueAsString(value));
        Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }

    public List<Path> jsonFiles(String directory) throws IOException {
        Path dir = directory(directory);
        try (var stream = Files.list(dir)) {
            return stream.filter(p -> p.getFileName().toString().endsWith(".json")).sorted().toList();
        }
    }

    public Path safeChild(Path base, String fileName) throws IOException {
        Path target = base.resolve(fileName).normalize();
        if (!target.startsWith(base)) throw new IOException("path traversal");
        return target;
    }
}

