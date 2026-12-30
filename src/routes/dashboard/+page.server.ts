import { fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { isValidFormation } from '$lib/formations';
import type { ClubInfo, CountryInfo } from '$lib/playerTypes';

export interface DashboardPlayer {
	id: number;
	slug: string;
	name: string;
	full_name: string | null;
	image_url: string | null;
	position: string | null;
	shirt_number: number | null;
	club: ClubInfo | null;
	country: CountryInfo | null;
}

export interface DashboardSquadItem {
	id: number;
	order_index: number;
	player: DashboardPlayer;
}

export const load: PageServerLoad = async ({ locals }) => {
	// 1 Ensure user is authenticated
	const { user, session } = await locals.safeGetSession();
	if (!user || !session) {
		redirect(303, '/signin');
	}

	// 2
	const [
		{ data: availablePlayers, error: playersError },
		{ data: userSquad, error: squadError },
		{ data: profile, error: profileError }
	] = await Promise.all([
		locals.supabase
			.from('Players')
			.select(
				'id, slug, name, full_name, image_url, position, shirt_number, club:club_id(name, short_name, logo_url), country:country_code(code, name)'
			)
			.order('name', { ascending: true }),

		// 3
		locals.supabase
			.from('usersSquads')
			.select(
				'id,order_index,player:player_id(id,slug,name,full_name,image_url,position,shirt_number,club:club_id(name,short_name,logo_url),country:country_code(code,name))'
			)
			.eq('user_id', user.id)
			.order('order_index', { ascending: true }),

		locals.supabase
			.from('profiles')
			.select('id, username, display_name, is_public, formation')
			.eq('id', user.id)
			.maybeSingle()
	]);

	if (playersError) {
		console.error('Error fetching players: ', playersError.message);
	}
	if (squadError) {
		console.error('Error fetching user squad: ', squadError.message);
	}
	if (profileError) {
		console.error('Error fetching user profile: ', profileError.message);
	}

	const normalizedSquad: DashboardSquadItem[] = (userSquad ?? []).flatMap((item) =>
		item.player
			? [
					{
						id: item.id,
						order_index: item.order_index,
						player: {
							...item.player,
							club: item.player.club ?? null,
							country: item.player.country ?? null
						}
					}
				]
			: []
	);

	return {
		user,
		profile: profile ?? null,
		availablePlayers: (availablePlayers ?? []) as DashboardPlayer[],
		userSquad: normalizedSquad,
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
	},

	updateProfile: async ({ request, locals }) => {
		const { user, session } = await locals.safeGetSession();
		if (!user || !session) {
			return fail(401, { profileError: 'Unauthorized' });
		}

		const formData = await request.formData();
		const username = formData.get('username')?.toString().trim().toLowerCase() ?? '';
		const displayName = formData.get('displayName')?.toString().trim() ?? '';
		const isPublic = formData.get('isPublic') === 'on';

		if (!/^[a-z0-9_-]{3,30}$/.test(username)) {
			return fail(400, {
				profileError:
					'Username must be 3–30 characters using only lowercase letters, numbers, - or _.'
			});
		}

		if (displayName.length > 50) {
			return fail(400, { profileError: 'Display name must be 50 characters or less.' });
		}

		const { error: updateError } = await locals.supabase
			.from('profiles')
			.update({
				username,
				display_name: displayName || null,
				is_public: isPublic
			})
			.eq('id', user.id);

		if (updateError) {
			if (updateError.code === '23505') {
				return fail(400, { profileError: 'That username is already taken.' });
			}
			console.error('[Profile Update Failed]', {
				userId: user.id,
				code: updateError.code,
				message: updateError.message
			});
			return fail(500, { profileError: 'Failed to update profile.' });
		}

		return { profileSaved: true };
	},

	updateFormation: async ({ request, locals }) => {
		const { user, session } = await locals.safeGetSession();
		if (!user || !session) {
			return fail(401, { error: 'Unauthorized' });
		}

		const formData = await request.formData();
		const formation = formData.get('formation')?.toString().trim() ?? '';

		if (!isValidFormation(formation)) {
			return fail(400, { error: 'Invalid formation selected.' });
		}

		const { error: updateError } = await locals.supabase
			.from('profiles')
			.update({ formation })
			.eq('id', user.id);

		if (updateError) {
			console.error('[Formation Update Failed]', updateError);
			return fail(500, { error: 'Failed to update formation.' });
		}

		return { success: true };
	},

	swap: async ({ request, locals }) => {
		const { user, session } = await locals.safeGetSession();
		if (!user || !session) {
			return fail(401, { error: 'Unauthorized' });
		}

		const formData = await request.formData();
		const firstId = Number(formData.get('firstId'));
		const secondId = Number(formData.get('secondId'));

		if (
			!Number.isInteger(firstId) ||
			firstId <= 0 ||
			!Number.isInteger(secondId) ||
			secondId <= 0 ||
			firstId === secondId
		) {
			return fail(400, { error: 'Two valid squad slots are required to swap.' });
		}

		const { data: rows, error: fetchError } = await locals.supabase
			.from('usersSquads')
			.select('id, order_index')
			.eq('user_id', user.id)
			.in('id', [firstId, secondId]);

		if (fetchError || !rows || rows.length !== 2) {
			return fail(400, { error: 'Could not find both players in your squad.' });
		}

		const [a, b] = rows;
		const [{ error: errA }, { error: errB }] = await Promise.all([
			locals.supabase
				.from('usersSquads')
				.update({ order_index: b.order_index })
				.eq('id', a.id)
				.eq('user_id', user.id),
			locals.supabase
				.from('usersSquads')
				.update({ order_index: a.order_index })
				.eq('id', b.id)
				.eq('user_id', user.id)
		]);

		if (errA || errB) {
			console.error('[Squad Swap Failed]', { errA, errB });
			return fail(500, { error: 'Failed to swap player positions.' });
		}

		return { success: true };
	},

	moveSlot: async ({ request, locals }) => {
		const { user, session } = await locals.safeGetSession();
		if (!user || !session) {
			return fail(401, { error: 'Unauthorized' });
		}

		const formData = await request.formData();
		const squadPlayerId = Number(formData.get('squadPlayerId'));
		const targetSlot = Number(formData.get('targetSlot'));

		if (
			!Number.isInteger(squadPlayerId) ||
			squadPlayerId <= 0 ||
			!Number.isInteger(targetSlot) ||
			targetSlot < 1 ||
			targetSlot > 11
		) {
			return fail(400, { error: 'Invalid player or target slot.' });
		}

		const { data: occupant, error: checkError } = await locals.supabase
			.from('usersSquads')
			.select('id')
			.eq('user_id', user.id)
			.eq('order_index', targetSlot)
			.maybeSingle();

		if (checkError) {
			console.error('[Squad Move Check Failed]', checkError);
			return fail(500, { error: 'Failed to move player.' });
		}

		if (occupant && occupant.id !== squadPlayerId) {
			return fail(400, { error: 'Target slot is already occupied.' });
		}

		const { error: updateError } = await locals.supabase
			.from('usersSquads')
			.update({ order_index: targetSlot })
			.eq('id', squadPlayerId)
			.eq('user_id', user.id);

		if (updateError) {
			console.error('[Squad Move Failed]', updateError);
			return fail(500, { error: 'Failed to move player.' });
		}

		return { success: true };
	}
};
