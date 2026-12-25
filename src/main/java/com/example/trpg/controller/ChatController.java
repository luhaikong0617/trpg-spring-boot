package com.example.trpg.controller;
import com.example.trpg.service.ChatService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController
@RequestMapping("/api")
public class ChatController {
    private final ChatService chat;
    public ChatController(ChatService chat){this.chat=chat;}
    @PostMapping({"/chat","/chat/stream"})
    public Object chat(@RequestBody(required=false) Map<String,Object> body) {
        if(!chat.hasEnvironmentKey()) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error","NO_KEY","message",chat.noKeyMessage()));
        Object raw=body==null?null:body.get("messages");
        if(!(raw instanceof Collection<?> messages)||messages.isEmpty()) return ResponseEntity.badRequest().body(Map.of("error","BAD_REQUEST","message","缺少对话消息"));
        return chat.stream(body);
    }
}
