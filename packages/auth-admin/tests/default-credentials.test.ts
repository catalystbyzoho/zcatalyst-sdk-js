// tests/setup.ts mocks '../src', so the real implementation is required explicitly
const { ZCAuth } = jest.requireActual('../src');

const catalystHeaders = (): Record<string, string> => ({
	'x-zc-admin-cred-type': 'token',
	'x-zc-admin-cred-token': 'admin-token',
	'x-zc-user-cred-type': 'token',
	'x-zc-user-cred-token': 'user-token',
	'x-zc-projectid': '12345',
	'x-zc-project-key': '67890',
	'x-zc-project-domain': 'project.catalystserverless.com'
});

const tokenOf = async (app: { credential: { getToken: () => Promise<unknown> } }) =>
	((await app.credential.getToken()) as { access_token: string }).access_token;

describe('default credentials', () => {
	it('keeps the original user app on the user token', async () => {
		const auth = new ZCAuth();
		const userApp = auth.init(
			{ headers: catalystHeaders() },
			{ type: 'advancedio', scope: 'user' }
		);
		expect(await tokenOf(userApp)).toBe('user-token');

		const defaultApp = auth.getDefaultCredentials();

		expect(await tokenOf(defaultApp)).toBe('admin-token');
		expect(await tokenOf(userApp)).toBe('user-token');
	});

	it('does not let a named app replace the default credentials', async () => {
		const auth = new ZCAuth();
		auth.init({ headers: catalystHeaders() }, { type: 'advancedio', scope: 'admin' });
		const headers = { ...catalystHeaders(), 'x-zc-projectid': '99999' };
		const named = auth.init(
			{ headers },
			{ type: 'advancedio', appName: 'other', scope: 'user' }
		);

		const defaultApp = auth.getDefaultCredentials();

		expect(defaultApp.config.projectId).toBe('12345');
		expect(named.config.projectId).toBe('99999');
		expect(await tokenOf(named)).toBe('user-token');
	});

	it('preserves a named custom credential when default credentials are accessed', async () => {
		const auth = new ZCAuth();
		auth.init({ headers: catalystHeaders() }, { type: 'advancedio', scope: 'user' });
		auth.getDefaultCredentials();
		const customApp = auth.init(
			{
				projectId: '12345',
				projectKey: '67890',
				credential: { access_token: 'custom-token' }
			},
			{ type: 'custom', appName: 'custom-app' }
		);
		expect(await tokenOf(customApp)).toBe('custom-token');

		auth.getDefaultCredentials();

		expect(await tokenOf(customApp)).toBe('custom-token');
		const request = { headers: {} as Record<string, string> };
		await customApp.authenticateRequest(request);
		expect(request.headers.Authorization).toBe('Zoho-oauthtoken custom-token');
	});

	it('keeps the explicit default app and fully replaces it on re-init', async () => {
		const auth = new ZCAuth();
		const first = auth.init(
			{ headers: catalystHeaders() },
			{ type: 'advancedio', scope: 'user' }
		);

		auth.getDefaultCredentials();
		expect(auth.app()).toBe(first);
		expect(await tokenOf(first)).toBe('user-token');

		const headers = { ...catalystHeaders(), 'x-zc-projectid': '99999' };
		const second = auth.init(
			{ headers },
			{ type: 'advancedio', appName: '[DEFAULT]', scope: 'user' }
		);

		expect(auth.app()).toBe(second);
		expect(auth.getDefaultCredentials().config.projectId).toBe('99999');
	});
});
