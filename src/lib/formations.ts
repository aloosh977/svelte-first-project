export type PlayerPosition = 'GK' | 'DEF' | 'MID' | 'FWD';

export type FormationId =
	| '4-3-3'
	| '4-3-3-attack'
	| '4-4-2-flat'
	| '4-4-2-diamond'
	| '4-2-3-1-wide'
	| '4-2-3-1-narrow'
	| '3-4-3-flat'
	| '3-4-3-diamond'
	| '3-5-2'
	| '5-3-2'
	| '4-1-4-1';

export interface FormationRow {
	role: PlayerPosition;
	labels: string[];
	spread?: 'narrow' | 'normal' | 'wide';
}

export interface FormationDefinition {
	id: FormationId;
	name: string;
	/** Rows ordered from attack (top) down to goalkeeper (bottom). Total slots = 11. */
	rows: FormationRow[];
}

export const FORMATIONS: FormationDefinition[] = [
	{
		id: '4-3-3',
		name: '4-3-3',
		rows: [
			{ role: 'FWD', labels: ['LW', 'ST', 'RW'], spread: 'wide' },
			{ role: 'MID', labels: ['LCM', 'CM', 'RCM'], spread: 'normal' },
			{ role: 'DEF', labels: ['LB', 'LCB', 'RCB', 'RB'], spread: 'wide' },
			{ role: 'GK', labels: ['GK'] }
		]
	},
	{
		id: '4-3-3-attack',
		name: '4-3-3 (Attack)',
		rows: [
			{ role: 'FWD', labels: ['LW', 'ST', 'RW'], spread: 'wide' },
			{ role: 'MID', labels: ['CAM'], spread: 'narrow' },
			{ role: 'MID', labels: ['LCM', 'RCM'], spread: 'normal' },
			{ role: 'DEF', labels: ['LB', 'LCB', 'RCB', 'RB'], spread: 'wide' },
			{ role: 'GK', labels: ['GK'] }
		]
	},
	{
		id: '4-4-2-flat',
		name: '4-4-2 (Flat)',
		rows: [
			{ role: 'FWD', labels: ['LST', 'RST'], spread: 'narrow' },
			{ role: 'MID', labels: ['LM', 'LCM', 'RCM', 'RM'], spread: 'wide' },
			{ role: 'DEF', labels: ['LB', 'LCB', 'RCB', 'RB'], spread: 'wide' },
			{ role: 'GK', labels: ['GK'] }
		]
	},
	{
		id: '4-4-2-diamond',
		name: '4-4-2 (Diamond)',
		rows: [
			{ role: 'FWD', labels: ['LST', 'RST'], spread: 'narrow' },
			{ role: 'MID', labels: ['CAM'], spread: 'narrow' },
			{ role: 'MID', labels: ['LCM', 'RCM'], spread: 'wide' },
			{ role: 'MID', labels: ['CDM'], spread: 'narrow' },
			{ role: 'DEF', labels: ['LB', 'LCB', 'RCB', 'RB'], spread: 'wide' },
			{ role: 'GK', labels: ['GK'] }
		]
	},
	{
		id: '4-2-3-1-wide',
		name: '4-2-3-1 (Wide)',
		rows: [
			{ role: 'FWD', labels: ['ST'] },
			{ role: 'MID', labels: ['LAM', 'CAM', 'RAM'], spread: 'wide' },
			{ role: 'MID', labels: ['LDM', 'RDM'], spread: 'narrow' },
			{ role: 'DEF', labels: ['LB', 'LCB', 'RCB', 'RB'], spread: 'wide' },
			{ role: 'GK', labels: ['GK'] }
		]
	},
	{
		id: '4-2-3-1-narrow',
		name: '4-2-3-1 (Narrow)',
		rows: [
			{ role: 'FWD', labels: ['ST'] },
			{ role: 'MID', labels: ['LAM', 'CAM', 'RAM'], spread: 'narrow' },
			{ role: 'MID', labels: ['LDM', 'RDM'], spread: 'narrow' },
			{ role: 'DEF', labels: ['LB', 'LCB', 'RCB', 'RB'], spread: 'wide' },
			{ role: 'GK', labels: ['GK'] }
		]
	},
	{
		id: '3-4-3-flat',
		name: '3-4-3 (Flat)',
		rows: [
			{ role: 'FWD', labels: ['LW', 'ST', 'RW'], spread: 'wide' },
			{ role: 'MID', labels: ['LM', 'LCM', 'RCM', 'RM'], spread: 'wide' },
			{ role: 'DEF', labels: ['LCB', 'CB', 'RCB'], spread: 'normal' },
			{ role: 'GK', labels: ['GK'] }
		]
	},
	{
		id: '3-4-3-diamond',
		name: '3-4-3 (Diamond)',
		rows: [
			{ role: 'FWD', labels: ['LW', 'ST', 'RW'], spread: 'wide' },
			{ role: 'MID', labels: ['CAM'], spread: 'narrow' },
			{ role: 'MID', labels: ['LCM', 'RCM'], spread: 'wide' },
			{ role: 'MID', labels: ['CDM'], spread: 'narrow' },
			{ role: 'DEF', labels: ['LCB', 'CB', 'RCB'], spread: 'normal' },
			{ role: 'GK', labels: ['GK'] }
		]
	},
	{
		id: '3-5-2',
		name: '3-5-2 (Flat)',
		rows: [
			{ role: 'FWD', labels: ['LST', 'RST'], spread: 'narrow' },
			{ role: 'MID', labels: ['LWB', 'LCM', 'CM', 'RCM', 'RWB'], spread: 'wide' },
			{ role: 'DEF', labels: ['LCB', 'CB', 'RCB'], spread: 'normal' },
			{ role: 'GK', labels: ['GK'] }
		]
	},
	{
		id: '5-3-2',
		name: '5-3-2 (Flat)',
		rows: [
			{ role: 'FWD', labels: ['LST', 'RST'], spread: 'narrow' },
			{ role: 'MID', labels: ['LCM', 'CM', 'RCM'], spread: 'normal' },
			{ role: 'DEF', labels: ['LWB', 'LCB', 'CB', 'RCB', 'RWB'], spread: 'wide' },
			{ role: 'GK', labels: ['GK'] }
		]
	},
	{
		id: '4-1-4-1',
		name: '4-1-4-1',
		rows: [
			{ role: 'FWD', labels: ['ST'] },
			{ role: 'MID', labels: ['LM', 'LCM', 'RCM', 'RM'], spread: 'wide' },
			{ role: 'MID', labels: ['CDM'], spread: 'narrow' },
			{ role: 'DEF', labels: ['LB', 'LCB', 'RCB', 'RB'], spread: 'wide' },
			{ role: 'GK', labels: ['GK'] }
		]
	}
];

const FORMATION_MAP = new Map<string, FormationDefinition>(FORMATIONS.map((f) => [f.id, f]));

export function getFormation(id: string | null | undefined): FormationDefinition {
	return (id && FORMATION_MAP.get(id)) || FORMATIONS[0];
}

export function isValidFormation(id: string): id is FormationId {
	return FORMATION_MAP.has(id);
}
