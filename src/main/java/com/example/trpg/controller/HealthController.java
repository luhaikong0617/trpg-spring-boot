package com.example.trpg.controller;
import com.example.trpg.service.FileStoreService;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController
@RequestMapping("/api")
public class HealthController {
    private final FileStoreService store;
    public HealthController(FileStoreService store){this.store=store;}
    @PostMapping("/test")
    public Map<String,Object> test(@RequestBody(required=false) Map<String,Object> ignored){
        Map<String,Object> result=new LinkedHashMap<>(); result.put("ok",true); result.put("configured",store.state().get("configured"));
        result.put("model",store.state().get("model")); result.put("storage","file"); result.put("backend","spring-boot"); return result;
    }
}
