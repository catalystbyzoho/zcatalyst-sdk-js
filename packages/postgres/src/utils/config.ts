import { ConfigStore } from '@zcatalyst/auth-client';
import { isNonEmptyString, isValidInputString, wrapValidators } from '@zcatalyst/utils';

import { CatalystPostgresError } from './error.js';
import { IPostgresOptions } from './types.js';

// `process` is absent in browsers, where the values come from the /sdk/init response
const env = (key: string): string | undefined =>
	(typeof process !== 'undefined' ? process.env?.[key] : undefined) || undefined;

// Browser only: cluster id and domain saved by `getCredentials()` from /sdk/init
const stored = (key: string): string | undefined =>
	(typeof window !== 'undefined' ? ConfigStore.get(key) : undefined) || undefined;

/** Resolves the cluster id: env `CLUSTER_ID`, then `ZC_CLUSTER_ID`, then (browser) the `/sdk/init` value. */
export function resolveClusterId(): string {
	const clusterId = env('CLUSTER_ID') ?? env('ZC_CLUSTER_ID') ?? stored('CLUSTER_ID');
	wrapValidators(() => {
		isValidInputString(clusterId, 'cluster_id', true);
	}, CatalystPostgresError);
	return clusterId as string;
}

const INSTANCE_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

/** Resolves the optional instance id: `options.instanceId`, then env `POSTGRES_INSTANCE_ID`. */
export function resolveInstanceId(options: IPostgresOptions): string | undefined {
	if (options.instanceId && typeof window !== 'undefined') {
		throw new CatalystPostgresError(
			'INVALID_OPERATION',
			'instanceId is not supported in the browser; use it from server-side code.',
			options.instanceId
		);
	}
	const instanceId = options.instanceId || env('POSTGRES_INSTANCE_ID');
	if (instanceId === undefined) {
		return undefined;
	}
	wrapValidators(() => {
		isValidInputString(instanceId, 'instance_id', true);
	}, CatalystPostgresError);
	// the id goes into the URL path; anything else would reach the server as a malformed URL
	if (!INSTANCE_ID_PATTERN.test(instanceId)) {
		throw new CatalystPostgresError(
			'INVALID_ARGUMENT',
			'The value provided for instance_id is invalid. Use the instance id shown in the console (letters, digits, "-" and "_" only).',
			instanceId
		);
	}
	return instanceId;
}

/** Domain set through env `POSTGRES_DOMAIN`, if any; it is the only one that skips the instance lookup. */
export function resolveEnvDomain(): string | undefined {
	return env('POSTGRES_DOMAIN');
}

/** Optional token server (env `ZC_POSTGRES_TOKEN_SERVER`) used only for the token request, e.g. when serving locally. */
export function resolveTokenServer(): string | undefined {
	const server = env('ZC_POSTGRES_TOKEN_SERVER');
	if (!server) {
		return undefined;
	}
	const normalized = server.replace(/\/+$/, '');
	return /^https?:\/\//.test(normalized) ? normalized : `https://${normalized}`;
}

/** Validates a domain and strips trailing slashes. */
export function normalizeDomain(domain: string | undefined): string {
	wrapValidators(() => {
		isNonEmptyString(domain, 'postgres_domain', true);
	}, CatalystPostgresError);
	return (domain as string).replace(/\/+$/, '');
}

/** Resolves the query domain: env `POSTGRES_DOMAIN`, then `ZC_POSTGRES_DOMAIN`, then (browser) the `/sdk/init` value. */
export function resolveDomain(): string {
	return normalizeDomain(
		resolveEnvDomain() ?? env('ZC_POSTGRES_DOMAIN') ?? stored('POSTGRES_DOMAIN')
	);
}

const MAX_TOKEN_LENGTH = 10000;
const JWT_SEGMENT = /^[A-Za-z0-9_-]+$/;

function decodesToJson(segment: string): boolean {
	if (segment.length % 4 === 1) {
		return false;
	}
	try {
		const parsed = JSON.parse(atob(segment.replace(/-/g, '+').replace(/_/g, '/')));
		return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed);
	} catch {
		return false;
	}
}

/**
 * Validates a pre-issued anon token: a JWT of three base64url segments (header and payload
 * are JSON objects) with no whitespace and at most 10000 characters. `undefined`/`null` mean
 * no token was supplied. Browser only: it throws on the server.
 */
export function validAnonToken(token: unknown): string | undefined {
	if (token === undefined || token === null) {
		return undefined;
	}
	if (typeof window === 'undefined') {
		throw new CatalystPostgresError(
			'INVALID_OPERATION',
			'anonToken is only supported in the browser. On the server, use admin credentials with asUser() or a user-scoped app.'
		);
	}
	const parts = typeof token === 'string' ? token.split('.') : [];
	if (
		typeof token !== 'string' ||
		token.length > MAX_TOKEN_LENGTH ||
		parts.length !== 3 ||
		!parts.every((part) => JWT_SEGMENT.test(part)) ||
		!decodesToJson(parts[0]) ||
		!decodesToJson(parts[1])
	) {
		throw new CatalystPostgresError(
			'INVALID_ARGUMENT',
			`The value provided for anonToken is invalid. It must be a JWT (header.payload.signature) of at most ${MAX_TOKEN_LENGTH} characters with no spaces.`
		);
	}
	return token;
}
