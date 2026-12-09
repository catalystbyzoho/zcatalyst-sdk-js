import { CatalystPostgresError } from './utils/error.js';
import { jsonSafe, parseJson } from './utils/json.js';
import {
	IPostgresInsertOptions,
	IPostgresMutationOptions,
	IPostgresOrderOptions,
	IPostgresReferencedTableOptions,
	IPostgresResponse,
	IPostgresSelectOptions,
	IPostgresTextSearchOptions,
	IPostgresUpsertOptions,
	PostgresCountType,
	PostgresFilterOperator,
	PostgresFilterValue,
	PostgresReturning,
	PostgresRowInput,
	PostgresRowsInput
} from './utils/types.js';

/** Raw response handed back by the internal executor. */
export interface IRawPostgresResponse {
	statusCode: number;
	headers: unknown;
	data: unknown;
}

/** Internal request description built by the query builder (PostgREST table route). */
export interface IPostgresTableRequest {
	method: string;
	table: string;
	query: string;
	headers: Record<string, string>;
	body?: unknown;
}

/** Internal options for a stored function call (`rpc`). */
export interface IPostgresRpcInit {
	args?: Record<string, unknown>;
	get?: boolean;
	head?: boolean;
	count?: PostgresCountType;
}

export type PostgresExecutor = (request: IPostgresTableRequest) => Promise<IRawPostgresResponse>;

type FilterValue = PostgresFilterValue;

// Characters that must be double-quoted inside PostgREST lists/values
const RESERVED = /[,.:(){}"\\\s]/;

// PostgREST operator, optionally negated or modified, e.g. `eq`, `not.in`, `like(any)`
const OPERATOR = /^(not\.)?[a-z]+(\((any|all)\))?$/;

function invalid(message: string, value?: unknown): CatalystPostgresError {
	return new CatalystPostgresError('INVALID_ARGUMENT', message, value);
}

// a column name cannot start with punctuation such as `[`, `(` or `,`
const BAD_COLUMN_START = /^[\s[\]{}()<>,.;:&=?#!*+\-/\\|^~@%'`]/;

function assertColumn(column: unknown, name = 'column'): void {
	if (typeof column !== 'string' || column.trim() === '') {
		throw invalid(`The value provided for ${name} must be a non-empty string.`, column);
	}
	if (BAD_COLUMN_START.test(column)) {
		throw invalid(
			`The value provided for ${name} is not a valid column name: ${column}.`,
			column
		);
	}
}

function assertOperator(operator: unknown): void {
	if (typeof operator !== 'string' || !OPERATOR.test(operator)) {
		throw invalid(`The operator provided is not valid: ${String(operator)}.`, operator);
	}
}

function assertValues(values: unknown, name: string, allowArray: boolean): void {
	const isRow = (v: unknown): boolean => typeof v === 'object' && v !== null && !Array.isArray(v);
	const ok = allowArray && Array.isArray(values) ? values.every(isRow) : isRow(values);
	if (!ok) {
		throw invalid(
			`The value provided for ${name} must be ${allowArray ? 'an object or an array of objects' : 'an object'}.`,
			values
		);
	}
}

function quote(value: unknown): string {
	const str = scalar(value);
	return str === '' || RESERVED.test(str)
		? `"${str.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
		: str;
}

// `in` takes a parenthesised list; every other operator takes a `{}` array literal.
function formatOperatorValue(operator: string, value: FilterValue): string {
	if (Array.isArray(value) && /(^|\.)in$/.test(operator)) {
		return `(${value.map(quote).join(',')})`;
	}
	return formatValue(value);
}

// Converts a single value to its PostgREST text form; rejects values that have none.
function scalar(value: unknown): string {
	if (value instanceof Date) {
		if (Number.isNaN(value.getTime())) {
			throw invalid('The value provided is an invalid date.', value);
		}
		return value.toISOString();
	}
	if (value === undefined || typeof value === 'function' || typeof value === 'symbol') {
		throw invalid('The value provided for the filter is not supported.', value);
	}
	if (typeof value === 'number' && !Number.isFinite(value)) {
		throw invalid('The value provided for the filter must be a finite number.', value);
	}
	if (value !== null && typeof value === 'object') {
		return JSON.stringify(jsonSafe(value));
	}
	return String(value);
}

function formatValue(value: FilterValue): string {
	if (value === null) {
		return 'null';
	}
	if (value instanceof Date) {
		return scalar(value);
	}
	if (Array.isArray(value)) {
		return `{${value.map(quote).join(',')}}`;
	}
	if (typeof value === 'object') {
		return JSON.stringify(jsonSafe(value));
	}
	return scalar(value);
}

function readHeader(headers: unknown, name: string): string | null {
	if (!headers) {
		return null;
	}
	const h = headers as { get?: (n: string) => string | null } & Record<string, unknown>;
	if (typeof h.get === 'function') {
		return h.get(name);
	}
	const value = h[name.toLowerCase()];
	return Array.isArray(value) ? String(value[0]) : ((value as string | undefined) ?? null);
}

/** Removes whitespace from a column list, keeping it inside double-quoted names. */
function stripWhitespace(columns: string): string {
	let quoted = false;
	let out = '';
	for (const ch of columns) {
		if (ch === '"') {
			quoted = !quoted;
		}
		if (quoted || !/\s/.test(ch)) {
			out += ch;
		}
	}
	return out;
}

// Standard reason phrases for the statuses PostgREST returns on success
const STATUS_TEXT: Record<number, string> = {
	200: 'OK',
	201: 'Created',
	204: 'No Content',
	206: 'Partial Content'
};

/** Joins the `columns` option; it must be an array of column names, not a comma separated string. */
function columnList(columns: unknown): string {
	if (!Array.isArray(columns) || columns.some((c) => typeof c !== 'string' || c.trim() === '')) {
		throw invalid(
			'The value provided for columns must be an array of column names, e.g. ["id", "name"].',
			columns
		);
	}
	return columns.join(',');
}

/** Unique, double-quoted keys of a bulk payload (PostgREST `columns=`). */
function payloadColumns(values: unknown): string | undefined {
	if (!Array.isArray(values)) {
		return undefined;
	}
	const keys = new Set<string>();
	values.forEach((row) => Object.keys(row as object).forEach((k) => keys.add(k)));
	return keys.size
		? [...keys].map((k) => `"${k.replace(/[\\"]/g, '\\$&')}"`).join(',')
		: undefined;
}

function assertNonNegativeInt(value: unknown, name: string): void {
	if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
		throw new CatalystPostgresError(
			'INVALID_ARGUMENT',
			`The value provided for ${name} must be a non-negative integer.`,
			value
		);
	}
}

/**
 * Query builder over the PostgREST table API.
 * It is thenable, so it can be awaited directly: `await pg.from('people').select().eq('id', 1)`.
 */
export class PostgresQueryBuilder<T = Record<string, unknown>> implements PromiseLike<
	IPostgresResponse<T>
> {
	#executor: PostgresExecutor;
	#table = '';
	#method = 'GET';
	#params: Array<[string, string]> = [];
	#headers: Record<string, string> = {};
	#prefer: Record<string, string> = {};
	#body?: unknown;
	#hasFilter = false;
	#isMutation = false;
	#head = false;
	#single = false;
	#maybeSingle = false;
	#csv = false;
	#rpc = false;
	#schema?: string;

	constructor(
		executor: PostgresExecutor,
		table: string,
		rpc?: IPostgresRpcInit,
		schema?: string
	) {
		if (typeof table !== 'string' || !/^[A-Za-z_][A-Za-z0-9_$]*$/.test(table)) {
			throw new CatalystPostgresError(
				'INVALID_ARGUMENT',
				rpc
					? 'The value provided for function name is invalid. Use a plain function name.'
					: 'The value provided for table is invalid. Use a plain table or view name.'
			);
		}
		this.#executor = executor;
		this.#schema = schema;
		if (rpc) {
			this.#initRpc(table, rpc);
		} else {
			this.#table = table;
		}
	}

	#initRpc(fn: string, rpc: IPostgresRpcInit): void {
		const args = rpc.args ?? {};
		if (typeof args !== 'object' || args === null || Array.isArray(args)) {
			throw new CatalystPostgresError(
				'INVALID_ARGUMENT',
				'The value provided for args must be an object.'
			);
		}
		this.#rpc = true;
		this.#table = `rpc/${fn}`;
		const hasObjectArg = Object.values(args).some(
			(v) =>
				v !== null &&
				typeof v === 'object' &&
				!(v instanceof Date) &&
				(!Array.isArray(v) || v.some((x) => x !== null && typeof x === 'object'))
		);
		if (rpc.head && hasObjectArg) {
			// objects cannot be sent as URL parameters: use POST and return nothing
			this.#method = 'POST';
			this.#body = args;
			this.#head = true;
			this.#prefer.return = 'minimal';
		} else if (rpc.head || rpc.get) {
			// GET/HEAD pass the arguments as query parameters
			this.#method = rpc.head ? 'HEAD' : 'GET';
			this.#head = !!rpc.head;
			for (const [key, value] of Object.entries(args)) {
				if (value === null) {
					throw invalid(
						`The argument "${key}" is null, which a GET/HEAD query string cannot carry. Omit it or call without get/head.`,
						value
					);
				}
				if (value !== undefined) {
					this.#params.push([key, formatValue(value as FilterValue)]);
				}
			}
		} else {
			this.#method = 'POST';
			this.#body = args;
		}
		if (rpc.count) {
			this.#prefer.count = rpc.count;
		}
	}

	/**
	 * Reads rows. When chained after insert/upsert/update/delete, returns the affected rows
	 * (`Prefer: return=representation`).
	 * @param columns - Comma separated columns; supports aliases and JSON paths. Whitespace outside double
	 * quotes is removed. Default `*`.
	 * @param options.count - Row count algorithm; the total is returned in `count`.
	 * @param options.head - Sends a HEAD request, so only `count` and `status` are returned.
	 *
	 * @example
	 * ```ts
	 * const { data } = await postgres.from('people').select('id, name');
	 * const { count } = await postgres.from('people').select('*', { count: 'exact', head: true });
	 * ```
	 */
	select(columns = '*', options: IPostgresSelectOptions = {}): PostgresQueryBuilder<T> {
		if (typeof columns !== 'string') {
			throw invalid('The value provided for columns must be a string.', columns);
		}
		if (typeof options !== 'object' || options === null || Array.isArray(options)) {
			throw invalid('The value provided for options must be an object.', options);
		}
		if (this.#rpc) {
			// keep the method chosen by rpc(); only a GET call can become HEAD
			if (options.head && this.#method === 'GET') {
				this.#method = 'HEAD';
			}
		} else if (!this.#isMutation) {
			this.#method = options.head ? 'HEAD' : 'GET';
		} else {
			this.#prefer.return = 'representation';
		}
		this.#head = this.#head || !!options.head;
		// an empty or blank list means every column
		this.#setParam('select', stripWhitespace(columns) || '*');
		if (options.count) {
			this.#prefer.count = options.count;
		}
		return this;
	}

	/**
	 * Inserts one row or many rows. By default nothing is returned (`Prefer: return=minimal`);
	 * chain `.select()` to get the inserted rows back.
	 * @param values - A row object, or an array of row objects for a bulk insert.
	 * @param options.count - Row count algorithm; the count is returned in `count`.
	 * @param options.defaultToNull - Default `true`: keys missing from a bulk payload are inserted as
	 * `null`. When `false`, they use the column default (`Prefer: missing=default`).
	 * @param options.columns - Overrides the columns sent to PostgREST (`columns=`). Bulk inserts compute it
	 * from the keys of all rows automatically; it does not choose the returned columns.
	 *
	 * @example
	 * ```ts
	 * await postgres.from('people').insert({ name: 'John' });
	 * const { data } = await postgres.from('people').insert([{ name: 'A' }, { name: 'B' }]).select('id');
	 * ```
	 */
	insert(
		values: PostgresRowsInput,
		options: IPostgresInsertOptions = {}
	): PostgresQueryBuilder<T> {
		assertValues(values, 'values', true);
		this.#mutation('POST', values);
		if (options.count) {
			this.#prefer.count = options.count;
		}
		if (options.defaultToNull === false) {
			this.#prefer.missing = 'default';
		}
		const columns =
			options.columns == null || (Array.isArray(options.columns) && !options.columns.length)
				? payloadColumns(values)
				: columnList(options.columns);
		if (columns) {
			this.#setParam('columns', columns);
		}
		return this;
	}

	/**
	 * Inserts rows, merging (or ignoring) those that already exist.
	 * @param values - A row object, or an array of row objects.
	 * @param options.onConflict - Comma separated columns with a UNIQUE constraint (default: primary key).
	 * @param options.ignoreDuplicates - Skip existing rows instead of merging them.
	 * @param options.defaultToNull - Default `true`. When `false`, missing keys use column defaults.
	 * @param options.columns - Overrides the columns sent to PostgREST (`columns=`); bulk payloads compute it automatically.
	 * @param options.count - Row count algorithm.
	 *
	 * @example
	 * ```ts
	 * await postgres.from('people').upsert({ id: 1, name: 'Jane' });
	 * await postgres.from('people').upsert({ email: 'a@b.c', name: 'A' }, { onConflict: 'email', ignoreDuplicates: true });
	 * ```
	 */
	upsert(
		values: PostgresRowsInput,
		options: IPostgresUpsertOptions = {}
	): PostgresQueryBuilder<T> {
		assertValues(values, 'values', true);
		this.#mutation('POST', values);
		this.#prefer.resolution = options.ignoreDuplicates
			? 'ignore-duplicates'
			: 'merge-duplicates';
		if (options.onConflict) {
			this.#setParam('on_conflict', options.onConflict);
		}
		if (options.defaultToNull === false) {
			this.#prefer.missing = 'default';
		}
		if (options.count) {
			this.#prefer.count = options.count;
		}
		const columns =
			options.columns == null || (Array.isArray(options.columns) && !options.columns.length)
				? payloadColumns(values)
				: columnList(options.columns);
		if (columns) {
			this.#setParam('columns', columns);
		}
		return this;
	}

	/**
	 * Updates rows matching the filters. At least one filter is required, to avoid changing
	 * every row by mistake. Chain `.select()` to return the updated rows.
	 * @param values - Columns to change.
	 * @param options.count - Row count algorithm.
	 *
	 * @example
	 * ```ts
	 * await postgres.from('people').update({ category: 'child' }).lt('age', 13);
	 * ```
	 */
	update(
		values: PostgresRowInput,
		options: IPostgresMutationOptions = {}
	): PostgresQueryBuilder<T> {
		assertValues(values, 'values', false);
		this.#mutation('PATCH', values);
		if (options.count) {
			this.#prefer.count = options.count;
		}
		return this;
	}

	/**
	 * Deletes rows matching the filters. At least one filter is required, to avoid changing
	 * every row by mistake. Chain `.select()` to return the deleted rows.
	 * @param options.count - Row count algorithm.
	 *
	 * @example
	 * ```ts
	 * await postgres.from('people').delete().eq('id', 1);
	 * ```
	 */
	delete(options: IPostgresMutationOptions = {}): PostgresQueryBuilder<T> {
		this.#mutation('DELETE');
		if (options.count) {
			this.#prefer.count = options.count;
		}
		return this;
	}

	// ---- filters ----

	/** Adds a filter with any PostgREST operator, e.g. `filter('age', 'gte', 18)`. */
	filter(
		column: string,
		operator:
			| PostgresFilterOperator
			| `not.${PostgresFilterOperator}`
			| `${'like' | 'ilike'}(${'any' | 'all'})`
			| `not.${'like' | 'ilike'}(${'any' | 'all'})`,
		value: FilterValue
	): PostgresQueryBuilder<T> {
		assertColumn(column);
		assertOperator(operator);
		this.#hasFilter = true;
		this.#params.push([column, `${operator}.${formatOperatorValue(operator, value)}`]);
		return this;
	}

	/** column = value */
	eq(column: string, value: FilterValue): PostgresQueryBuilder<T> {
		return this.filter(column, 'eq', value);
	}
	/** column <> value */
	neq(column: string, value: FilterValue): PostgresQueryBuilder<T> {
		return this.filter(column, 'neq', value);
	}
	/** column > value */
	gt(column: string, value: FilterValue): PostgresQueryBuilder<T> {
		return this.filter(column, 'gt', value);
	}
	/** column >= value */
	gte(column: string, value: FilterValue): PostgresQueryBuilder<T> {
		return this.filter(column, 'gte', value);
	}
	/** column < value */
	lt(column: string, value: FilterValue): PostgresQueryBuilder<T> {
		return this.filter(column, 'lt', value);
	}
	/** column <= value */
	lte(column: string, value: FilterValue): PostgresQueryBuilder<T> {
		return this.filter(column, 'lte', value);
	}
	/** column LIKE pattern (`*` may be used instead of `%`). */
	like(column: string, pattern: string): PostgresQueryBuilder<T> {
		return this.filter(column, 'like', pattern);
	}
	/** column ILIKE pattern (`*` may be used instead of `%`). */
	ilike(column: string, pattern: string): PostgresQueryBuilder<T> {
		return this.filter(column, 'ilike', pattern);
	}
	/** column IS value (null, true, false or unknown). */
	is(column: string, value: null | boolean | 'unknown'): PostgresQueryBuilder<T> {
		return this.filter(column, 'is', value);
	}
	/** column IS DISTINCT FROM value. */
	isDistinct(column: string, value: FilterValue): PostgresQueryBuilder<T> {
		return this.filter(column, 'isdistinct', value);
	}
	/** column IN (values) */
	in(
		column: string,
		values: Array<string | number | bigint | boolean | Date>
	): PostgresQueryBuilder<T> {
		assertColumn(column);
		if (!Array.isArray(values)) {
			throw invalid('The value provided for values must be an array.', values);
		}
		this.#hasFilter = true;
		this.#params.push([column, `in.(${[...new Set(values)].map(quote).join(',')})`]);
		return this;
	}
	/** column NOT IN (values) */
	notIn(
		column: string,
		values: Array<string | number | bigint | boolean | Date>
	): PostgresQueryBuilder<T> {
		assertColumn(column);
		if (!Array.isArray(values)) {
			throw invalid('The value provided for values must be an array.', values);
		}
		return this.filter(column, 'not.in', [...new Set(values)]);
	}
	/** column LIKE every pattern. */
	likeAllOf(column: string, patterns: Array<string>): PostgresQueryBuilder<T> {
		return this.filter(column, 'like(all)', patterns);
	}
	/** column LIKE at least one pattern. */
	likeAnyOf(column: string, patterns: Array<string>): PostgresQueryBuilder<T> {
		return this.filter(column, 'like(any)', patterns);
	}
	/** column ILIKE every pattern. */
	ilikeAllOf(column: string, patterns: Array<string>): PostgresQueryBuilder<T> {
		return this.filter(column, 'ilike(all)', patterns);
	}
	/** column ILIKE at least one pattern. */
	ilikeAnyOf(column: string, patterns: Array<string>): PostgresQueryBuilder<T> {
		return this.filter(column, 'ilike(any)', patterns);
	}
	/** Range column is strictly greater than the range, e.g. `rangeGt('during', '[2000-01-01,2000-01-02)')` (`>>`). */
	rangeGt(column: string, range: string): PostgresQueryBuilder<T> {
		return this.filter(column, 'sr', range);
	}
	/** Range column does not extend to the left of the range (`&>`). */
	rangeGte(column: string, range: string): PostgresQueryBuilder<T> {
		return this.filter(column, 'nxl', range);
	}
	/** Range column is strictly less than the range (`<<`). */
	rangeLt(column: string, range: string): PostgresQueryBuilder<T> {
		return this.filter(column, 'sl', range);
	}
	/** Range column does not extend to the right of the range (`&<`). */
	rangeLte(column: string, range: string): PostgresQueryBuilder<T> {
		return this.filter(column, 'nxr', range);
	}
	/** Range column is adjacent to the range (`-|-`). */
	rangeAdjacent(column: string, range: string): PostgresQueryBuilder<T> {
		return this.filter(column, 'adj', range);
	}
	/** column ~ pattern */
	regexMatch(column: string, pattern: string): PostgresQueryBuilder<T> {
		return this.filter(column, 'match', pattern);
	}
	/** column ~* pattern */
	regexIMatch(column: string, pattern: string): PostgresQueryBuilder<T> {
		return this.filter(column, 'imatch', pattern);
	}
	/** array/jsonb/range column contains value (`@>`). */
	contains(column: string, value: FilterValue): PostgresQueryBuilder<T> {
		return this.filter(column, 'cs', value);
	}
	/** array/jsonb/range column is contained by value (`<@`). */
	containedBy(column: string, value: FilterValue): PostgresQueryBuilder<T> {
		return this.filter(column, 'cd', value);
	}
	/** array/range column overlaps value (`&&`). */
	overlaps(column: string, value: FilterValue): PostgresQueryBuilder<T> {
		return this.filter(column, 'ov', value);
	}
	/** Full-text search on a column. */
	textSearch(
		column: string,
		query: string,
		options: IPostgresTextSearchOptions = {}
	): PostgresQueryBuilder<T> {
		assertColumn(column);
		if (typeof query !== 'string' || query === '') {
			throw invalid('The value provided for query must be a non-empty string.', query);
		}
		const ops = { plain: 'plfts', phrase: 'phfts', websearch: 'wfts' };
		const op = options.type ? ops[options.type] : 'fts';
		this.#hasFilter = true;
		this.#params.push([column, `${op}${options.config ? `(${options.config})` : ''}.${query}`]);
		return this;
	}
	/** Equality filter for every key of the object. */
	match(query: Record<string, FilterValue>): PostgresQueryBuilder<T> {
		Object.entries(query).forEach(([column, value]) => this.eq(column, value));
		return this;
	}
	/** Negates a filter, e.g. `not('age', 'lt', 18)`. */
	not(
		column: string,
		operator: PostgresFilterOperator,
		value: FilterValue
	): PostgresQueryBuilder<T> {
		return this.filter(column, `not.${operator}`, value);
	}
	/**
	 * Raw logical OR, e.g. `or('age.lt.18,age.gt.21')`.
	 * @param filters - PostgREST filter list, separated by commas.
	 * @param options.referencedTable - Applies the filter to an embedded (joined) table.
	 */
	or(filters: string, options: IPostgresReferencedTableOptions = {}): PostgresQueryBuilder<T> {
		if (typeof filters !== 'string' || filters.trim() === '') {
			throw invalid('The value provided for filters must be a non-empty string.', filters);
		}
		const ref = options.referencedTable ?? options.foreignTable;
		this.#hasFilter = true;
		this.#params.push([ref ? `${ref}.or` : 'or', `(${filters})`]);
		return this;
	}

	// ---- modifiers ----

	/**
	 * Orders the result. May be called multiple times.
	 * @param options.ascending - Default `true`.
	 * @param options.nullsFirst - Place nulls first (`true`) or last (`false`); the database default when omitted.
	 * @param options.referencedTable - Orders an embedded (joined) table instead of the parent rows.
	 */
	order(column: string, options: IPostgresOrderOptions = {}): PostgresQueryBuilder<T> {
		assertColumn(column);
		const key = options.referencedTable ?? options.foreignTable;
		const paramKey = key ? `${key}.order` : 'order';
		let value = `${column}.${options.ascending === false ? 'desc' : 'asc'}`;
		if (options.nullsFirst !== undefined) {
			value += options.nullsFirst ? '.nullsfirst' : '.nullslast';
		}
		const existing = this.#params.find(([k]) => k === paramKey);
		if (existing) {
			existing[1] += `,${value}`;
		} else {
			this.#params.push([paramKey, value]);
		}
		return this;
	}

	/**
	 * Limits the number of rows.
	 * @param count - Maximum number of rows.
	 * @param options.referencedTable - Limits an embedded (joined) table instead.
	 */
	limit(count: number, options: IPostgresReferencedTableOptions = {}): PostgresQueryBuilder<T> {
		assertNonNegativeInt(count, 'count');
		const ref = options.referencedTable ?? options.foreignTable;
		this.#setParam(ref ? `${ref}.limit` : 'limit', String(count));
		return this;
	}

	/**
	 * Returns rows from index `from` to `to` (inclusive, zero based).
	 * @param options.referencedTable - Applies the range to an embedded (joined) table instead.
	 */
	range(
		from: number,
		to: number,
		options: IPostgresReferencedTableOptions = {}
	): PostgresQueryBuilder<T> {
		assertNonNegativeInt(from, 'from');
		assertNonNegativeInt(to, 'to');
		if (to < from) {
			throw new CatalystPostgresError(
				'INVALID_ARGUMENT',
				'The value provided for to must be greater than or equal to from.',
				to
			);
		}
		const ref = options.referencedTable ?? options.foreignTable;
		this.#setParam(ref ? `${ref}.offset` : 'offset', String(from));
		this.#setParam(ref ? `${ref}.limit` : 'limit', String(to - from + 1));
		return this;
	}

	/**
	 * Expects exactly one row and returns it as an object instead of an array. The server answers
	 * 406 (`PGRST116`) when zero or several rows match.
	 */
	single(): PostgresQueryBuilder<T> {
		this.#single = true;
		return this;
	}

	/** Returns the result as CSV text in `data`. */
	csv(): PostgresQueryBuilder<T> {
		this.#headers.Accept = 'text/csv';
		this.#csv = true;
		return this;
	}

	/** Returns the result as a GeoJSON object (`Accept: application/geo+json`). */
	geojson(): PostgresQueryBuilder<T> {
		this.#headers.Accept = 'application/geo+json';
		return this;
	}

	/** Runs the query and rolls it back (`Prefer: tx=rollback`); useful to test writes. */
	rollback(): PostgresQueryBuilder<T> {
		this.#prefer.tx = 'rollback';
		return this;
	}

	/**
	 * Fails an update or delete that would change more than `rows` rows
	 * (`Prefer: handling=strict, max-affected=rows`).
	 */
	maxAffected(rows: number): PostgresQueryBuilder<T> {
		if (!this.#isMutation || this.#method === 'POST') {
			throw new CatalystPostgresError(
				'INVALID_OPERATION',
				'maxAffected() can only be used with update() or delete().'
			);
		}
		assertNonNegativeInt(rows, 'rows');
		this.#prefer.handling = 'strict';
		this.#prefer['max-affected'] = String(rows);
		return this;
	}

	/**
	 * Returns at most one row: the object, or `null` data when no row matches.
	 * Fails with `MULTIPLE_ROWS` when more than one row is returned.
	 */
	maybeSingle(): PostgresQueryBuilder<T> {
		this.#maybeSingle = true;
		return this;
	}

	// ---- execution ----

	/** Sends the request. Called automatically when the builder is awaited. */
	async execute(): Promise<IPostgresResponse<T>> {
		if (this.#isMutation && this.#method !== 'POST' && !this.#hasFilter) {
			throw new CatalystPostgresError(
				'INVALID_OPERATION',
				`${this.#method === 'PATCH' ? 'update' : 'delete'}() requires at least one filter to avoid changing every row.`
			);
		}
		const headers = { ...this.#headers };
		const prefer = Object.entries(this.#prefer).map(([k, v]) => `${k}=${v}`);
		if (prefer.length) {
			headers.Prefer = prefer.join(', ');
		}
		if (this.#schema) {
			// PostgREST: Accept-Profile selects the schema for GET/HEAD, Content-Profile for the rest
			headers[
				this.#method === 'GET' || this.#method === 'HEAD'
					? 'Accept-Profile'
					: 'Content-Profile'
			] = this.#schema;
		}
		if (this.#single) {
			headers.Accept = 'application/vnd.pgrst.object+json';
		}
		const query = this.#params
			.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
			.join('&');

		const res = await this.#executor({
			method: this.#method,
			table: this.#table,
			query,
			headers,
			body: jsonSafe(this.#body)
		});

		let data: unknown = null;
		if (this.#csv && !this.#head && typeof res.data === 'string' && res.data.length > 0) {
			data = res.data;
		} else if (!this.#head && typeof res.data === 'string' && res.data.length > 0) {
			try {
				data = parseJson(res.data);
			} catch {
				throw new CatalystPostgresError(
					'UNPARSABLE_RESPONSE',
					'Unable to parse the Postgres response.'
				);
			}
		}
		if (this.#maybeSingle && Array.isArray(data)) {
			if (data.length > 1) {
				throw new CatalystPostgresError(
					'MULTIPLE_ROWS',
					'maybeSingle() expects at most one row but the query returned more.'
				);
			}
			data = data.length === 1 ? data[0] : null;
		}
		// Content-Range: 0-9/42 (or */42); only meaningful when a count was requested
		const total = this.#prefer.count
			? readHeader(res.headers, 'content-range')?.split('/')[1]
			: undefined;
		const count = total && total !== '*' ? Number(total) : null;
		return {
			data: data as IPostgresResponse<T>['data'],
			error: null,
			count,
			status: res.statusCode,
			statusText: STATUS_TEXT[res.statusCode] ?? ''
		};
	}

	then<R1 = IPostgresResponse<T>, R2 = never>(
		onfulfilled?: ((value: IPostgresResponse<T>) => R1 | PromiseLike<R1>) | null,
		onrejected?: ((reason: unknown) => R2 | PromiseLike<R2>) | null
	): Promise<R1 | R2> {
		return this.execute().then(onfulfilled, onrejected);
	}

	#mutation(method: string, body?: unknown): void {
		if (this.#isMutation) {
			throw new CatalystPostgresError(
				'INVALID_OPERATION',
				'Only one of insert, upsert, update or delete can be used per query.'
			);
		}
		this.#isMutation = true;
		this.#method = method;
		this.#body = body;
		const returning: PostgresReturning = 'minimal';
		this.#prefer.return = returning;
	}

	#setParam(key: string, value: string): void {
		const existing = this.#params.find(([k]) => k === key);
		if (existing) {
			existing[1] = value;
		} else {
			this.#params.push([key, value]);
		}
	}
}
