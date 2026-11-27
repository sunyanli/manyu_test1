// ============================================================
// 待办仓储：参数化 SQL 单表写入 + 按自增 id 回查拼装 DTO
// 时间字段由数据库默认值维护（系分 6.3），应用侧不传时间
// ============================================================

import { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { ValidatedTodoInput } from './todo.validator';
import { TodoDTO } from './todo.types';

export interface TodoRepository {
  insertAndGet(input: ValidatedTodoInput, creatorId: string): Promise<TodoDTO>;
}

interface TodoRow extends RowDataPacket {
  id: number | string;
  name: string;
  description: string;
  creator_id: string;
  gmt_create: Date | string;
}

export class MysqlTodoRepository implements TodoRepository {
  private static readonly INSERT_SQL =
    'INSERT INTO todo_item (name, description, creator_id) VALUES (?, ?, ?)';
  private static readonly SELECT_BY_ID_SQL =
    'SELECT id, name, description, creator_id, gmt_create FROM todo_item WHERE id = ?';

  constructor(private readonly pool: Pool) {}

  async insertAndGet(input: ValidatedTodoInput, creatorId: string): Promise<TodoDTO> {
    const [insertResult] = await this.pool.execute<ResultSetHeader>(
      MysqlTodoRepository.INSERT_SQL,
      [input.name, input.description, creatorId],
    );
    const insertId = Number(insertResult.insertId);

    const [rows] = await this.pool.execute<TodoRow[]>(
      MysqlTodoRepository.SELECT_BY_ID_SQL,
      [insertId],
    );
    const row = rows[0];
    if (row === undefined) {
      throw new Error(`todo_item 回查数据缺失，insertId=${insertId}`);
    }
    return toTodoDTO(row);
  }
}

export function toTodoDTO(row: TodoRow): TodoDTO {
  return {
    id: Number(row.id),
    name: row.name,
    description: row.description,
    creatorId: row.creator_id,
    gmtCreate: row.gmt_create instanceof Date ? row.gmt_create.toISOString() : String(row.gmt_create),
  };
}
