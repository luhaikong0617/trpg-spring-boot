package com.example.trpg.controller;

import com.example.trpg.service.JsonFileRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.nio.file.*;
import java.util.*;

@RestController
public class WikiController {
    private final JsonFileRepository repo;
    public WikiController(JsonFileRepository repo){this.repo=repo;}

    @GetMapping("/api/wiki")
    public Object index() throws Exception {
        Path file=repo.safeChild(repo.directory("scenarios"),"wiki.json");
        Map<String,Object> data=repo.readObject(file);
        return data==null?Map.of("entries",List.of()):data;
    }

    @GetMapping("/wiki/{name:.+}")
    public ResponseEntity<byte[]> image(@PathVariable String name) throws Exception {
        if(!name.matches("[^/\\\\\\x00-\\x1f]{1,90}\\.(webp|png|jpg|jpeg)"))return ResponseEntity.notFound().build();
        Path base=repo.directory("scenarios/wiki"), target=repo.safeChild(base,name);
        if(!Files.exists(target))return ResponseEntity.notFound().build();
        String lower=name.toLowerCase(); MediaType type=lower.endsWith(".png")?MediaType.IMAGE_PNG:lower.endsWith(".jpg")||lower.endsWith(".jpeg")?MediaType.IMAGE_JPEG:MediaType.parseMediaType("image/webp");
        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(java.time.Duration.ofDays(1))).contentType(type).body(Files.readAllBytes(target));
    }
}
