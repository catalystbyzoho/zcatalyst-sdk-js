// Exact JSON handling for bigint and numeric columns. JSON numbers are parsed into doubles by
// JSON.parse, which silently rounds integers above 2^53 (e.g. Catalyst ids) and long decimals.

const NUMBER = /-?\d+(\.\d+)?([eE][+-]?\d+)?/y;
const MARK = '\u0001';
const DIGIT_RUN = /\d{16,}/;

function lossy(token: string): 'bigint' | 'decimal' | null {
	if (/[eE]/.test(token)) {
		return null;
	}
	if (!token.includes('.')) {
		return Number.isSafeInteger(Number(token)) ? null : 'bigint';
	}
	const plain = token.replace(/^-/, '').replace(/0+$/, '').replace(/\.$/, '');
	const significant = plain.replace('.', '').replace(/^0+/, '').length;
	if (significant <= 15) {
		return null;
	}
	return String(Number(token)) === token.replace(/0+$/, '').replace(/\.$/, '') ? null : 'decimal';
}

/**
 * Parses a Postgres JSON response without losing digits: integers outside the safe range come back
 * as `bigint`, decimals a double cannot hold exactly (numeric columns) as strings. Everything else
 * is parsed as usual.
 */
export function parseJson(text: string): unknown {
	if (!DIGIT_RUN.test(text)) {
		return JSON.parse(text);
	}
	let out = '';
	let i = 0;
	let marked = false;
	while (i < text.length) {
		const ch = text[i];
		if (ch === '"') {
			let j = i + 1;
			while (j < text.length && text[j] !== '"') {
				j += text[j] === '\\' ? 2 : 1;
			}
			out += text.slice(i, j + 1);
			i = j + 1;
		} else if (ch === '-' || (ch >= '0' && ch <= '9')) {
			NUMBER.lastIndex = i;
			const m = NUMBER.exec(text);
			const token = m ? m[0] : ch;
			const kind = m ? lossy(token) : null;
			if (kind) {
				marked = true;
				out += `"\\u0001${kind}:${token}"`;
			} else {
				out += token;
			}
			i += token.length;
		} else {
			out += ch;
			i++;
		}
	}
	if (!marked) {
		return JSON.parse(out);
	}
	return JSON.parse(out, (_key, value) => {
		if (typeof value === 'string' && value.startsWith(MARK)) {
			const sep = value.indexOf(':');
			const token = value.slice(sep + 1);
			return value.slice(1, sep) === 'bigint' ? BigInt(token) : token;
		}
		return value;
	});
}

/** Copy of a request body where bigint values are decimal strings (JSON.stringify cannot write a bigint). */
export function jsonSafe(value: unknown): unknown {
	if (typeof value === 'bigint') {
		return value.toString();
	}
	if (Array.isArray(value)) {
		return value.map(jsonSafe);
	}
	if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
		const plain = Object.getPrototypeOf(value);
		if (plain === Object.prototype || plain === null) {
			return Object.fromEntries(
				Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, jsonSafe(v)])
			);
		}
	}
	return value;
}
