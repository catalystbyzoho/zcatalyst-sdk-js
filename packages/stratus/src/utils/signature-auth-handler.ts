import { Handler, IRequestConfig, RequestType, ResponseType } from '@zcatalyst/transport';
import { CatalystService, CONSTANTS } from '@zcatalyst/utils';

import { Bucket } from '../bucket.js';
import { getNodeApp } from './node-app.js';

const { REQ_METHOD, CREDENTIAL_USER } = CONSTANTS;

interface IStratusBucketSignature {
	signature?: string | Record<string, unknown>;
	expiry_time?: number;
}

/**
 * Manages Stratus bucket signatures for authenticated requests.
 */
export class SignatureAuthHandler {
	bucket: Bucket;
	_requester: Handler;
	// Per-bucket-instance cache: never shared across buckets, apps or credentials.
	private signature: IStratusBucketSignature = {};
	constructor(bucket: Bucket) {
		this.bucket = bucket;
		this._requester = bucket.getAuthorizationClient();
	}

	/**
	 * Checks whether the active requester is using an admin credential.
	 * @returns boolean.
	 * @example
	 * ```ts
	 * const admin = util.isAdmin();
	 * ```
	 */
	isAdmin(): boolean {
		return getNodeApp(this._requester)?.credential.getCurrentUserType() === 'admin';
	}

	/**
	 * Retrieves or refreshes the signed query parameters for a bucket.
	 * @returns A promise that resolves to unknown.
	 * @example
	 * ```ts
	 * const signature = await util.getBucketSignature();
	 * ```
	 */
	async getBucketSignature(): Promise<unknown> {
		const signJson = this.signature;
		if (signJson && Number(signJson?.expiry_time) > Date.now()) {
			return signJson?.signature;
		}
		const request: IRequestConfig = {
			method: REQ_METHOD.post,
			path: '/bucket/signature',
			qs: { bucket_name: this.bucket._bucketDetails.bucket_name },
			type: RequestType.JSON,
			expecting: ResponseType.JSON,
			service: CatalystService.BAAS,
			track: true,
			user: CREDENTIAL_USER.admin
		};
		const resp = (await this._requester.send(request)).data.data;
		signJson['expiry_time'] = resp.expiry_time - 300000;
		signJson['signature'] = queryStringToObject(resp?.signature as string);
		return signJson?.signature;
	}
}

function queryStringToObject(query: string): Record<string, string> {
	const params = new URLSearchParams(query);
	const obj: Record<string, string> = {};
	for (const [key, value] of params.entries()) {
		obj[key] = value;
	}
	return obj;
}
