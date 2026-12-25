package com.example.trpg.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

@Service
public class ChatService {
    private final ObjectMapper mapper;
    private final FileStoreService store;
    private final HttpClient client;
    private final long readTimeoutMs;

    public ChatService(ObjectMapper mapper, FileStoreService store,
                       @Value("${trpg.chat-connect-timeout-ms:15000}") long connectTimeoutMs,
                       @Value("${trpg.chat-read-timeout-ms:120000}") long readTimeoutMs) {
        this.mapper=mapper; this.store=store; this.readTimeoutMs=readTimeoutMs;
        this.client=HttpClient.newBuilder().connectTimeout(Duration.ofMillis(connectTimeoutMs)).build();
    }
    public boolean hasEnvironmentKey(){String key=System.getenv("DEEPSEEK_API_KEY");return key!=null&&!key.isBlank();}
    public String noKeyMessage(){return "未检测到 DEEPSEEK_API_KEY。请在服务器环境变量中配置 API Key，密钥不会从接口返回。";}

    public SseEmitter stream(Map<String,Object> body) {
        SseEmitter emitter=new SseEmitter(readTimeoutMs);
        String key=System.getenv().getOrDefault("DEEPSEEK_API_KEY","");
        Map<String,Object> config=store.resolvedConfig();
        String base=String.valueOf(config.get("baseURL")).replaceAll("/+$","");
        String url=base.endsWith("/chat/completions")?base:base+"/chat/completions";
        String model=String.valueOf(config.get("model"));
        ObjectNode payload=buildPayload(body,model,config);
        HttpRequest request=HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofMillis(readTimeoutMs))
                .header("Content-Type","application/json").header("Accept","text/event-stream")
                .header("Authorization","Bearer "+key).POST(HttpRequest.BodyPublishers.ofString(payload.toString())).build();
        AtomicBoolean closed=new AtomicBoolean(false);
        CompletableFuture<HttpResponse<InputStream>> future=client.sendAsync(request,HttpResponse.BodyHandlers.ofInputStream());
        Runnable cancel=()->{if(closed.compareAndSet(false,true))future.cancel(true);};
        emitter.onCompletion(cancel); emitter.onTimeout(()->{cancel.run();emitter.complete();}); emitter.onError(error->cancel.run());
        future.thenAccept(response->{
            if(closed.get()){close(response.body());return;}
            try {
                if(response.statusCode()<200||response.statusCode()>=300){
                    String detail=readLimited(response.body(),1200);
                    send(emitter,event("error","上游模型返回 HTTP "+response.statusCode()+": "+detail)); emitter.complete(); return;
                }
                readSse(response.body(),emitter,model,closed);
            } catch(Exception error) {
                if(!closed.get()){try{send(emitter,event("error","读取模型流失败："+error.getMessage()));}catch(Exception ignored){} emitter.complete();}
            } finally {close(response.body());}
        }).exceptionally(error->{if(!closed.get()){try{send(emitter,event("error","连接模型端点失败："+rootMessage(error)));}catch(Exception ignored){} emitter.complete();}return null;});
        return emitter;
    }

    private void readSse(InputStream input,SseEmitter emitter,String model,AtomicBoolean closed)throws IOException {
        StringBuilder text=new StringBuilder(), thinking=new StringBuilder();
        try(BufferedReader reader=new BufferedReader(new InputStreamReader(input,java.nio.charset.StandardCharsets.UTF_8))) {
            String line;
            while(!closed.get()&&(line=reader.readLine())!=null) {
                if(!line.startsWith("data:"))continue;
                String data=line.substring(5).trim(); if(data.isBlank())continue; if("[DONE]".equals(data))break;
                JsonNode chunk; try{chunk=mapper.readTree(data);}catch(Exception ignored){continue;}
                JsonNode delta=chunk.path("choices").path(0).path("delta");
                String reason=delta.path("reasoning_content").asText("");
                if(!reason.isBlank()){thinking.append(reason);send(emitter,Map.of("thinking",reason));}
                String content=delta.path("content").asText("");
                if(!content.isBlank()){text.append(content);send(emitter,Map.of("delta",content));}
            }
        }
        if(!closed.get()){send(emitter,Map.of("done",true,"text",text.toString(),"thinking",thinking.toString(),"model",model));emitter.complete();}
    }

    private ObjectNode buildPayload(Map<String,Object> body,String model,Map<String,Object> config) {
        ObjectNode payload=mapper.createObjectNode(); payload.put("model",model); ArrayNode messages=payload.putArray("messages");
        String system=body==null?"":String.valueOf(body.getOrDefault("system",""));
        if(!system.isBlank()){ObjectNode item=messages.addObject();item.put("role","system");item.put("content",system.substring(0,Math.min(20000,system.length())));}
        Object raw=body==null?null:body.get("messages");
        if(raw instanceof Collection<?> list){
            List<?> items=new ArrayList<>(list); int start=Math.max(0,items.size()-40);
            for(Object value:items.subList(start,items.size())){
                if(!(value instanceof Map<?,?> source))continue;
                Object roleValue=source.get("role"), contentValue=source.get("content");
                String role=roleValue==null?"":String.valueOf(roleValue);
                if(("user".equals(role)||"assistant".equals(role))&&contentValue instanceof String text){
                    ObjectNode item=messages.addObject();item.put("role",role);item.put("content",text.substring(0,Math.min(20000,text.length())));
                }
            }
        }
        double temp=number(config.get("temperature"),0.85);
        if(body!=null&&body.get("temperature") instanceof Number n)temp=Math.max(0,Math.min(1.5,n.doubleValue()));
        payload.put("temperature",temp); payload.put("max_tokens",((Number)config.getOrDefault("maxTokens",2600)).intValue()); payload.put("stream",true);
        return payload;
    }
    private static double number(Object v,double fallback){return v instanceof Number n?n.doubleValue():fallback;}
    private void send(SseEmitter emitter,Map<String,Object> data)throws IOException{emitter.send(SseEmitter.event().data(mapper.writeValueAsString(data)));}
    private static Map<String,Object> event(String key,String value){return Map.of(key,value);}
    private static String readLimited(InputStream in,int max)throws IOException{byte[] b=in.readNBytes(max);return new String(b,java.nio.charset.StandardCharsets.UTF_8);}
    private static void close(InputStream in){try{in.close();}catch(Exception ignored){}}
    private static String rootMessage(Throwable e){Throwable t=e instanceof CompletionException&&e.getCause()!=null?e.getCause():e;return t.getMessage()==null?t.toString():t.getMessage();}
}

