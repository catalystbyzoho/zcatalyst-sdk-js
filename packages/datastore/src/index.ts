/**
 * Catalyst Datastore — relational database access via tables, columns, rows and bulk jobs.
 *
 * @module @zcatalyst/datastore
 * @packageDocumentation
 */

export type { BulkJob, BulkRead, BulkWrite } from './bulk-job.js';
export type { ICatalystSearchResults, ICatalystZCQLResult } from './datastore.js';
export { DatastoreAdmin as Datastore } from './datastore.js';
export type {
	BulkType,
	ICatalystRowInput,
	ICatalystRowsResponse,
	ObjectType,
	Table,
	TableAdmin
} from './table.js';
export type {
	ICatalystBulkCallback,
	ICatalystBulkJob,
	ICatalystBulkReadQuery,
	ICatalystBulkWriteInput,
	ICatalystColumn,
	ICatalystRow,
	ICatalystSearch,
	ICatalystTable
} from './utils/interface.js';
