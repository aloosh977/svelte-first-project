import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ locals, request }) => {
		const formData = await request.formData();
		const email = formData.get('email')?.toString().trim() ?? '';
		const password = formData.get('password')?.toString() ?? '';

		if (!email || !password) {
			return fail(400, { email, error: 'Email and password are required' });
		}

		const { error } = await locals.supabase.auth.signInWithPassword({ email, password });

		if (error) {
			console.error('[Auth SignIn Failed]', {
				code: error.code,
				status: error.status,
				message: error.message
			});

			if (error.status === 429 || error.code === 'over_request_rate_limit') {
				return fail(429, {
					email,
					error: 'Too many sign-in attempts. Please wait a moment and try again.'
				});
			}

			if (error.code === 'email_not_confirmed') {
				return fail(400, {
					email,
					error: 'Please confirm your email address before signing in.'
				});
			}

			return fail(400, { email, error: 'Invalid email or password.' });
		}

		redirect(303, '/');
	}
};
