import { PrefixedCatalystError } from '@zcatalyst/utils';

/** Represents validation, configuration and query errors raised by the Postgres component. */
export class CatalystPostgresError extends PrefixedCatalystError {
	/** Creates a Postgres error with a Catalyst application error prefix. */
	constructor(code: string, message: string, value?: unknown, statusCode?: number) {
		super('app', code, message, value, statusCode);
	}
}

/**
 * The platform answers an unknown instance id with INVALID_URL_PATTERN. Turns that into a message
 * about the instance id; any other error is returned unchanged.
 */
export function instanceNotFound(e: unknown, instanceId?: string): unknown {
	const err = e as { code?: string; value?: { code?: string } };
	const codes = [err?.code, err?.value?.code];
	if (
		instanceId &&
		codes.some((c) => typeof c === 'string' && c.endsWith('INVALID_URL_PATTERN'))
	) {
		return new CatalystPostgresError(
			'INVALID_ARGUMENT',
			`The instance id "${instanceId}" is invalid or does not exist for this cluster. Check the instance id.`,
			instanceId,
			(e as { statusCode?: number }).statusCode
		);
	}
	return e;
}

const QUOTES = /^(['"`])([\s\S]*)\1$/;

/**
 * Converts a transport failure into a CatalystPostgresError. The PostgREST body (code, message,
 * details, hint) is parsed and exposed as `value`; the HTTP status is kept as `statusCode`.
 * Errors without an HTTP status (network failures, existing Catalyst errors) are returned as is.
 */
export function toPostgresError(e: unknown): unknown {
	if (e instanceof CatalystPostgresError || typeof e !== 'object' || e === null) {
		return e;
	}
	const { statusCode, message, code, data } = e as {
		statusCode?: number;
		message?: unknown;
		code?: unknown;
		data?: unknown;
	};
	if (typeof statusCode !== 'number') {
		return e;
	}
	const candidates: Array<string> = [];
	if (typeof data === 'string') {
		candidates.push(data);
	}
	if (typeof message === 'string') {
		const unquoted = message.trim().replace(QUOTES, '$2');
		candidates.push(
			unquoted,
			// the message may be util.inspect() output, which doubles backslashes and escapes quotes
			unquoted.replace(/\\\\/g, '\\').replace(/\\(['`])/g, '$1')
		);
	}
	let body: Record<string, unknown> | undefined;
	for (const raw of candidates) {
		try {
			const parsed = JSON.parse(raw);
			if (parsed && typeof parsed === 'object') {
				body = parsed;
				break;
			}
		} catch {
			// not a JSON body; try the next form
		}
	}
	const text =
		typeof body?.message === 'string'
			? body.message
			: typeof message === 'string'
				? message
				: `Request failed with status ${statusCode}`;
	const errCode = typeof code === 'string' ? code.replace(/^app\//, '') : undefined;
	return new CatalystPostgresError(
		`HTTP_ERROR_${statusCode}`,
		text,
		body ?? (errCode ? { code: errCode } : undefined),
		statusCode
	);
}
