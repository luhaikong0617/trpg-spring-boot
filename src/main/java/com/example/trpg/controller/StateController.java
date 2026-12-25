package com.example.trpg.controller;
import com.example.trpg.service.FileStoreService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController
@RequestMapping("/api")
public class StateController {
    private final FileStoreService store;
    public StateController(FileStoreService store){this.store=store;}
    @GetMapping("/state") public Map<String,Object> state(){return store.state();}
}
