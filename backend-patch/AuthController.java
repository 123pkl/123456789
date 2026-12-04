package com.fenglin.springboottest;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.crypto.Mac;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 鬼杀队登录 / 注册接口（单文件自包含，零新增 Maven 依赖）。
 *
 * 基础路径 /api/auth，统一响应 {"code":200,"msg":"...","data":{...}}，
 * code=200 成功、code=400 业务失败（HTTP 状态始终 200，便于前端统一解析）。
 *
 * 账号以 JSON 文件持久化到运行目录下的 data/kimetsu_users.json，
 * 首次启动自动 seed 4 个预置账号；口令用 PBKDF2WithHmacSHA256 加盐存储，
 * 登录后签发 12 小时有效的手写 HS256 JWT。
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private static final Path DATA_FILE = Paths.get("data", "kimetsu_users.json");
    private static final String JWT_SECRET = "kimetsu-no-yaiba-hs256-secret-2026";
    private static final long JWT_TTL_SECONDS = 12L * 60 * 60;
    private static final int PBKDF2_ITERATIONS = 60_000;
    private static final int PBKDF2_BITS = 256;
    private static final int SALT_BYTES = 16;
    private static final int MAX_LOGIN_FAILS = 5;
    private static final long LOCK_MILLIS = 60_000L;
    private static final int REGISTER_WINDOW_LIMIT = 10;

    private static final String[][] SEED_ACCOUNTS = {
            {"灶门炭治郎", "123456", "日之呼吸"},
            {"灶门祢豆子", "123456", "血鬼术"},
            {"水柱义勇", "123456", "水之呼吸"},
            {"炎柱炼狱", "123456", "炎之呼吸"}
    };

    private final ObjectMapper mapper = new ObjectMapper();
    private final SecureRandom random = new SecureRandom();
    private final ConcurrentHashMap<String, Guard> guards = new ConcurrentHashMap<>();
    private final Object storeLock = new Object();
    private List<Map<String, Object>> accounts;

    // ------------------------------------------------------------------ 接口

    @GetMapping("/ping")
    public Map<String, Object> ping() {
        return ok("pong", null);
    }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody(required = false) Map<String, Object> body,
                                        HttpServletRequest request) {
        String name = str(body, "name");
        String password = str(body, "password");
        String breath = str(body, "breath");

        if (name.isEmpty()) return fail("请填写队员名号");
        if (password.length() < 6) return fail("日轮刀口令至少需要 6 位");
        if (breath.isEmpty()) return fail("请选择呼吸流派");

        String ip = clientIp(request);
        Guard regGuard = guards.computeIfAbsent("reg|" + ip, k -> new Guard());
        synchronized (regGuard) {
            long now = System.currentTimeMillis();
            if (now - regGuard.windowStart > LOCK_MILLIS) {
                regGuard.windowStart = now;
                regGuard.windowCount = 0;
            }
            if (++regGuard.windowCount > REGISTER_WINDOW_LIMIT) {
                return fail("登记过于频繁，请稍后再试");
            }
        }

        synchronized (storeLock) {
            for (Map<String, Object> a : store()) {
                if (name.equals(a.get("name"))) return fail("该名号已被登记，请换一个");
            }
            Map<String, Object> created = newAccount(name, password, breath, false);
            store().add(created);
            persist();
            return ok("登记成功", safe(created));
        }
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody(required = false) Map<String, Object> body,
                                     HttpServletRequest request) {
        String name = str(body, "name");
        String password = str(body, "password");
        if (name.isEmpty()) return fail("请填写队员名号");
        if (password.isEmpty()) return fail("请填写日轮刀口令");

        String ip = clientIp(request);
        String key = "login|" + ip + "|" + name;
        Guard guard = guards.computeIfAbsent(key, k -> new Guard());
        synchronized (guard) {
            if (guard.lockedUntil > System.currentTimeMillis()) {
                return fail("连续失败次数过多，已临时锁定，请 60 秒后再试");
            }
        }

        // 演示账号：任意口令可登录，不落盘、不查库
        if ("炭治郎".equals(name) || "demo".equals(name)) {
            guards.remove(key);
            Map<String, Object> demo = new LinkedHashMap<>();
            demo.put("id", "demo");
            demo.put("name", "灶门炭治郎");
            demo.put("breath", "日之呼吸");
            demo.put("demo", true);
            demo.put("token", sign(demo));
            return ok("登录成功（演示账号）", demo);
        }

        Map<String, Object> matched = null;
        synchronized (storeLock) {
            for (Map<String, Object> a : store()) {
                if (name.equals(a.get("name"))) {
                    matched = a;
                    break;
                }
            }
        }
        if (matched == null || !verify(password, String.valueOf(matched.get("salt")),
                String.valueOf(matched.get("hash")))) {
            synchronized (guard) {
                if (++guard.fails >= MAX_LOGIN_FAILS) {
                    guard.fails = 0;
                    guard.lockedUntil = System.currentTimeMillis() + LOCK_MILLIS;
                }
            }
            return fail("名号或口令有误");
        }

        guards.remove(key);
        Map<String, Object> data = safe(matched);
        data.put("token", sign(data));
        return ok("登录成功", data);
    }

    @GetMapping("/me")
    public Map<String, Object> me(@RequestHeader(value = "Authorization", required = false) String auth) {
        if (auth == null || !auth.startsWith("Bearer ")) return fail("未登录或凭证缺失");
        Map<String, Object> claims = verifyToken(auth.substring(7).trim());
        if (claims == null) return fail("凭证无效或已过期");
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", claims.get("id"));
        data.put("name", claims.get("name"));
        data.put("breath", claims.get("breath"));
        if (Boolean.TRUE.equals(claims.get("demo"))) data.put("demo", true);
        return ok("ok", data);
    }

    // ------------------------------------------------------------------ 存储

    private List<Map<String, Object>> store() {
        if (accounts != null) return accounts;
        try {
            if (Files.exists(DATA_FILE)) {
                accounts = mapper.readValue(Files.readAllBytes(DATA_FILE),
                        new TypeReference<List<Map<String, Object>>>() {});
            } else {
                accounts = new ArrayList<>();
                for (String[] seed : SEED_ACCOUNTS) {
                    accounts.add(newAccount(seed[0], seed[1], seed[2], false));
                }
                persist();
            }
        } catch (Exception e) {
            accounts = new ArrayList<>();
        }
        if (accounts == null) accounts = new ArrayList<>();
        return accounts;
    }

    private void persist() {
        try {
            Path parent = DATA_FILE.getParent();
            if (parent != null) Files.createDirectories(parent);
            Files.write(DATA_FILE, mapper.writerWithDefaultPrettyPrinter().writeValueAsBytes(accounts));
        } catch (Exception e) {
            throw new IllegalStateException("账号数据写入失败: " + DATA_FILE, e);
        }
    }

    private Map<String, Object> newAccount(String name, String password, String breath, boolean demo) {
        Map<String, Object> a = new LinkedHashMap<>();
        a.put("id", UUID.randomUUID().toString());
        a.put("name", name);
        a.put("breath", breath);
        a.put("demo", demo);
        try {
            byte[] salt = new byte[SALT_BYTES];
            random.nextBytes(salt);
            a.put("salt", b64(salt));
            a.put("hash", hash(password, salt));
        } catch (Exception e) {
            throw new IllegalStateException("口令哈希失败", e);
        }
        return a;
    }

    private static Map<String, Object> safe(Map<String, Object> a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.get("id"));
        m.put("name", a.get("name"));
        m.put("breath", a.get("breath"));
        if (Boolean.TRUE.equals(a.get("demo"))) m.put("demo", true);
        return m;
    }

    // ------------------------------------------------------------------ 口令

    private String hash(String password, byte[] salt) throws Exception {
        PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, PBKDF2_ITERATIONS, PBKDF2_BITS);
        try {
            return b64(SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded());
        } finally {
            spec.clearPassword();
        }
    }

    private boolean verify(String password, String saltB64, String hashB64) {
        try {
            byte[] salt = Base64.getDecoder().decode(saltB64);
            byte[] expected = Base64.getDecoder().decode(hashB64);
            return MessageDigest.isEqual(expected, Base64.getDecoder().decode(hash(password, salt)));
        } catch (Exception e) {
            return false;
        }
    }

    // ------------------------------------------------------------------ JWT

    private String sign(Map<String, Object> subject) {
        try {
            String header = b64url(mapper.writeValueAsBytes(
                    Map.of("alg", "HS256", "typ", "JWT")));
            Map<String, Object> payload = new LinkedHashMap<>(subject);
            long now = Instant.now().getEpochSecond();
            payload.put("iat", now);
            payload.put("exp", now + JWT_TTL_SECONDS);
            String body = b64url(mapper.writeValueAsBytes(payload));
            String signature = b64url(hmac((header + "." + body).getBytes(StandardCharsets.UTF_8)));
            return header + "." + body + "." + signature;
        } catch (Exception e) {
            throw new IllegalStateException("签发凭证失败", e);
        }
    }

    private Map<String, Object> verifyToken(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) return null;
            byte[] expected = hmac((parts[0] + "." + parts[1]).getBytes(StandardCharsets.UTF_8));
            if (!MessageDigest.isEqual(expected, Base64.getUrlDecoder().decode(parts[2]))) return null;
            Map<String, Object> claims = mapper.readValue(Base64.getUrlDecoder().decode(parts[1]),
                    new TypeReference<Map<String, Object>>() {});
            Object exp = claims.get("exp");
            if (!(exp instanceof Number) || ((Number) exp).longValue() < Instant.now().getEpochSecond()) {
                return null;
            }
            return claims;
        } catch (Exception e) {
            return null;
        }
    }

    private byte[] hmac(byte[] data) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(JWT_SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return mac.doFinal(data);
    }

    // ------------------------------------------------------------------ 工具

    private static String b64(byte[] bytes) {
        return Base64.getEncoder().encodeToString(bytes);
    }

    private static String b64url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String str(Map<String, Object> body, String key) {
        if (body == null) return "";
        Object v = body.get(key);
        if (v == null) return "";
        return String.valueOf(v).trim();
    }

    private static String clientIp(HttpServletRequest request) {
        if (request == null) return "unknown";
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isEmpty()) return forwarded.split(",")[0].trim();
        return request.getRemoteAddr();
    }

    private static Map<String, Object> ok(String msg, Map<String, Object> data) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("code", 200);
        r.put("msg", msg);
        if (data != null) r.put("data", data);
        return r;
    }

    private static Map<String, Object> fail(String msg) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("code", 400);
        r.put("msg", msg);
        return r;
    }

    /** 登录失败计数 / 注册窗口计数 */
    private static final class Guard {
        int fails = 0;
        long lockedUntil = 0L;
        int windowCount = 0;
        long windowStart = System.currentTimeMillis();
    }
}
