import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const { data: players, error } = await locals.supabase
		.from('Players')
		.select('name, image_url, position')
		.order('order_index', { ascending: true });

	if (error) {
		console.error('Error fetching players:', error);
		return {
			players: [],
			loadError: 'Unable to load the squad showcase right now. Please try again later.'
		};
	}

	return { players: players || [], loadError: null };
};
