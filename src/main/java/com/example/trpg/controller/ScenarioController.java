package com.example.trpg.controller;

import com.example.trpg.service.JsonFileRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.nio.file.*;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/scenarios")
public class ScenarioController {
    private final JsonFileRepository repo;
    public ScenarioController(JsonFileRepository repo){this.repo=repo;}

    @GetMapping
    public Map<String,Object> list() throws Exception {
        List<Map<String,Object>> out=new ArrayList<>();
        for(Path file:repo.jsonFiles("scenarios")){
            if(file.getFileName().toString().equalsIgnoreCase("wiki.json")) continue;
            Map<String,Object> data=repo.readObject(file); if(data==null) continue;
            out.add(summary(data,file.getFileName().toString().replace(".json","")));
        }
        out.sort(Comparator.comparing(m->String.valueOf(m.getOrDefault("updatedAt","")),Comparator.reverseOrder()));
        return Map.of("scenarios",out);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String,Object>> get(@PathVariable String id) throws Exception {
        if(!validId(id)) return bad("BAD_ID","剧本 ID 不合法");
        Map<String,Object> data=repo.readObject(repo.safeChild(repo.directory("scenarios"),id+".json"));
        return data==null?ResponseEntity.notFound().build():ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<Map<String,Object>> save(@RequestBody(required=false) Map<String,Object> body) throws Exception {
        if(body==null || String.valueOf(body.getOrDefault("title","")).trim().isBlank()) return bad("NO_TITLE","剧本需要一个标题");
        String title=String.valueOf(body.get("title")).trim();
        String rawId=String.valueOf(body.getOrDefault("id",""));
        String id=validId(rawId)?rawId:slug(title);
        Path file=repo.safeChild(repo.directory("scenarios"),id+".json");
        Map<String,Object> previous=repo.readObject(file), payload=new LinkedHashMap<>();
        payload.put("id",id); payload.put("title",title);
        copy(body,previous,payload,"subtitle","system","tags","brief","intro","cover","sections","rules","characters");
        payload.put("system","coc".equals(payload.get("system"))?"coc":"academy");
        if(!(payload.get("sections") instanceof List<?>)) payload.put("sections",splitSections(String.valueOf(body.getOrDefault("text",""))));
        payload.put("createdAt",previous==null?Instant.now().toString():previous.getOrDefault("createdAt",Instant.now().toString()));
        payload.put("updatedAt",Instant.now().toString());
        repo.writeObject(file,payload);
        return ResponseEntity.ok(Map.of("ok",true,"id",id,"sections",size(payload.get("sections")),"characters",size(payload.get("characters")),"scenario",payload));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String,Object>> delete(@PathVariable String id) throws Exception {
        if(!validId(id)) return bad("BAD_ID","剧本 ID 不合法");
        Files.deleteIfExists(repo.safeChild(repo.directory("scenarios"),id+".json"));
        return ResponseEntity.ok(Map.of("ok",true));
    }

    private Map<String,Object> summary(Map<String,Object> data,String fallback){
        Map<String,Object> out=new LinkedHashMap<>();
        out.put("id",data.getOrDefault("id",fallback)); out.put("title",data.getOrDefault("title","未命名剧本"));
        out.put("subtitle",data.getOrDefault("subtitle","")); out.put("system","coc".equals(data.get("system"))?"coc":"academy");
        out.put("tags",data.getOrDefault("tags",List.of())); out.put("brief",data.getOrDefault("brief",""));
        out.put("intro",data.getOrDefault("intro","")); out.put("rules",data.getOrDefault("rules",List.of()));
        out.put("sections",data.getOrDefault("sections",List.of())); out.put("sectionCount",size(data.get("sections")));
        out.put("cover",data.getOrDefault("cover","")); out.put("characterCount",size(data.get("characters")));
        out.put("characters",data.getOrDefault("characters",List.of())); out.put("updatedAt",data.getOrDefault("updatedAt",data.get("createdAt")));
        return out;
    }
    private static void copy(Map<String,Object> body,Map<String,Object> old,Map<String,Object> out,String... keys){
        for(String k:keys){if(body.containsKey(k))out.put(k,body.get(k));else if(old!=null&&old.containsKey(k))out.put(k,old.get(k));}
    }
    private static int size(Object v){return v instanceof Collection<?> c?c.size():0;}
    private static boolean validId(String id){return id!=null&&id.matches("[A-Za-z0-9_-]{6,64}");}
    private static String slug(String text){String ascii=text.toLowerCase().replaceAll("[^a-z0-9]+","-").replaceAll("^-+|-+$","");return ascii.length()>=3?ascii.substring(0,Math.min(40,ascii.length())):"scenario-"+UUID.randomUUID().toString().replace("-","").substring(0,10);}
    private static List<Map<String,Object>> splitSections(String text){
        List<Map<String,Object>> out=new ArrayList<>(); String raw=text==null?"":text.trim(); if(raw.isBlank())return out;
        String[] blocks=raw.split("(?m)(?=^#{1,4}\\s+)");
        for(String block:blocks){String b=block.trim();if(!b.isBlank()){Map<String,Object> section=new LinkedHashMap<>();section.put("title","片段");section.put("text",b.replaceFirst("^#{1,4}\\s*",""));out.add(section);}}
        if(out.isEmpty()){Map<String,Object> section=new LinkedHashMap<>();section.put("title","全文");section.put("text",raw);out.add(section);}
        return out;
    }
    private static ResponseEntity<Map<String,Object>> bad(String code,String message){return ResponseEntity.badRequest().body(Map.of("error",code,"message",message));}
}
