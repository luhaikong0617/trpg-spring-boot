package com.example.trpg.service;
import org.springframework.stereotype.Service;
import java.security.SecureRandom;
import java.util.*;
import java.util.regex.*;
@Service
public class DiceService {
    private static final Pattern EXPR=Pattern.compile("^(\\d{0,2})d(\\d{1,3})([+-]\\d{1,3})?$",Pattern.CASE_INSENSITIVE);
    private final SecureRandom random=new SecureRandom();
    public Map<String,Object> roll(String expression) {
        String text=expression==null||expression.isBlank()?"1d100":expression.trim().toLowerCase();
        Matcher m=EXPR.matcher(text); if(!m.matches()) throw new IllegalArgumentException("骰子表达式不合法，请使用 1d100、2d6+1 等格式");
        int count=clamp(parse(m.group(1),1),1,20), sides=clamp(parse(m.group(2),100),2,1000), modifier=m.group(3)==null?0:Integer.parseInt(m.group(3));
        List<Integer> faces=new ArrayList<>(); for(int i=0;i<count;i++) faces.add(random.nextInt(sides)+1);
        int total=faces.stream().mapToInt(Integer::intValue).sum()+modifier;
        String canonical=count+"d"+sides+(modifier==0?"":(modifier>0?"+":"")+modifier);
        Map<String,Object> result=new LinkedHashMap<>(); result.put("expr",canonical); result.put("faces",faces); result.put("value",total); result.put("total",total); result.put("modifier",modifier); return result;
    }
    private static int parse(String v,int fallback){return v==null||v.isBlank()?fallback:Integer.parseInt(v);}
    private static int clamp(int v,int min,int max){return Math.max(min,Math.min(max,v));}
}
