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

		const { error } = await locals.supabase.auth.signUp({ email, password });

		if (error) {
			console.error('[Auth SignUp Failed]', {
				code: error.code,
				status: error.status,
				message: error.message
			});

			if (error.status === 429 || error.code === 'over_request_rate_limit') {
				return fail(429, {
					email,
					error: 'Too many sign-up attempts. Please wait a moment and try again.'
				});
			}

			if (error.code === 'weak_password') {
				return fail(400, {
					email,
					error: 'Password is too weak. Please use at least 6 characters.'
				});
			}

			if (error.code === 'validation_failed' || error.code === 'email_address_invalid') {
				return fail(400, { email, error: 'Please enter a valid email address.' });
			}

			if (error.code === 'user_already_exists') {
				return fail(400, {
					email,
					error: 'Unable to create account. Try signing in or use a different email.'
				});
			}

			return fail(400, { email, error: 'Could not create account. Please try again.' });
		}

		redirect(303, '/signin?registered=true');
	}
};
