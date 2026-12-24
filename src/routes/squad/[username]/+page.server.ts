import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { PLAYER_META_SELECT, type PlayerWithMeta } from '$lib/playerTypes';

export const load: PageServerLoad = async ({ params, locals }) => {
	const username = params.username.trim().toLowerCase();

	const { data: profile, error: profileError } = await locals.supabase
		.from('profiles')
		.select('id, username, display_name, is_public, formation')
		.eq('username', username)
		.maybeSingle();

	if (profileError) {
		console.error('[Public Squad Profile Error]', profileError);
		error(500, 'Unable to load this squad right now.');
	}

	if (!profile) {
		error(404, 'Squad not found.');
	}

	const { data: squadRows, error: squadError } = await locals.supabase
		.from('usersSquads')
		.select(`order_index, player:player_id(${PLAYER_META_SELECT})`)
		.eq('user_id', profile.id)
		.order('order_index', { ascending: true });

	if (squadError) {
		console.error('[Public Squad Load Error]', squadError);
	}

	const players: PlayerWithMeta[] = (squadRows ?? []).flatMap((row) =>
		row.player
			? [
					{
						...row.player,
						club: row.player.club ?? null,
						country: row.player.country ?? null,
						order_index: row.order_index
					}
				]
			: []
	);

	return {
		profile,
		players,
		loadError: squadError ? 'Unable to load players right now. Please try again later.' : null
	};
};
