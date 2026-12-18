# 问题修复报告（Code Review 修复）

> **Change** `产品空间-新建（待办事项创建）` · **日期** `2026-12-18` · **驱动** `cr_report.md` §8 修复任务列表
> **技能** dtazziboot-java-coding-standards · **阶段** review / 问题修复

## 1. 修复结果总览

| # | 问题 | 等级 | 状态 | 说明 |
|---|------|------|------|------|
| 1 | M016 `TodoServiceImpl.java:75` `LocalDateTime.now()` 未显式指定时区 | P1 | ✅ 已修复 | 新增 `BUSINESS_ZONE_ID = ZoneId.of("Asia/Shanghai")` 常量，`now(BUSINESS_ZONE_ID)` 显式取时 |
| 2 | S8.1 `TodoCreateRequest.java:28` creatorId 客户端透传（水平越权写隐患） | P1 | ⏭️ 登记跟踪 | 系分假设 A02 已接受的过渡方案，待统一身份体系落地后改服务端填充；本期不改码 |
| 3 | A2.2 `TodoServiceImplTest.java:21,23` 静态通配符 import | P2 | ✅ 已修复 | 展开为 9 条显式静态 import（Assertions×4 / Mockito×4 / ArgumentMatchers×1） |
| 4 | R01 边界语义 `TodoCreateRequest.java:16` `@Size(max=100)` 校验未 trim 原始串 | P2 | ✅ 已修复 | 移除 DTO 层 `@Size`，长度校验统一由 Service 层 trim 后执行（错误码 TODO_001 不变），字段注释说明 |
| 5 | G16.1 创建接口 metrics 埋点未落地 | P2 | ⏭️ 登记跟踪 | 项目无监控基础设施，按系分 §6.5 规划随监控设施接入补齐 |
| 6 | design §6.4.2.1「用户只能以本人身份创建」与 A02 过渡实现不符 | P2 | ✅ 已修复 | 修订文档表述，如实描述入参透传过渡方案与越权写隐患登记 |

## 2. 变更文件清单

| 文件 | 变更 |
|------|------|
| `src/main/java/com/example/orgmgmt/service/impl/TodoServiceImpl.java` | +`import java.time.ZoneId`；+`BUSINESS_ZONE_ID` 常量；`LocalDateTime.now()` → `LocalDateTime.now(BUSINESS_ZONE_ID)` |
| `src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java` | 静态通配符 import ×2 → 显式静态 import ×9 |
| `src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java` | title 字段移除 `@Size(max=100)`，注释说明校验归属 Service 层（`@Size` import 仍被 description 使用，保留） |
| `.agents/20261218-产品空间-新建_目标_帮助用户记录日常待/design.md` | §6.4.2.1 修订为与 A02 过渡实现一致的表述 |

## 3. 行为影响评估

- **R01 语义对齐**：原始串 >100 但 trim 后 ≤100 的请求现按系分 R01 通过（此前被 Controller 层误拒）；trim 后 >100 仍抛 TODO_001，错误码与消息不变。
- **时区**：落库时间基准固定为 `Asia/Shanghai`，消除 JVM 默认时区漂移风险。
- **其余**：无接口签名、出参结构、数据库结构变更；10 个单测用例语义不受影响（测试不依赖 DTO 层 `@Size`，直接调 Service）。

## 4. CHECK

### L1 静态检查

| 检查项 | 符合情况 |
|--------|:--------:|
| 命名规范（常量全大写 `BUSINESS_ZONE_ID`） | ✅ |
| 异常日志（未新增异常路径，沿用既有） | ✅ |
| import 规范（无通配符） | ✅ |
| 常量规范（时区/长度均为具名常量，无魔法值） | ✅ |

### L2 动态验证

| 验证项 | 状态 | 说明 |
|--------|:----:|------|
| 编译验证 | ⚠️ 跳过 | 执行环境无 JDK / Maven / Gradle（`command -v mvn gradle javac java` 均无，`/usr/lib/jvm` 不存在） |
| 单测验证 | ⚠️ 跳过 | 同上 |

[降级说明] 因环境无 Java 工具链，按降级协议切换为静态代码审查：已核对 `LocalDateTime.now(ZoneId)` 为标准 API、静态 import 覆盖测试类全部已用方法（assertNotNull/assertEquals/assertTrue/assertThrows/any/doAnswer/never/verify/when）、`@Size` 导入仍被引用无误删。

### 📋 待人工验证

```bash
mvn compile -DskipTests
mvn test -Dtest=TodoServiceImplTest
```

## 5. 遗留跟踪项

1. **S8.1（P1）**：统一身份体系落地后，creatorId 改为服务端从安全上下文填充并移除入参。
2. **G16.1（P2）**：监控设施接入后补齐创建接口 metrics（调用量/成功率/耗时）。
