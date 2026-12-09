/**
 * Catalyst Postgres — PostgREST-style access to a managed PostgreSQL cluster (browser).
 * Runs as the logged-in user (or the anonymous role with `anonToken`); admin APIs are Node-only.
 *
 * @module @zcatalyst/postgres
 * @packageDocumentation
 */

export type { IPostgresSchemaClient } from './postgres.js';
export { Postgres } from './postgres.js';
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
