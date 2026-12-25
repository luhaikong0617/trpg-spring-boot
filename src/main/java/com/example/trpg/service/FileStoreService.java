package com.example.trpg.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.List;

@Service
public class FileStoreService {
    private final ObjectMapper mapper;
    private final Path dataRoot;
    private final String defaultModel;
    private final String defaultBaseUrl;

    public FileStoreService(ObjectMapper mapper,
            @Value("${trpg.data-root:./data}") String dataRoot,
            @Value("${trpg.default-model:deepseek-chat}") String defaultModel,
            @Value("${trpg.default-base-url:https://api.deepseek.com/v1}") String defaultBaseUrl) {
        this.mapper=mapper; this.dataRoot=Path.of(dataRoot).toAbsolutePath().normalize();
        this.defaultModel=defaultModel; this.defaultBaseUrl=defaultBaseUrl;
    }

    @PostConstruct
    public void initialize() throws IOException {
        Files.createDirectories(dataRoot);
        Files.createDirectories(dataRoot.resolve("scenarios"));
        Files.createDirectories(dataRoot.resolve("assets"));
        Files.createDirectories(dataRoot.resolve("saves"));
    }

    public synchronized Map<String,Object> loadConfig() {
        Path file=dataRoot.resolve("config.json");
        if(!Files.exists(file)) return new LinkedHashMap<>();
        try { return mapper.readValue(Files.readString(file), new TypeReference<>() {}); }
        catch(IOException e) { return new LinkedHashMap<>(); }
    }
    public synchronized void saveConfig(Map<String,Object> value) throws IOException {
        Files.createDirectories(dataRoot);
        Path file=dataRoot.resolve("config.json"), temp=dataRoot.resolve("config.json.tmp");
        Files.writeString(temp,mapper.writerWithDefaultPrettyPrinter().writeValueAsString(value));
        Files.move(temp,file,StandardCopyOption.REPLACE_EXISTING,StandardCopyOption.ATOMIC_MOVE);
    }
    public Map<String,Object> resolvedConfig() {
        Map<String,Object> file=loadConfig(), result=new LinkedHashMap<>();
        result.put("baseURL",stringOr(file.get("baseURL"),defaultBaseUrl));
        result.put("model",stringOr(file.get("model"),defaultModel));
        result.put("temperature",numberOr(file.get("temperature"),0.85));
        result.put("maxTokens",numberOr(file.get("maxTokens"),2600));
        String envKey=System.getenv().getOrDefault("DEEPSEEK_API_KEY",""), fileKey=stringOr(file.get("apiKey"),"");
        String key=envKey.isBlank()?fileKey:envKey;
        result.put("configured",!key.isBlank()); result.put("source",!envKey.isBlank()?"env":(!fileKey.isBlank()?"file":"none"));
        result.put("keyHint",maskKey(key)); return result;
    }
    public Map<String,Object> state() {
        Map<String,Object> state=new LinkedHashMap<>(resolvedConfig());
        state.put("node","spring-boot");
        state.put("schemaVersion",1);
        Map<String,Object> fixture=loadFixture();
        if(fixture!=null) {
            state.put("character",fixture.getOrDefault("character",Map.of()));
            state.put("characters",fixture.getOrDefault("characters",List.of()));
            state.put("sourceSave",fixture.getOrDefault("sourceSave",""));
        } else {
            state.put("character",Map.of());
            state.put("characters",List.of());
        }
        return state;
    }

    private Map<String,Object> loadFixture() {
        Path file=dataRoot.resolve("state-fixture.json");
        if(!Files.exists(file)) return null;
        try { return mapper.readValue(Files.readString(file), new TypeReference<>() {}); }
        catch(IOException e) { return null; }
    }
    private static String stringOr(Object value,String fallback){return value==null?fallback:String.valueOf(value);}
    private static Number numberOr(Object value,Number fallback){return value instanceof Number n?n:fallback;}
    private static String maskKey(String key){if(key==null||key.isBlank())return "";if(key.length()<=8)return "????";return key.substring(0,3)+"??????"+key.substring(key.length()-4);}
}



