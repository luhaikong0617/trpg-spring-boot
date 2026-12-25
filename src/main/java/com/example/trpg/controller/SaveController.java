package com.example.trpg.controller;

import com.example.trpg.service.JsonFileRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.nio.file.*;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/saves")
public class SaveController {
    private final JsonFileRepository repo;
    public SaveController(JsonFileRepository repo){this.repo=repo;}

    @GetMapping
    public Map<String,Object> list() throws Exception {
        List<Map<String,Object>> out=new ArrayList<>();
        for(Path file:repo.jsonFiles("saves")){
            Map<String,Object> data=repo.readObject(file); if(data==null) continue;
            out.add(summary(data,file.getFileName().toString().replace(".json","")));
        }
        out.sort(Comparator.comparing(m->String.valueOf(m.getOrDefault("updatedAt","")),Comparator.reverseOrder()));
        return Map.of("saves",out);
    }

    @PostMapping
    public ResponseEntity<Map<String,Object>> create(@RequestBody(required=false) Map<String,Object> body) throws Exception {
        Map<String,Object> incoming=body==null?null:asMap(body.get("save"));
        if(incoming==null) return bad("BAD_REQUEST","缺少存档数据");
        return save(incoming);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String,Object>> update(@PathVariable String id,@RequestBody(required=false) Map<String,Object> body) throws Exception {
        if(!validId(id)) return bad("BAD_ID","存档 ID 不合法");
        Map<String,Object> incoming=body==null?null:asMap(body.getOrDefault("save",body));
        if(incoming==null) return bad("BAD_REQUEST","缺少存档数据");
        incoming=new LinkedHashMap<>(incoming); incoming.put("id",id);
        return save(incoming);
    }

    @GetMapping("/{id}/revisions")
    public ResponseEntity<Map<String,Object>> revisions(@PathVariable String id) throws Exception {
        if(!validId(id)) return bad("BAD_ID","存档 ID 不合法");
        Path file=repo.safeChild(repo.directory("saves"),id+".json"); Map<String,Object> data=repo.readObject(file);
        if(data==null) return ResponseEntity.notFound().build();
        List<?> list=data.get("revisions") instanceof List<?> l?l:List.of();
        return ResponseEntity.ok(Map.of("id",id,"revisions",list,"revision",data.getOrDefault("revision",1)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String,Object>> get(@PathVariable String id) throws Exception {
        if(!validId(id)) return bad("BAD_ID","存档 ID 不合法");
        Map<String,Object> data=repo.readObject(repo.safeChild(repo.directory("saves"),id+".json"));
        return data==null?ResponseEntity.notFound().build():ResponseEntity.ok(data);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String,Object>> delete(@PathVariable String id) throws Exception {
        if(!validId(id)) return bad("BAD_ID","存档 ID 不合法");
        Files.deleteIfExists(repo.safeChild(repo.directory("saves"),id+".json"));
        return ResponseEntity.ok(Map.of("ok",true));
    }

    private ResponseEntity<Map<String,Object>> save(Map<String,Object> incoming) throws Exception {
        String requested=String.valueOf(incoming.getOrDefault("id",""));
        String id=validId(requested)?requested:UUID.randomUUID().toString().replace("-","");
        Path file=repo.safeChild(repo.directory("saves"),id+".json");
        Map<String,Object> previous=repo.readObject(file);
        Instant now=Instant.now();
        Map<String,Object> payload=new LinkedHashMap<>(incoming);
        payload.put("id",id);
        payload.put("createdAt",previous!=null?previous.getOrDefault("createdAt",incoming.getOrDefault("createdAt",now.toString())):incoming.getOrDefault("createdAt",now.toString()));
        payload.put("updatedAt",now.toString());
        int revision=previous==null?1:((Number)previous.getOrDefault("revision",1)).intValue()+1;
        payload.put("revision",revision);
        List<Map<String,Object>> history=new ArrayList<>();
        if(previous!=null && previous.get("revisions") instanceof List<?> list) for(Object item:list) if(item instanceof Map<?,?> m) history.add(stringMap(m));
        if(previous!=null){Map<String,Object> snapshot=new LinkedHashMap<>(previous); snapshot.remove("revisions"); history.add(Map.of("revision",revision-1,"updatedAt",previous.getOrDefault("updatedAt",previous.get("createdAt")),"snapshot",snapshot));}
        payload.put("revisions",history);
        repo.writeObject(file,payload);
        return ResponseEntity.ok(Map.of("ok",true,"id",id,"revision",revision,"updatedAt",now.toString()));
    }

    private Map<String,Object> summary(Map<String,Object> data,String fallbackId){
        List<?> messages=data.get("messages") instanceof List<?> l?l:List.of();
        Map<String,Object> character=asMap(data.get("character"));
        Map<String,Object> out=new LinkedHashMap<>();
        out.put("id",data.getOrDefault("id",fallbackId)); out.put("title",data.getOrDefault("title","未命名记录"));
        out.put("moduleTitle",data.getOrDefault("moduleTitle","")); out.put("moduleId",data.getOrDefault("moduleId",""));
        out.put("cover",data.getOrDefault("cover","")); out.put("characterName",character.getOrDefault("name","调查员"));
        out.put("turns",messages.stream().filter(m->m instanceof Map<?,?> mm&&"user".equals(String.valueOf(mm.get("role")))).count());
        out.put("messages",messages.size()); out.put("revision",data.getOrDefault("revision",1));
        out.put("createdAt",data.get("createdAt")); out.put("updatedAt",data.getOrDefault("updatedAt",data.get("createdAt")));
        return out;
    }
    private static boolean validId(String id){return id!=null&&id.matches("[A-Za-z0-9_-]{6,64}");}
    @SuppressWarnings("unchecked") private static Map<String,Object> asMap(Object value){return value instanceof Map<?,?> m?stringMap(m):null;}
    private static Map<String,Object> stringMap(Map<?,?> value){Map<String,Object> out=new LinkedHashMap<>();value.forEach((k,v)->out.put(String.valueOf(k),v));return out;}
    private static ResponseEntity<Map<String,Object>> bad(String code,String message){return ResponseEntity.badRequest().body(Map.of("error",code,"message",message));}
}
