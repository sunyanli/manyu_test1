# Todo 模块三任务评审（规格符合性 + 代码质量）

评审依据：`.superpowers/sdd/task-{1,2,3}-brief.md` 与 `review-package.diff`（全部 9 个新增文件完整 diff）。
辅助验证：`git status --short`（确认仅新增、无既有文件修改）、`ApiResponse.success` 签名、`GlobalExceptionHandler` 对 `MethodArgumentNotValidException` 返回 400 的处理均已核实。
未运行 mvn（环境工具链安装中），静态评审。

## Task 1：迁移 SQL + Todo 实体 + TodoMapper

① 规格符合性：✅
- 3 个文件齐全且内容与 brief「逐字使用」段落完全一致（diff 行 8–18、25–53、60–68）。
- `todo` 表名、`create_time`/`update_time` 字段、`DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`、索引均符合绑定约束；实体 `@TableField(fill = INSERT / INSERT_UPDATE)` 与 Employee 审计口径一致，未新增 MetaObjectHandler。

② 质量：Approved
- Minor：`Todo.java:35` 使用 `com.baomidou.mybatisplus.annotation.*` 通配导入——系 brief 逐字要求，且与工程既有风格一致，不阻断。
- 无 Critical / Important 问题。

## Task 2：DTO + Service + 单测

① 规格符合性：✅
- 5 个文件齐全（主代码 4 + 测试 1）；`name` `@NotBlank` + `@Size(max=100)`、`description` 选填 `@Size(max=500)`（TodoCreateRequest.java:12–18）；`TodoServiceImpl.create` 显式写入 `STATUS_TODO = "TODO"`（TodoServiceImpl.java:20,33）；`TodoService.create(TodoCreateRequest)` 签名供 Task 3 使用。
- 测试与 brief 逐字内容一致，`lenient()` 静态导入问题已按 brief 提示以 `import static org.mockito.Mockito.*`（TodoServiceImplTest.java:24）修正。

② 质量：Approved
- Minor：`TodoServiceImplTest.java:24` 通配静态导入（覆盖 lenient/when/verify），与工程既有测试惯例一致，可接受。
- Minor：缺少 name=100 边界值与 description>500 的校验测试；现有 2 用例已覆盖核心路径，属增强建议。
- 无 Critical / Important 问题。测试逻辑正确（`lenient()` 因 `validate_nameBlank` 不触发 insert 而必要；ArgumentCaptor 验证落库字段）。

## Task 3：TodoController

① 规格符合性：✅
- 仅新增 `TodoController.java` 1 个文件；`@RestController` + `@RequestMapping("/api/todos")` + `@RequiredArgsConstructor` 构造注入（TodoController.java:8–11,13）。
- 仅 `@PostMapping` 一个接口；`@Valid @RequestBody` + `ApiResponse.success(vo)`（TodoController.java:18–22）；**未加** `@PreAuthorize`、未改 `SecurityConfig`（git status 证实无既有文件变更）。
- 校验失败路径核实：`GlobalExceptionHandler` 已处理 `MethodArgumentNotValidException` 返回 `ApiResponse.error(400, ...)`（config/GlobalExceptionHandler.java:20–27），`ApiResponse.success` 返回 code=200（common/ApiResponse.java:14）。

② 质量：Approved
- Minor：`TodoController.java:6` `org.springframework.web.bind.annotation.*` 通配导入，与 `DepartmentController` 风格一致，可接受。
- 无 Critical / Important 问题。

## 总体结论

✅ 三个任务均通过：规格符合性全部达标、代码质量均 Approved（仅通配导入与边界测试覆盖等 Minor 建议）；全部变更严格限定为 9 个新增文件、未触碰既有代码，待控制器会话跑通 `mvn -q test` 全量回归后即可合入。
