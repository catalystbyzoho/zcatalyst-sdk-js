/**
 * Catalyst Stratus — object storage with multi-part transfer support.
 *
 * @module @zcatalyst/stratus
 * @packageDocumentation
 */

export type { Bucket, BucketAdmin } from './bucket.js';
export type { StratusObject } from './object.js';
export { StratusAdmin as Stratus, TransferManager } from './stratus.js';
export type { MultipartUpload } from './transfer-manager/multipart-upload.js';
export type {
	IStratusBucket,
	IStratusBucketMeta,
	IStratusCorsRes,
	IStratusGetObjectOptions,
	IStratusInitiateUpload,
	IStratusMultipartSummaryRes,
	IStratusObjectCopyRes,
	IStratusObjectDetails,
	IStratusObjectRenameRes,
	IStratusObjects,
	IStratusObjectVersionDetails,
	IStratusObjectVersions,
	IStratusPagedObjectOptions,
	IStratusPreSignedUrlOptions,
	IStratusPutObjectOptions,
	IStratusSignedURLRes,
	IStratusUnzipRes,
	IStratusUnzipStatus
} from './utils/interface.js';
export type { StratusObjectRequest } from './utils/types.js';
