import { fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	// 1 Ensure user is authenticated
	const { user, session } = await locals.safeGetSession();
	if (!user || !session) {
		redirect(303, '/signin');
	}

	// 2
	const { data: availablePlayers, error: playersError } = await locals.supabase
		.from('Players')
		.select('*')
		.order('name', { ascending: true });

	if (playersError) {
		console.error('Error fetching players: ', playersError.message);
	}

	// 3
	const { data: userSquad, error: squadError } = await locals.supabase
		.from('usersSquads')
		.select('id,order_index,player:player_id(id,name,image_url)')
		.eq('user_id', user.id)
		.order('order_index', { ascending: true });

	if (squadError) {
		console.error('Error fetching user squad: ', squadError.message);
	}

	return {
		user,
		availablePlayers: availablePlayers ?? [],
		userSquad: userSquad ?? []
	};
};

export const actions: Actions = {
	add: async ({ request, locals }) => {
		const { user, session } = await locals.safeGetSession();
		if (!session || !user) {
			return fail(401, { error: 'Unauthorized' });
		}

		const formData = await request.formData();
		const playerId = formData.get('playerId');

		if (!playerId) {
			return fail(400, { error: 'Player ID is required' });
		}

		// 1. Check how many players the user already has in their squad (limit 10)
		const { count, error: countError } = await locals.supabase
			.from('usersSquads')
			.select('*', { count: 'exact', head: true })
			.eq('user_id', user.id);

		if (countError) {
			return fail(500, { error: countError.message });
		}

		if (count !== null && count >= 11) {
			return fail(400, { error: 'Squad is full (maximum 11 players).' });
		}

		// 2. Insert player into user's squad
		const { error: insertError } = await locals.supabase.from('usersSquads').insert({
			user_id: user.id,
			player_id: playerId,
			order_index: (count ?? 0) + 1
		});

		if (insertError) {
			return fail(400, { error: insertError.message });
		}

		return { success: true };
	},

	remove: async ({ request, locals }) => {
		const { user, session } = await locals.safeGetSession();
		if (!user || !session) {
			return fail(401, { error: 'Unauthorized' });
		}

		const formData = await request.formData();
		const squadPlayerId = formData.get('squadPlayerId');

		if (!squadPlayerId) {
			return fail(400, { error: 'Squad item ID is required' });
		}

		// Delete the squad item (RLS ensures user can only delete their own)
		const { error: deleteError } = await locals.supabase
			.from('usersSquads')
			.delete()
			.eq('user_id', user.id)
			.eq('id', squadPlayerId);

		if (deleteError) {
			return fail(400, { error: deleteError.message });
		}

		return { success: true };
	}
};
