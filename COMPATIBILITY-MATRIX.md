# TRPG 前后端兼容矩阵

目标：保持现有 `index.html`、`app.js`、`styles.css` 不改或只做最小配置改动，让 Spring Boot 后端替换 Node 后端时页面流程仍可用。

| 前端调用 | 方法 | Spring 路由 | 当前验证/约束 |
|---|---:|---|---|
| 首屏状态 | GET | `/api/state` | 200 JSON；包含 `configured`、`model`、`baseURL`、`node` |
| 模块列表 | GET | `/api/modules` | 200 JSON `{modules: []}`；无 `modules.json` 时安全返回空数组 |
| API 配置 | GET/POST | `/api/config` | 保持配置字段和 `configured/keyHint` |
| 连接测试 | POST | `/api/test` | 保持 `ok/message/latency` 结构 |
| 骰子 | POST | `/api/roll` | `expr` 例如 `1d100`；非法表达式返回 400 `BAD_EXPR` |
| 聊天 | POST | `/api/chat` | 无 Key 返回 400 `NO_KEY`；有 Key 时返回流式响应 |
| 聊天别名 | POST | `/api/chat/stream` | 与 `/api/chat` 兼容 |
| 角色 | GET/POST/PUT/DELETE | `/api/characters[/{id}]` | JSON 文件存储，404/400 保持明确 |
| 存档 | GET/POST/PUT/DELETE | `/api/saves[/{id}]` | 支持详情、revision/revisions、删除 |
| 剧本 | GET/POST/DELETE | `/api/scenarios[/{id}]` | 列表返回 `{scenarios: [...]}` |
| 图片资源 | GET/POST | `/api/assets` | 上传返回 `url`；图片通过 `/assets/{name}` 读取 |
| Wiki | GET | `/api/wiki` | 返回 `{entries: [...]}`；Wiki 图片走 `/wiki/{name}` |
| 静态首页 | GET | `/`、`/index.html` | 返回原页面，前端继续使用相对 API 路径 |

## 必测前端流程

1. 打开首页，确认首屏不报错且 `/api/state` 返回 200。
2. 新建/编辑角色，刷新后确认角色仍在。
3. 执行 `1d100` 骰子并检查结果渲染。
4. 创建、读取、重命名、删除存档，并查看 revision。
5. 加载剧本列表、详情、创建和删除剧本。
6. 上传图片、从资源库读取并在页面展示。
7. 打开 Wiki，确认列表和图片资源可读取。
8. 未配置 Key 时聊天应显示清晰的“未配置 API Key”，不能出现空白卡死。
9. 配置 Key 后验证 `/api/chat` 首字节、事件顺序、结束事件和错误事件；前端取消请求后连接能关闭。
10. 浏览器控制台无由 Spring 路由缺失造成的 404/500。

## 切换与回滚

Spring 迁移使用独立目录和独立 `data`。正式切换前保留原 Node 服务；若任何流程失败，停止 Spring 并恢复 Node 服务，不删除或覆盖原数据。
