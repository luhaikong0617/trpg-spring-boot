package com.example.trpg.controller;
import com.example.trpg.service.DiceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController
@RequestMapping("/api")
public class RollController {
    private final DiceService dice;
    public RollController(DiceService dice){this.dice=dice;}
    @PostMapping("/roll")
    public ResponseEntity<Map<String,Object>> roll(@RequestBody(required=false) Map<String,Object> body){
        Object raw=body==null?null:(body.containsKey("expr")?body.get("expr"):body.get("expression"));
        try{return ResponseEntity.ok(dice.roll(raw==null?null:String.valueOf(raw)));}
        catch(IllegalArgumentException e){return ResponseEntity.badRequest().body(Map.of("error","BAD_EXPR","message",e.getMessage()));}
    }
}
