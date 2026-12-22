import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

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
		.select('order_index, player:player_id(name, image_url, position)')
		.eq('user_id', profile.id)
		.order('order_index', { ascending: true });

	if (squadError) {
		console.error('[Public Squad Load Error]', squadError);
	}

	const players = (squadRows ?? [])
		.filter(
			(
				row
			): row is {
				order_index: number;
				player: { name: string; image_url: string; position: string | null };
			} => row.player !== null
		)
		.map((row) => ({
			...row.player,
			order_index: row.order_index
		}));

	return {
		profile,
		players,
		loadError: squadError ? 'Unable to load players right now. Please try again later.' : null
	};
};
