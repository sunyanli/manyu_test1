# Code Review Checklist

> **Change** `1221个人空间-新建（最小闭环：仅创建待办事项）` · **分支/Commit** `task/DEV-6067e258-f92d-11f1-83be-47d7742a16ba-1b3b0493-277a-4da4-af37-ddbb6c35fe55` / `82e5e3d`（编码实现） · **日期** `2026-12-21`
>
> **AI**：唯一进度源；状态仅用 `⬜` `✅` `❌` `⚠️` `N/A`。
> **Spec 来源**：`.agents/20261221-1221个人空间-新建_目标_帮助用户记/design.md`（系分）、`impl.md`（编码报告）。
> **预扫**：已先执行 `scan-all-rules.sh src/main/java src/test/java src/main/resources/mapper`，输出 2 条命中（G16.2、M016），已并入 Step 3/4 并人工复核。

---

## Step 1 — 执行队列（产物 A）

变更文件 28 个，其中 `.java` 17 个（含 1 个测试类）；非 Java（`.gitignore`、docs、pom.xml、application.yml、TodoItemMapper.xml、todo_item.sql、impl.md）标 `跳过`（application.yml 中 S9.1 命中仍计入报告）。

| # | 文件（仓库相对路径） | 归属原因 | Step2 | Step3 | G1 | G2 | G3 | G4 | G5 | G6 | G7 | G8 | G9 | G10 | G11 | G12 | G13 | G14 | G15 | G16 | G17 | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 | S9 | S10 | 总状态 |
|---|----------------------|----------|-------|-------|----|----|----|----|----|----|----|----|----|-----|-----|-----|-----|-----|-----|-----|-----|----|----|----|----|----|----|----|----|----|-----|--------|
| 1 | `src/main/java/com/personal/space/PersonalSpaceApplication.java` | 工程骨架/启动类 | N/A | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 2 | `src/main/java/com/personal/space/common/context/LoginUser.java` | REQ-4 支撑（归属人载体） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ | N/A | N/A | ✅ 已审 |
| 3 | `src/main/java/com/personal/space/common/context/LoginUserContext.java` | REQ-4/REQ-7（ThreadLocal 上下文） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ | N/A | N/A | N/A | N/A | N/A | ⚠️ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ⚠️ | N/A | N/A | ⚠️ 已审有问题 |
| 4 | `src/main/java/com/personal/space/common/exception/BizException.java` | REQ-6（错误码载体） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 5 | `src/main/java/com/personal/space/common/model/Result.java` | REQ-6（通用出参） | ✅ | ⚠️ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ⚠️ 已审有问题 |
| 6 | `src/main/java/com/personal/space/todo/api/controller/TodoController.java` | REQ-1/2/3/4（W01） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ | ✅ | N/A | ✅ 已审 |
| 7 | `src/main/java/com/personal/space/todo/api/request/TodoCreateRequest.java` | REQ-2/REQ-3（入参校验） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 8 | `src/main/java/com/personal/space/todo/api/vo/TodoCreateVO.java` | REQ-1（出参回显） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 9 | `src/main/java/com/personal/space/todo/common/enums/TodoErrorCodeEnum.java` | REQ-6（错误码枚举） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 10 | `src/main/java/com/personal/space/todo/common/enums/TodoStatusEnum.java` | REQ-5（状态枚举） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 11 | `src/main/java/com/personal/space/todo/dao/entity/TodoItemDO.java` | REQ-1/REQ-5（表映射） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 12 | `src/main/java/com/personal/space/todo/dao/mapper/TodoItemMapper.java` | REQ-1（持久化接口） | ✅ | ✅ | N/A | N/A | N/A | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 13 | `src/main/java/com/personal/space/todo/service/TodoService.java` | REQ-1（S01 接口） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 14 | `src/main/java/com/personal/space/todo/service/dto/TodoCreateParam.java` | REQ-4（Service 入参） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 15 | `src/main/java/com/personal/space/todo/service/dto/TodoCreateResult.java` | REQ-1（Service 出参） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ 已审 |
| 16 | `src/main/java/com/personal/space/todo/service/impl/TodoServiceImpl.java` | REQ-1~6（核心业务实现） | ✅ | ✅ | ✅ | ✅ | ✅ | N/A | N/A | N/A | N/A | ✅ | ⚠️ | ✅ | ✅ | N/A | ✅ | N/A | N/A | ✅ | ⚠️ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ✅ | N/A | ⚠️ 已审有问题 |
| 17 | `src/test/java/com/personal/space/todo/service/impl/TodoServiceImplTest.java` | G11 单测佐证（REQ-1~6） | ✅ | ✅ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ⚠️ | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | ⚠️ 已审有问题 |
| - | `.gitignore` / `docs/**` / `pom.xml` / `impl.md` | 非 Java | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 |
| - | `src/main/resources/mapper/TodoItemMapper.xml` | 非 Java（S1 已随 #12 核销，全 `#{}`） | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | ✅ | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | ✅ | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 |
| - | `src/main/resources/application.yml` | 非 Java（S9.1 命中，见报告 §5/§7） | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | ❌ | 跳过 | 跳过 |
| - | `src/main/resources/sql/todo_item.sql` | 非 Java（DDL，随 G15.1 核销） | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | ✅ | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 | 跳过 |

---

## Step 2 — 功能（产物 B）

> REQ 均提取自 `design.md`（F01/R01~R04/W01/S01/错误码表/全局约定），未臆造 change 外功能点。

| REQ | Scenario | Spec证据（原文/章节） | 关联文件 | 状态 | 代码证据（文件/测试/接口） |
|-----|----------|----------------------|----------|------|----------------------------|
| REQ-1 新建待办事项（F01/W01） | 用户提交名称+描述 → 持久化并返回 id/title/description/status/gmtCreate | §1.5 F01「核心功能：新增待办事项…最小闭环：仅创建」；§5.1.2 W01 `POST /api/todo` 出参表 | `TodoController.java`、`TodoServiceImpl.java`、`TodoItemMapper.java`、`TodoCreateVO.java` | ✅ | `TodoController.java:38-49` POST 映射；`TodoServiceImpl.java:35-72` 组装+insert+buildResult；`TodoCreateVO.java:28` `@JsonFormat(yyyy-MM-dd HH:mm:ss)`；测试 `TodoServiceImplTest.java:45-67` |
| REQ-2 名称校验（R01） | title 去首尾空格后非空且 ≤128，违反返回 TODO_001 | §5.1.3 R01「title 去首尾空格后必填非空，长度 ≤128…返回错误码 TODO_001」 | `TodoCreateRequest.java`、`TodoServiceImpl.java`、`GlobalExceptionHandler.java` | ✅ | `TodoCreateRequest.java:15-16` `@NotBlank`+`@Size(max=128)`；`TodoServiceImpl.java:37-40,51` 二次防御+trim 存储；`GlobalExceptionHandler.java:35-40` 校验异常→TODO_001（Spring 6 `MethodArgumentNotValidException` 继承 `BindException`，可被覆盖） |
| REQ-3 描述校验（R02） | description 选填 ≤512，缺省按空串存储 | §5.1.3 R02「description 选填，长度 ≤512，缺省按空串存储」 | `TodoCreateRequest.java`、`TodoServiceImpl.java` | ✅ | `TodoCreateRequest.java:20` `@Size(max=512)`；`TodoServiceImpl.java:53` null→`""`；测试 `TodoServiceImplTest.java:69-93` |
| REQ-4 归属人取登录上下文（R03） | user_id/tenant_id 一律取登录上下文，请求体归属字段忽略；缺失→TODO_002 | §5.1.3 R03；§6.4.2.1「归属人 user_id/tenant_id 一律从登录上下文获取，请求体中的归属字段直接忽略」 | `LoginInterceptor.java`、`LoginUserContext.java`、`TodoController.java`、`TodoServiceImpl.java` | ✅ | `TodoCreateRequest.java` 无归属字段；`TodoController.java:40-44` 从 `LoginUserContext.getRequired()` 注入；`TodoServiceImpl.java:42-45` 归属缺失→TODO_002；测试 `TodoServiceImplTest.java:104-115` |
| REQ-5 默认状态与时间（R04） | 新记录 status 固定 TODO，创建时间取数据库当前时间 | §5.1.3 R04「新记录 status 固定为 TODO，创建时间取数据库当前时间」 | `TodoServiceImpl.java`、`TodoItemMapper.xml`、`TodoStatusEnum.java` | ✅ | `TodoServiceImpl.java:55` `TodoStatusEnum.TODO.name()`；`TodoItemMapper.xml:20-23` `CURRENT_TIMESTAMP` + selectKey 回读 `gmt_create` |
| REQ-6 错误码与通用出参 | TODO_001/002/003 语义与 design 错误码表一致；出参 `{code,msg,data}`，成功 code=OK | §5 全局约定「错误码格式 {MODULE}_{SEQ}…通用出参 {code,msg,data}」；§5.1.2 错误码表 | `TodoErrorCodeEnum.java`、`BizException.java`、`Result.java`、`GlobalExceptionHandler.java` | ✅ | `TodoErrorCodeEnum.java:11-18` 三码齐备；`Result.java:32-38` ok/fail；`GlobalExceptionHandler.java:26-50` Biz/参数/兜底三级映射；测试断言 code（Test:100-101,113-114,127-128） |
| REQ-7 登录态校验 | /api/todo 需登录态，未登录返回 TODO_002 | §6.4.2.3「/api/todo 由全局统一拦截器强制登录态校验，未登录返回 TODO_002」 | `LoginInterceptor.java`、`WebMvcConfig.java`、`LoginUserContext.java` | ✅ | `WebMvcConfig.java:24` 拦截 `/api/**`；`LoginInterceptor.java:33-36` 缺头→TODO_002；`LoginUserContext.java:37-43` getRequired 兜底 |

---

## Step 3 — 可读性检查（产物 C）

| ID | 检查项 | 状态 | 备注（命中写 `path:line`） |
|----|--------|------|----------------------------|
| A1 | 源文件格式 | ✅ | 文件名=顶层类名；UTF-8；无 Tab |
| A2 | 源文件结构/import 顺序 | ✅ | 无 `import *`；静态 import 分组置后（Test:20-26）；字典序正确 |
| A3 | 代码样式 | ✅ | K&R 大括号、4 空格缩进、行宽 ≤120、运算符空格均符合 |
| A4 | 命名规范 | ✅ | 包名全小写；类 UpperCamel；方法/字段 lowerCamel；常量 UPPER_SNAKE（`HEADER_TENANT_ID` 等）；测试类 `TodoServiceImplTest` 符合 A4.7 |
| A5 | 编码实践 | ✅ | `@Override` 齐全；无空 catch；无实例调静态；无 finalize |
| A6 | 特定元素样式 | ✅ | 无数组/switch/long 字面量场景；注解每行一个 |
| A7 | Javadoc 规范 | ⚠️ | `Result.java:32,36` public static 方法 `ok`/`fail` 缺 Javadoc（A7.1，P2）；其余 public 类/成员 Javadoc 齐备 |

---

## Step 4 — 可靠性检查（产物 D）

> 预扫输出（`scan-all-rules.sh src/main/java src/test/java src/main/resources/mapper`，52/222 规则）：
> ```
> [P0] G16.2 — CatchWithoutLogging: src/main/java/com/personal/space/todo/service/impl/TodoServiceImpl.java:59
> [P1] M016 — JavaTimeDefaultTimeZone: src/test/java/com/personal/space/todo/service/impl/TodoServiceImplTest.java:76
> ```
> 复核：G16.2 为**误报**——`TodoServiceImpl.java:59-65` catch 块内含 `LOGGER.error(..., e)`（含掩码 userId、title、完整堆栈），并转抛 BizException；M016 确认命中（测试桩数据，见下）。

### 4.1 Bug 模式（`bug-pattern-checklist.md`）

| ID | 状态 | 备注（命中写 `path:line`） |
|----|------|----------------------------|
| B001 | ✅ | 无字面量 parse/of（测试用 `LocalDateTime.of`，Test:48） |
| B002 | N/A | 无数组比较场景 |
| B003 | N/A | 无 `Arrays.fill` |
| B004 | N/A | 无数组 toString |
| B005 | N/A | 无 `Arrays.asList(基本类型数组)` |
| B006 | N/A | 使用 AssertJ，无 JUnit `assertEquals` |
| B007 | ✅ | 未捕获 Throwable/Error |
| B008 | ✅ | 未使用 `Executors` 工厂 |
| B009 | N/A | 无移位运算 |
| B010 | N/A | 无 BigDecimal |
| B011 | ✅ | 无包装类型 `==` 比较 |
| B012 | N/A | 无 Calendar |
| B013 | N/A | 无 Calendar |
| B014 | N/A | 无集合泛型不兼容调用 |
| B015 | N/A | 无 `toArray(T[])` |
| B016 | N/A | 未实现 Comparable |
| B017 | ✅ | 无 `this == null` |
| B018 | N/A | 无数值三目表达式 |
| B019 | N/A | 无 Money API |
| B020 | N/A | 无常量乘法溢出场景 |
| B021 | N/A | 无 Jedis |
| B022 | ✅ | 未用 SimpleDateFormat；`@JsonFormat` 基于 DateTimeFormatter 线程安全 |
| B023 | ✅ | 异常实例均带 `throw`（TodoServiceImpl:38,43,63；LoginUserContext:40） |
| B024 | N/A | 无手动创建 Thread |
| B025 | ✅ | 无双括号初始化 |
| B026 | ✅ | 无 `equals(null)` |
| B027 | N/A | 未重写 equals |
| B028 | N/A | 无 commons-httpclient DateUtil |
| B029 | ✅ | setter 逐字段复核无错赋值 |
| B030 | N/A | 无浮点比较 |
| B031 | N/A | 无 String.format |
| B032 | N/A | 无注解 getClass |
| B033 | N/A | 无 Unsafe |
| B034 | N/A | 无 Hashtable |
| B035 | ✅ | 无恒真/自二元表达式 |
| B036 | N/A | 无 IdentityHashMap |
| B037 | N/A | 无可变参数条件表达式 |
| B038 | ✅ | 无递归调用 |
| B039 | N/A | 无 `indexOf(int,int)` |
| B040 | N/A | 无 `Class.isInstance` |
| B041 | ✅ | JDBC 连接由 Spring/MyBatis 托管，无手动开关 |
| B042 | N/A | JUnit 5 |
| B043 | N/A | 无内部类 @Test |
| B044 | N/A | 未混用 JUnit3/4 |
| B045 | N/A | 无 synchronized |
| B046 | N/A | 无循环 |
| B047 | N/A | 无数值 compare |
| B048 | N/A | 无 Math.round |
| B049 | N/A | 无 `DD` 格式误用 |
| B050 | ✅ | `yyyy-MM-dd HH:mm:ss` 24 小时制未配 `a`（TodoCreateVO:28） |
| B051 | N/A | 无 `Boolean.getBoolean` |
| B052 | ✅ | 使用 `yyyy` 而非 `YYYY`（TodoCreateVO:28） |
| B053 | N/A | 使用 `assertThatThrownBy` 而非 try/catch 断言 |
| B054 | N/A | 无 EqualsTester |
| B055 | ✅ | `when/doAnswer/doThrow/verify` 用法正确（Test:49-66,121-122） |
| B056 | N/A | 无修改 `Arrays.asList` 结果 |
| B057 | N/A | 无增强 for 改集合 |
| B058 | N/A | 无集合自传入 |
| B059 | N/A | 无 `Collections.nCopies` |
| B060 | N/A | 无 null 三目拆箱 |
| B061 | N/A | 无 BASE64Encoder |
| B062 | N/A | 无 ClassLoader 强转 |
| B063 | N/A | 无 javax.xml |
| B064 | N/A | 无 Optional `==` |
| B065 | ✅ | 无 Pojo 自赋值 |
| B066 | N/A | 无 `Math.random` 强转 |
| B067 | N/A | 无 `nextInt` 取余 |
| B068 | ✅ | 无变量自赋值 |
| B069 | N/A | 无 compareTo |
| B070 | N/A | 无 equals 自身 |
| B071 | N/A | 无 `size() >= 0` |
| B072 | N/A | 无 Stream.toString |
| B073 | N/A | 无 `StringBuilder(char)` |
| B074 | N/A | 无 `substring(0)` |
| B075 | N/A | 无 for 循环 |
| B076 | ✅ | 无 `@Transactional`（单条 INSERT 天然回滚，符合 design 异常场景表） |
| B077 | ✅ | 测试未捕获 Throwable |
| B078 | ✅ | 无 `assertThat(x).isEqualTo(x)` |
| B079 | ✅ | `@Mock` 未显式赋值（Test:36-40） |
| B080 | ✅ | 5 个测试均含断言（Test:60-66,87-92,98-101,111-114,125-128） |
| B081 | N/A | 无新建集合就地修改 |
| M001 | ✅ | 无重复条件判断 |
| M002 | N/A | 无 instanceof |
| M003 | N/A | 无包装类构造器 |
| M004 | ✅ | 无 printStackTrace |
| M005 | N/A | 无内部类 |
| M006 | ✅ | 无编译期布尔常量表达式 |
| M007 | ✅ | 无空 catch |
| M008 | N/A | 未重写 equals |
| M009 | ✅ | 无不兼容类型 equals |
| M010 | N/A | 无位运算 |
| M011 | N/A | 无 switch |
| M012 | ✅ | 无 finally return/throw |
| M013 | N/A | 无浮点强转 |
| M014 | N/A | 无枚举 getClass |
| M015 | N/A | 无继承字段隐藏 |
| M016 | ⚠️ | **预扫命中**：`TodoServiceImplTest.java:76` `LocalDateTime.now()` 依赖默认时区（P1/Major；仅测试桩回填，不影响生产逻辑） |
| M017 | ✅ | 测试方法均带 `@Test` |
| M018 | N/A | 无显式锁 |
| M019 | N/A | 无枚举 switch |
| M020 | ✅ | `@Override` 齐全（LoginInterceptor:29,41；WebMvcConfig:22；各 toString；TodoServiceImpl:34） |
| M021 | N/A | 无自定义 equals(Type) |
| M022 | N/A | 无 `Optional.of(null)` |
| M023 | ✅ | DO/DTO/VO/Result/BizException/LoginUser 均重写 toString |
| M024 | N/A | 无 `Optional.get` |
| M025 | N/A | 无 final 类 protected 成员 |
| M026 | ✅ | `@Mock` 非 static（Test:36-37） |
| M027 | ✅ | ThreadLocal 为 `private static final`（LoginUserContext:16） |
| I001 | ✅ | 异常断言提取 `code` 比对（Test:100,113,127） |
| I002 | N/A | 无 @DoNotMock |
| I003 | N/A | 无 @AutoValue |
| I004 | ✅ | 使用 `LocalDateTime` 而非 `java.util.Date` |
| I005 | N/A | 非 JUnit3 |
| I006 | N/A | JUnit5，无 setUp 误用 |
| I007 | N/A | JUnit5，无 tearDown 误用 |
| I008 | N/A | 无 dataProvider |
| I009 | ✅ | 统计：5 个单测方法 |
| I010 | ✅ | 单测为纯 Mockito，未启动 Spring 容器 |

### 4.2 可靠性（`reliability-checklist.md`）

| ID | 状态 | 备注 |
|----|------|------|
| G1.1 | ✅ | 单条 INSERT 无先读后写，无共享资源竞争（design §5.1.3 并发控制已论证） |
| G1.2 | N/A | 无加锁后更新场景 |
| G1.3 | N/A | 未用乐观锁 |
| G1.4 | N/A | 无多资源加锁 |
| G2.1 | ✅ | spec 明确豁免强幂等：design §5.1.3「重复提交…本期不做强幂等（同名待办业务合法）」，软控制为已评审决策 |
| G2.2 | N/A | 无重试/定时任务/MQ 重投 |
| G2.3 | N/A | 无幂等键约定 |
| G3.1 | N/A | 无分布式事务 |
| G3.2 | ✅ | 无 `@Transactional`，无外部 I/O |
| G4.1 | ✅ | SQL 为简单单表 INSERT（TodoItemMapper.xml:19-20） |
| G4.2 | N/A | 无 WHERE 查询 |
| G4.3 | N/A | 无列表查询 |
| G5.1 | N/A | 无 MQ |
| G6.1 | N/A | 无缓存 |
| G6.2 | N/A | 无缓存 |
| G7.1 | N/A | 无调度任务 |
| G7.2 | N/A | 无调度任务 |
| G8.1 | ✅ | catch 记录日志并转 BizException（TodoServiceImpl:59-65），非吞异常 |
| G8.2 | N/A | 核心链路仅依赖 MySQL，无非核心强依赖 |
| G8.3 | ✅ | 无手动 I/O/锁资源，连接由容器托管 |
| G8.4 | N/A | 无自建线程池/定时任务 |
| G8.5 | ✅ | ThreadLocal 在 `afterCompletion` 中 `remove()`（LoginInterceptor:41-46；LoginUserContext:48-50）；preHandle 抛错路径未 set，无泄漏 |
| G8.6 | ✅ | 未使用默认无界线程池 |
| G9.1 | ✅ | DB 异常统一由 `DataAccessException` 捕获并映射 TODO_003（TodoServiceImpl:59-65） |
| G9.2 | ⚠️ | HikariCP 默认 connectionTimeout=30s 已生效；但 JDBC `socketTimeout`/`connectTimeout` 未显式配置（application.yml:9），建议显式设置（P2 建议） |
| G9.3 | N/A | 无重试逻辑 |
| G10.1 | ✅ | Result 中 data=null 仅出现于 fail，成功路径 data 非空 |
| G10.2 | N/A | 全新接口无契约变更 |
| G11.1 | ✅ | 5 个单测均含断言（B080） |
| G11.2 | ⚠️ | Service 层「title 全空白」边界未直接覆盖（仅 null 入参与空白 userId 用例，Test:96-115），建议补 `title=" "`→TODO_001 用例（P2） |
| G11.3 | ✅ | 入参 null 预检查（TodoServiceImpl:37-40） |
| G11.4 | N/A | 无数值/金额运算 |
| G12.1 | N/A | 非资金场景 |
| G12.2 | N/A | 非资金场景 |
| G13.1 | ✅ | 业务异常 WARN、系统异常 ERROR、成功 INFO（GlobalExceptionHandler:28,47；TodoServiceImpl:61,68） |
| G14.1 | N/A | 无金额 |
| G14.2 | ⚠️ | tenant_id/user_id 来源为请求头占位实现（LoginInterceptor:31-32），与 S8.1 同源：生产必须替换为统一登录组件解析结果（P1） |
| G14.3 | N/A | 时间取 DB CURRENT_TIMESTAMP，应用不存本地时区字符串 |
| G14.4 | ✅ | JDBC URL 显式 `serverTimezone=Asia/Shanghai`（application.yml:9）；Jackson 用 pattern 格式化 LocalDateTime 无时区歧义 |
| G15.1 | ✅ | 全新表，无 ALTER；DDL 向前兼容（todo_item.sql） |
| G15.2 | N/A | 全新接口，无新旧共存 |
| G15.3 | N/A | 无不兼容逻辑 |
| G16.1 | ⚠️ | 核心链路仅有日志埋点，QPS/RT/错误率指标依赖外部监控基建未在代码体现（P2，与 design §6.5 对齐即可） |
| G16.2 | ✅ | 预扫命中经复核为**误报**：TodoServiceImpl:59-65 catch 内含带堆栈的 error 日志 |
| G16.3 | ✅ | 日志级别正确（见 G13.1） |
| G16.4 | ✅ | 无空 catch、无 printStackTrace |
| G17.1 | ⚠️ | design §7.3 要求接口级应急开关（配置中心），代码未实现开关（P2，依赖配置中心基建，建议列入上线 checklist） |
| G17.2 | N/A | 无核心链路降级需求（单依赖 MySQL，失败即 TODO_003 快速失败） |
| G17.3 | ✅ | 全新表全新接口，回滚无兼容问题（design §7.3）；表保留不删除 |
| G18.1 | N/A | reliability 清单未定义 G18 明细（安全补强见 §4.3 S 域核销） |
| G18.2 | N/A | 同上 |
| G18.3 | N/A | 同上 |

### 4.3 安全（`security-checklist.md`）

| ID | 状态 | 备注 |
|----|------|------|
| S1.1 | ✅ | SQL 全部 `#{}` 参数化，无 `${}`（TodoItemMapper.xml:20-23） |
| S1.2 | N/A | 无 order by/动态表名 |
| S1.3 | N/A | 无 like/in 查询 |
| S2.1 | ✅ | 纯 JSON API，Jackson 默认输出编码；无服务端 HTML 渲染 |
| S2.2 | N/A | 无富文本 |
| S2.3 | N/A | 无模板引擎 |
| S3.1 | N/A | 无外部 URL 请求 |
| S3.2 | N/A | 无 302 跳转 |
| S3.3 | N/A | 无外部 URL 请求 |
| S4.1 | N/A | 无系统命令调用 |
| S4.2 | N/A | 无文件/图片操作 |
| S5.1 | N/A | 无用户输入 XML 解析（MyBatis 映射为受信配置） |
| S5.2 | N/A | 无 XPath |
| S6.1 | N/A | 无二进制反序列化 |
| S6.2 | ✅ | JSON 反序列化无多态（无 `@JsonTypeInfo`） |
| S6.3 | N/A | 无可序列化敏感字段 |
| S7.1 | N/A | 无文件上传下载 |
| S7.2 | N/A | 无文件路径操作 |
| S7.3 | N/A | 无文件存储 |
| S8.1 | ⚠️ | **LoginInterceptor:31-32 直接信任客户端可伪造的 `X-Tenant-Id`/`X-User-Id` 头**——作为统一登录组件占位已记录（impl.md 遗留#1），但若应用可被绕过网关直连，存在水平越权写入风险；上线前必须替换（P1） |
| S8.2 | ✅ | 写操作使用 POST（TodoController:38），无 GET 增删改 |
| S8.3 | N/A | 本期无按 ID 查询/操作接口，自增 ID 仅回显本人新建记录，不可遍历读取他人数据 |
| S8.4 | N/A | 未使用 Cookie 会话（占位为请求头） |
| S9.1 | ❌ | **application.yml:10-11 数据库账号密码默认值 `root`/`root` 硬编码入库**（P0；应移除默认值，强制由环境变量/配置中心注入） |
| S9.2 | ✅ | 日志 userId 已掩码（TodoServiceImpl:87-92）；失败日志不含完整 description（符合 design §7.1） |
| S9.3 | ⚠️ | JDBC URL `useSSL=false`（application.yml:9），生产环境建议开启传输加密（P2） |
| S9.4 | N/A | 无随机数使用 |
| S10.1 | N/A | 非 Cookie 会话认证（占位为请求头），CSRF 不成立；接入统一登录组件后若基于 Cookie 需补 CSRF 防护 |
| S10.2 | ✅ | 未配置 CORS 放行（默认拒绝跨域） |
| S10.3 | N/A | 无 URL 跳转 |

---

## Step 5 — 自定义扩展检查（产物 E）

### 5.1 自定义扩展（`customized-checklist.md`）

| ID | 状态 | 备注 |
|----|------|------|
| U1.1 | N/A | 未启用自定义规则（该文件仅含示例项）；示例项本身已满足——Controller 入参使用 `@Valid`（TodoController:39） |
| U2.1 | N/A | 未启用自定义规则（清单 U2 为空） |

---

## 终检（防漏检）

- [x] 执行队列中每个文件 `Step2`、`Step3`、**S1–S10 / G1–G17** 各列均非 `⬜`（跳过文件除外）
- [x] Step 2 的每个 REQ（REQ-1~7）均非 `⬜`（全部 ✅，含 spec 证据与关联文件）
- [x] Step 3 的 A1–A7 均非 `⬜`
- [x] Step 4 全部 **G/S** 与 **B001–B081 / M001–M027 / I001–I010** ID 均非 `⬜`（N/A 均附原因）
- [x] Step 5 全部 U* ID 均非 `⬜`（`N/A(未启用自定义规则)`）
- [x] 所有 `❌/⚠️` 已写入 report（S9.1 / S8.1+G14.2 / M016 / A7.1 / G9.2 / G11.2 / G16.1 / G17.1 / S9.3），含 `ID + path:line`
