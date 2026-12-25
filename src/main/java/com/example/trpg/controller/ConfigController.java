package com.example.trpg.controller;
import com.example.trpg.service.FileStoreService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.io.IOException;
import java.util.*;
@RestController
@RequestMapping("/api")
public class ConfigController {
    private final FileStoreService store;
    public ConfigController(FileStoreService store){this.store=store;}
    @GetMapping("/config") public Map<String,Object> getConfig(){return store.state();}
    @PostMapping("/config")
    public ResponseEntity<Map<String,Object>> saveConfig(@RequestBody(required=false) Map<String,Object> body) throws IOException {
        Map<String,Object> next=new LinkedHashMap<>(store.loadConfig()), in=body==null?Map.of():body;
        copyString(in,next,"baseURL"); copyString(in,next,"model");
        if(in.get("apiKey") instanceof String v && !"__KEEP__".equals(v)) next.put("apiKey",v.trim());
        copyNumber(in,next,"temperature",0,1.5); copyNumber(in,next,"maxTokens",200,8000);
        store.saveConfig(next); Map<String,Object> result=new LinkedHashMap<>(store.state()); result.put("ok",true); return ResponseEntity.ok(result);
    }
    private static void copyString(Map<String,Object> from,Map<String,Object> to,String key){if(from.get(key) instanceof String v && !v.isBlank())to.put(key,v.trim());}
    private static void copyNumber(Map<String,Object> from,Map<String,Object> to,String key,double min,double max){
        if(from.get(key) instanceof Number n){double v=Math.max(min,Math.min(max,n.doubleValue()));to.put(key,key.equals("maxTokens")?(int)v:v);}
    }
}
