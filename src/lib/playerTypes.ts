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
	name: string;
	image_url: string;
	position: string | null;
	shirt_number: number | null;
	club: ClubInfo | null;
	country: CountryInfo | null;
	order_index?: number;
}

export const PLAYER_META_SELECT =
	'name, image_url, position, shirt_number, club:club_id(name, short_name, logo_url), country:country_code(code, name)';
