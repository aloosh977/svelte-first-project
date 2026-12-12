import { createServerClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
import type { Handle } from '@sveltejs/kit';
import type { Database } from '$lib/database.types';

export const handle: Handle = async ({ event, resolve }) => {
	// 1. Create the Supabase server client bound to this request's cookies
	event.locals.supabase = createServerClient<Database>(
		PUBLIC_SUPABASE_URL,
		PUBLIC_SUPABASE_ANON_KEY,
		{
			cookies: {
				getAll: () => event.cookies.getAll(),
				setAll: (cookiesToSet) => {
					cookiesToSet.forEach(({ name, value, options }) => {
						event.cookies.set(name, value, { ...options, path: '/' });
					});
				}
			}
		}
	);

	// 2. Implement safeGetSession to securely retrieve user data
	let cachedSessionPromise: ReturnType<typeof event.locals.safeGetSession> | null = null;

	event.locals.safeGetSession = () => {
		if (cachedSessionPromise) {
			return cachedSessionPromise;
		}

		cachedSessionPromise = (async () => {
			// getSession
			const {
				data: { session },
				error: sessionError
			} = await event.locals.supabase.auth.getSession();
			if (sessionError || !session) {
				return { session: null, user: null };
			}

			// getUser
			const {
				data: { user },
				error: userError
			} = await event.locals.supabase.auth.getUser();
			if (userError || !user) {
				return { session: null, user: null };
			}

			return { session, user };
		})();
		return cachedSessionPromise;
	};

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});
};
