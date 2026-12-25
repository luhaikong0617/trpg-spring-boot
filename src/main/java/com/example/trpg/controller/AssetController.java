package com.example.trpg.controller;

import com.example.trpg.service.JsonFileRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.nio.file.*;
import java.security.MessageDigest;
import java.util.*;

@RestController
public class AssetController {
    private final JsonFileRepository repo;
    private static final Map<String,String> EXT=Map.of("image/png",".png","image/jpeg",".jpg","image/webp",".webp","image/gif",".gif");
    public AssetController(JsonFileRepository repo){this.repo=repo;}

    @GetMapping("/api/assets")
    public Map<String,Object> list() throws Exception {
        List<Map<String,Object>> assets=new ArrayList<>(); Path dir=repo.directory("assets");
        try(var stream=Files.list(dir)){
            for(Path p:stream.toList()){
                String name=p.getFileName().toString();
                if(!name.matches("[a-fA-F0-9]{8,64}\\.(png|jpg|webp|gif)"))continue;
                assets.add(Map.of("url","/assets/"+name,"name",name,"size",Files.size(p),"updatedAt",Files.getLastModifiedTime(p).toMillis()));
            }
        }
        assets.sort(Comparator.comparing(a->((Number)a.get("updatedAt")).longValue(),Comparator.reverseOrder()));
        return Map.of("ok",true,"assets",assets);
    }

    @PostMapping("/api/assets")
    public ResponseEntity<Map<String,Object>> upload(@RequestBody(required=false) Map<String,Object> body) throws Exception {
        String data=body==null?null:String.valueOf(body.getOrDefault("dataUrl",""));
        if(data==null)return bad("BAD_IMAGE","请上传 png / jpg / webp / gif 图片");
        int comma=data.indexOf(',');
        if(!data.startsWith("data:")||comma<0)return bad("BAD_IMAGE","图片数据格式错误");
        String mime=data.substring(5,comma).split(";")[0].toLowerCase();
        if(!EXT.containsKey(mime))return bad("BAD_IMAGE","请上传 png / jpg / webp / gif 图片");
        byte[] bytes;
        try{bytes=Base64.getDecoder().decode(data.substring(comma+1));}catch(IllegalArgumentException e){return bad("BAD_IMAGE","图片数据格式错误");}
        if(bytes.length>3*1024*1024)return ResponseEntity.status(413).body(Map.of("error","TOO_LARGE","message","图片不能超过 3MB"));
        String name=hex(MessageDigest.getInstance("SHA-256").digest(bytes)).substring(0,24)+EXT.get(mime);
        Path target=repo.safeChild(repo.directory("assets"),name); Files.write(target,bytes);
        return ResponseEntity.ok(Map.of("ok",true,"url","/assets/"+name,"size",bytes.length,"name",name));
    }

    @GetMapping("/assets/{*path}")
    public ResponseEntity<byte[]> get(@PathVariable String path) throws Exception {
        String normalized=path==null?"":path.replace('\\','/');
        while(normalized.startsWith("/"))normalized=normalized.substring(1);
        if(normalized.startsWith("/")||normalized.contains("..")||normalized.contains("//"))return ResponseEntity.notFound().build();
        String[] parts=normalized.split("/");
        String name=parts.length==1?parts[0]:"";
        if(parts.length==2&&parts[0].matches("t(240|480)"))name=parts[1];
        else if(parts.length!=1)return ResponseEntity.notFound().build();
        if(!name.matches("[a-fA-F0-9]{8,64}\\.(png|jpe?g|webp|gif)"))return ResponseEntity.notFound().build();
        Path base=repo.directory("assets"), target=repo.safeChild(base,normalized);
        if(!Files.exists(target)&&parts.length==2)target=repo.safeChild(base,name);
        if(!Files.exists(target))return ResponseEntity.notFound().build();
        String lower=name.toLowerCase();
        MediaType type=lower.endsWith(".png")?MediaType.IMAGE_PNG:
                (lower.endsWith(".jpg")||lower.endsWith(".jpeg"))?MediaType.IMAGE_JPEG:
                lower.endsWith(".gif")?MediaType.IMAGE_GIF:MediaType.parseMediaType("image/webp");
        return ResponseEntity.ok().cacheControl(CacheControl.noCache()).contentType(type).body(Files.readAllBytes(target));
    }
    private static String hex(byte[] bytes){StringBuilder b=new StringBuilder();for(byte v:bytes)b.append(String.format("%02x",v));return b.toString();}
    private static ResponseEntity<Map<String,Object>> bad(String code,String message){return ResponseEntity.badRequest().body(Map.of("error",code,"message",message));}
}


