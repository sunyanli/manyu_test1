# Task 3: TodoController（POST /api/todos）

所属项目：orgmgmt 单体工程新增 `todo` 模块（仅「新建待办」最小闭环）的最后一个任务。

**Files:**
- Create: `src/main/java/com/example/orgmgmt/controller/TodoController.java`

**Consumes:** Task 2 的 `TodoService.create(TodoCreateRequest)`（返回 `TodoVO`）、`TodoCreateRequest`、`TodoVO`。

**Produces:** HTTP 端点 `POST /api/todos`，请求体 JSON `{ "name": "...", "description": "..." }`，成功返回 `ApiResponse<TodoVO>`（code=200），校验失败由现有 `GlobalExceptionHandler` 返回 400。

## 要求（内容已在计划中逐字给定）

- 类：`@RestController` + `@RequestMapping("/api/todos")` + `@RequiredArgsConstructor`，构造注入 `TodoService`。
- 方法：`@PostMapping`，`public ApiResponse<TodoVO> create(@Valid @RequestBody TodoCreateRequest request)`，返回 `ApiResponse.success(vo)`。
- 模式对齐 `controller/DepartmentController.java`，但**不加** `@PreAuthorize`（spec 第 4 节：沿用现有 SecurityConfig 全局认证规则）。

## 验证

- `mvn -q test` 全量回归：全部测试 PASS（含既有 `EmployeeServiceImplTest`、`DepartmentServiceImplTest`）。

## 全局约束（绑定）

- 仅新增 1 个文件，不修改既有文件；不新增 `@PreAuthorize`，不修改 `SecurityConfig`。
- 功能范围：仅 `POST /api/todos` 一个接口。
