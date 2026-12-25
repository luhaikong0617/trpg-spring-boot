# TRPG Spring Boot

一个将个人 TRPG 跑团 Web 应用后端迁移到 Java Spring Boot 的全栈练习项目。

## 项目定位

- **后端**：Java 17、Spring Boot 3.5.8、Spring Web、Bean Validation
- **前端**：保留原项目的 HTML/CSS/JavaScript 交互界面，统一通过 `/api/...` 调用后端
- **接口**：状态、配置、掷骰、角色、模组、剧本、存档、资源、Wiki、聊天与 SSE 流式聊天
- **工程重点**：分层结构、文件持久化、统一错误处理、输入校验、兼容原有 API

## 目录结构

```text
src/main/java/com/example/trpg/
├─ controller/      REST 与 SSE 接口
├─ service/         文件仓储、骰子、聊天等业务逻辑
├─ exception/       全局异常处理
└─ config/          Web 配置
src/main/resources/static/  前端静态资源
src/test/                    API Smoke/资源接口测试
```

## 运行

需要 Java 17 与 Maven：

```powershell
mvn test
mvn spring-boot:run
```

浏览器打开 `http://127.0.0.1:7788/`。

## AI 配置

不要把真实 API Key 写入 Git。运行前通过环境变量配置：

```powershell
$env:DEEPSEEK_API_KEY = "你的 API Key"
mvn spring-boot:run
```

未配置 Key 时，聊天接口会返回明确的 `NO_KEY` 错误，不会泄露密钥。

## 测试

```powershell
mvn test
```

测试覆盖健康检查、状态接口、角色/资源读取、掷骰、校验错误与无 Key 聊天分支。

## 公开仓库说明

为保护原项目中的个人存档、角色图片、Wiki 素材和本地配置，本仓库只公开 Java 源码、前端代码、测试和文档；运行时数据目录需要使用者自行准备。

原项目与这个 Spring Boot 版本相互独立，迁移版不会覆盖原项目。