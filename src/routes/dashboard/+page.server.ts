import { fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	// 1 Ensure user is authenticated
	const { user, session } = await locals.safeGetSession();
	if (!user || !session) {
		redirect(303, '/signin');
	}

	// 2
	const [{ data: availablePlayers, error: playersError }, { data: userSquad, error: squadError }] =
		await Promise.all([
			locals.supabase
				.from('Players')
				.select('id, name, image_url')
				.order('name', { ascending: true }),

			// 3
			locals.supabase
				.from('usersSquads')
				.select('id,order_index,player:player_id(id,name,image_url)')
				.eq('user_id', user.id)
				.order('order_index', { ascending: true })
		]);

	if (playersError) {
		console.error('Error fetching players: ', playersError.message);
	}
	if (squadError) {
		console.error('Error fetching user squad: ', squadError.message);
	}

	return {
		user,
		availablePlayers: availablePlayers ?? [],
		userSquad: userSquad ?? [],
		loadError: playersError || squadError ? 'Failed to load squad data. Please refresh.' : null
	};
};

export const actions: Actions = {
	add: async ({ request, locals }) => {
		const { user, session } = await locals.safeGetSession();
		if (!session || !user) {
			return fail(401, { error: 'Unauthorized' });
		}

		const formData = await request.formData();
		const rawPlayerId = formData.get('playerId');
		const playerId = typeof rawPlayerId === 'string' ? Number(rawPlayerId) : NaN;

		if (!Number.isInteger(playerId) || playerId <= 0) {
			return fail(400, { error: 'Player ID is required' });
		}

		// 1. Check how many players the user already has in their squad (limit 11)
		// const { count, error: countError } = await locals.supabase
		// 	.from('usersSquads')
		// 	.select('*', { count: 'exact', head: true })
		// 	.eq('user_id', user.id);

		// if (countError) {
		// 	return fail(500, { error: countError.message });
		// }

		// if (count !== null && count >= 11) {
		// 	return fail(400, { error: 'Squad is full (maximum 11 players).' });
		// }

		// 2. Insert player into user's squad
		const { error: insertError } = await locals.supabase.from('usersSquads').insert({
			user_id: user.id,
			player_id: playerId
		});

		if (insertError) {
			// Known Postgres constraint / trigger errors -> safe 400 user messages
			if (insertError.code === '23505') {
				return fail(400, { error: 'Player is already in your squad' });
			}
			if (insertError.code === '23503') {
				return fail(400, { error: 'Invalid player selected' });
			}
			if (insertError.code === 'P0001') {
				// Custom RAISE EXCEPTION from a Postgres trigger (e.g., squad limit)
				return fail(400, { error: 'Squad is full (maximum 11 players)' });
			}

			// Unexpected DB/RLS/network error -> log privately, return generic 500
			console.error('[Squad Add Failed]', {
				userId: user.id,
				playerId,
				code: insertError.code,
				message: insertError.message,
				details: insertError.details
			});
			return fail(500, { error: 'Failed to add player to squad' });
		}

		return { success: true };
	},

	remove: async ({ request, locals }) => {
		const { user, session } = await locals.safeGetSession();
		if (!user || !session) {
			return fail(401, { error: 'Unauthorized' });
		}

		const formData = await request.formData();
		const rawSquadPlayerId = formData.get('squadPlayerId');
		const squadPlayerId = typeof rawSquadPlayerId === 'string' ? Number(rawSquadPlayerId) : NaN;

		if (!Number.isInteger(squadPlayerId) || squadPlayerId <= 0) {
			return fail(400, { error: 'Squad item ID is required' });
		}

		// Delete the squad item (RLS ensures user can only delete their own)
		const { count: rowsDeleted, error: deleteError } = await locals.supabase
			.from('usersSquads')
			.delete({ count: 'exact' })
			.eq('user_id', user.id)
			.eq('id', squadPlayerId);

		if (deleteError) {
			console.error('Supabase delete error:', deleteError);
			return fail(500, { error: 'Failed to remove player' });
		}
		if (!rowsDeleted) {
			return fail(404, { error: 'Player not found in squad' });
		}

		return { success: true };
	}
};
