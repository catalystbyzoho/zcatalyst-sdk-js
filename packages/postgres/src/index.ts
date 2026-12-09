/**
 * Catalyst Postgres — PostgREST-style access to a managed PostgreSQL cluster (Node.js).
 *
 * @module @zcatalyst/postgres
 * @packageDocumentation
 */

export type { IPostgresSchemaClient } from './postgres.js';
export { PostgresAdmin as Postgres } from './postgres.js';
export { PostgresQueryBuilder } from './query-builder.js';
export { CatalystPostgresError } from './utils/error.js';
export type {
	IPostgresClusterInstance,
	IPostgresInsertOptions,
	IPostgresMutationOptions,
	IPostgresOptions,
	IPostgresOrderOptions,
	IPostgresReferencedTableOptions,
	IPostgresResponse,
	IPostgresRpcOptions,
	IPostgresSelectOptions,
	IPostgresTextSearchOptions,
	IPostgresUpsertOptions,
	PostgresCountType,
	PostgresFilterOperator,
	PostgresFilterValue,
	PostgresReturning,
	PostgresRowInput,
	PostgresRowsInput,
	PostgresTextSearchType
} from './utils/types.js';
