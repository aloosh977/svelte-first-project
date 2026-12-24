import { env } from '$env/dynamic/private';
import type { PageServerLoad } from './$types';
import { PLAYER_META_SELECT, type PlayerWithMeta } from '$lib/playerTypes';

export const load: PageServerLoad = async ({ locals }) => {
	const featuredUsername = (env.FEATURED_SQUAD_USERNAME || 'ali977').trim().toLowerCase();

	// 1. Try loading the featured user's profile and custom squad
	const { data: profile, error: profileError } = await locals.supabase
		.from('profiles')
		.select('id, username, display_name, formation')
		.eq('username', featuredUsername)
		.maybeSingle();

	if (profileError) {
		console.error('Error fetching featured profile:', profileError);
	}

	if (profile) {
		const { data: squadRows, error: squadError } = await locals.supabase
			.from('usersSquads')
			.select(`order_index, player:player_id(${PLAYER_META_SELECT})`)
			.eq('user_id', profile.id)
			.order('order_index', { ascending: true });

		if (squadError) {
			console.error('Error fetching featured squad:', squadError);
		}

		const squadPlayers: PlayerWithMeta[] = (squadRows ?? []).flatMap((row) =>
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

		if (squadPlayers.length > 0) {
			return {
				players: squadPlayers,
				formation: profile.formation,
				ownerName: profile.display_name?.trim() || "Ali Suleiman's",
				loadError: null
			};
		}
	}

	// 2. Fallback to the top 11 players from the Players catalog
	const { data: players, error } = await locals.supabase
		.from('Players')
		.select(PLAYER_META_SELECT)
		.order('order_index', { ascending: true })
		.limit(11);

	if (error) {
		console.error('Error fetching players:', error);
		return {
			players: [] as PlayerWithMeta[],
			formation: '4-3-3',
			ownerName: "Ali Suleiman's",
			loadError: 'Unable to load the squad showcase right now. Please try again later.'
		};
	}

	return {
		players: (players ?? []) as PlayerWithMeta[],
		formation: '4-3-3',
		ownerName: "Ali Suleiman's",
		loadError: null
	};
};
