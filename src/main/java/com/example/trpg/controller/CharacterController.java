package com.example.trpg.controller;

import com.example.trpg.service.JsonFileRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.nio.file.*;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/characters")
public class CharacterController {
    private final JsonFileRepository repo;
    public CharacterController(JsonFileRepository repo){this.repo=repo;}

    @GetMapping
    public Map<String,Object> list() throws Exception {
        List<Map<String,Object>> list=new ArrayList<>();
        for(Path file:repo.jsonFiles("characters")){
            Map<String,Object> data=repo.readObject(file); if(data!=null)list.add(data);
        }
        return Map.of("characters",list);
    }

    @PostMapping
    public ResponseEntity<Map<String,Object>> create(@RequestBody(required=false) Map<String,Object> body) throws Exception {
        Map<String,Object> character=body==null?null:map(body.getOrDefault("character",body));
        if(character==null||String.valueOf(character.getOrDefault("name","")).isBlank()) return bad("BAD_REQUEST","角色需要名称");
        String id=String.valueOf(character.getOrDefault("id",""));
        if(!valid(id))id=UUID.randomUUID().toString().replace("-","");
        Map<String,Object> payload=new LinkedHashMap<>(character); payload.put("id",id);
        payload.putIfAbsent("createdAt",Instant.now().toString()); payload.put("updatedAt",Instant.now().toString());
        repo.writeObject(repo.safeChild(repo.directory("characters"),id+".json"),payload);
        return ResponseEntity.ok(Map.of("ok",true,"id",id,"character",payload));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String,Object>> update(@PathVariable String id,@RequestBody(required=false) Map<String,Object> body) throws Exception {
        if(!valid(id))return bad("BAD_ID","角色 ID 不合法");
        Path file=repo.safeChild(repo.directory("characters"),id+".json"); Map<String,Object> old=repo.readObject(file);
        if(old==null)return ResponseEntity.notFound().build();
        Map<String,Object> in=body==null?Map.of():map(body.getOrDefault("character",body)); Map<String,Object> payload=new LinkedHashMap<>(old);
        if(in!=null)payload.putAll(in); payload.put("id",id); payload.put("updatedAt",Instant.now().toString());
        repo.writeObject(file,payload); return ResponseEntity.ok(Map.of("ok",true,"id",id,"character",payload));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String,Object>> get(@PathVariable String id) throws Exception {
        if(!valid(id))return bad("BAD_ID","角色 ID 不合法");
        Map<String,Object> data=repo.readObject(repo.safeChild(repo.directory("characters"),id+".json"));
        return data==null?ResponseEntity.notFound().build():ResponseEntity.ok(data);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String,Object>> delete(@PathVariable String id) throws Exception {
        if(!valid(id))return bad("BAD_ID","角色 ID 不合法");
        Files.deleteIfExists(repo.safeChild(repo.directory("characters"),id+".json")); return ResponseEntity.ok(Map.of("ok",true));
    }

    private static boolean valid(String id){return id!=null&&id.matches("[A-Za-z0-9_-]{6,64}");}
    @SuppressWarnings("unchecked") private static Map<String,Object> map(Object v){if(!(v instanceof Map<?,?> m))return null;Map<String,Object> out=new LinkedHashMap<>();m.forEach((k,x)->out.put(String.valueOf(k),x));return out;}
    private static ResponseEntity<Map<String,Object>> bad(String code,String message){return ResponseEntity.badRequest().body(Map.of("error",code,"message",message));}
}
