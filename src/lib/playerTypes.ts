export interface ClubInfo {
	name: string;
	short_name: string | null;
	logo_url: string | null;
}

export interface CountryInfo {
	code: string;
	name: string;
}

export interface PlayerWithMeta {
	slug?: string;
	name: string;
	full_name?: string | null;
	image_url: string | null;
	position: string | null;
	shirt_number: number | null;
	club: ClubInfo | null;
	country: CountryInfo | null;
	order_index?: number;
}

export const PLAYER_META_SELECT =
	'slug, name, full_name, image_url, position, shirt_number, club:club_id(name, short_name, logo_url), country:country_code(code, name)';

export function getPlayerInitials(name: string): string {
	const parts = name.replace(/\./g, '').trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return '?';
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
