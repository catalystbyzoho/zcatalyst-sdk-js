import type { CatalystApp, ZCAuth } from '@zcatalyst/auth-admin';

import type { CatalystInitOptions, ICatalystInitConfig } from './utils/interface.js';

/** Provides the Node.js authentication facade exported as `zcAuth`. */
export class Authentication {
	private authInstance?: ZCAuth;
	/** Creates an authentication facade that loads the Node implementation on demand. */
	constructor() {
		// Will be initialized dynamically based on environment
	}

	private async getAuthInstance(): Promise<ZCAuth> {
		if (!this.authInstance) {
			if (typeof window === 'undefined') {
				// Node.js environment - use auth-admin
				const { ZCAuth } = await import('@zcatalyst/auth-admin');
				this.authInstance = new ZCAuth();
			} else {
				// Browser environment - this should not happen as browser variant should be used
				throw new Error(
					'Browser environment detected. Please use the browser variant of @zcatalyst/auth'
				);
			}
		}
		return this.authInstance;
	}

	/**
	 * Initializes a Catalyst app with project configuration and credentials for Node.js usage.
	 *
	 * @param options - One of:
	 *   - `{ headers }` (advancedio): the request received by an Advanced I/O function.
	 *   - `{ catalystHeaders }` (basicio): the headers received by a Basic I/O function.
	 *   - `{ projectId, projectKey, credential }` (custom): project details with a nested credential.
	 * @param config - Optional initialization settings.
	 *   - `type`: `'auto'` (default), `'advancedio'`, `'basicio'` or `'custom'`. `'auto'` detects the type from `options`.
	 *   - `appName`: Name to register for the initialized app.
	 *   - `scope`: Whether the app should use user or admin credentials (not applicable to `custom`).
	 * @returns A promise that resolves to the initialized `CatalystApp`.
	 * @see {@link zcAuth} in `./web` for the browser authentication surface.
	 *
	 * @example
	 * ```ts
	 * import { zcAuth } from '@zcatalyst/auth';
	 *
	 * await zcAuth.init(
	 *   {
	 *     projectId: 123456789,
	 *     projectKey: 'project-key',
	 *     credential: { client_id: 'client-id', client_secret: 'client-secret', refresh_token: 'refresh-token' }
	 *   },
	 *   { type: 'custom', appName: 'crm-service' }
	 * );
	 * ```
	 */
	async init(options: CatalystInitOptions, config?: ICatalystInitConfig): Promise<CatalystApp> {
		const instance = await this.getAuthInstance();
		return instance.init(options as unknown as Parameters<ZCAuth['init']>[0], config);
	}

	/**
	 * Retrieves an initialized Catalyst app by name from the Node auth implementation.
	 *
	 * @param name - Name of the app to retrieve.
	 * @returns A promise that resolves to the requested `CatalystApp`.
	 * @see {@link zcAuth} in `./web` for the browser authentication surface.
	 *
	 * @example
	 * ```ts
	 * import { zcAuth } from '@zcatalyst/auth';
	 *
	 * const app = await zcAuth.getApp('crm-service');
	 * ```
	 */
	async getApp(name: string): Promise<CatalystApp> {
		const instance = await this.getAuthInstance();
		return instance.app(name);
	}
}

export type { ICatalystNewUser } from './user-management.js';
export { USER_STATUS, UserManagementAdmin as UserManagement } from './user-management.js';
export type {
	CatalystInitOptions,
	CatalystInitType,
	ICatalystAdvancedIOInitOptions,
	ICatalystBasicIOInitOptions,
	ICatalystCredentials,
	ICatalystCustomInitOptions,
	ICatalystCustomTokenDetails,
	ICatalystCustomTokenResponse,
	ICatalystInitConfig,
	ICatalystSignupConfig,
	ICatalystSignupUserConfig,
	ICatalystSignupValidationReq,
	ICatalystUser
} from './utils/interface.js';
export type { CatalystApp } from '@zcatalyst/auth-admin';

export const zcAuth = new Authentication();
