export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
	// Allows to automatically instantiate createClient with right options
	// instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
	__InternalSupabase: {
		PostgrestVersion: '14.18';
	};
	public: {
		Tables: {
			clubs: {
				Row: {
					created_at: string;
					id: number;
					logo_url: string | null;
					name: string;
					short_name: string | null;
				};
				ComputedFields: never;
				Insert: {
					created_at?: string;
					id?: number;
					logo_url?: string | null;
					name: string;
					short_name?: string | null;
				};
				Update: {
					created_at?: string;
					id?: number;
					logo_url?: string | null;
					name?: string;
					short_name?: string | null;
				};
				Relationships: [];
			};
			countries: {
				Row: {
					code: string;
					created_at: string;
					name: string;
				};
				ComputedFields: never;
				Insert: {
					code: string;
					created_at?: string;
					name: string;
				};
				Update: {
					code?: string;
					created_at?: string;
					name?: string;
				};
				Relationships: [];
			};
			Players: {
				Row: {
					club_id: number | null;
					country_code: string | null;
					created_at: string;
					full_name: string | null;
					id: number;
					image_url: string | null;
					name: string;
					order_index: number;
					position: string | null;
					shirt_number: number | null;
					slug: string;
				};
				ComputedFields: never;
				Insert: {
					club_id?: number | null;
					country_code?: string | null;
					created_at?: string;
					full_name?: string | null;
					id?: number;
					image_url?: string | null;
					name: string;
					order_index?: number;
					position?: string | null;
					shirt_number?: number | null;
					slug: string;
				};
				Update: {
					club_id?: number | null;
					country_code?: string | null;
					created_at?: string;
					full_name?: string | null;
					id?: number;
					image_url?: string | null;
					name?: string;
					order_index?: number;
					position?: string | null;
					shirt_number?: number | null;
					slug?: string;
				};
				Relationships: [
					{
						foreignKeyName: 'Players_club_id_fkey';
						columns: ['club_id'];
						isOneToOne: false;
						referencedRelation: 'clubs';
						referencedColumns: ['id'];
					},
					{
						foreignKeyName: 'Players_country_code_fkey';
						columns: ['country_code'];
						isOneToOne: false;
						referencedRelation: 'countries';
						referencedColumns: ['code'];
					}
				];
			};
			profiles: {
				Row: {
					created_at: string;
					display_name: string | null;
					formation: string;
					id: string;
					is_public: boolean;
					username: string;
				};
				ComputedFields: never;
				Insert: {
					created_at?: string;
					display_name?: string | null;
					formation?: string;
					id: string;
					is_public?: boolean;
					username: string;
				};
				Update: {
					created_at?: string;
					display_name?: string | null;
					formation?: string;
					id?: string;
					is_public?: boolean;
					username?: string;
				};
				Relationships: [];
			};
			usersSquads: {
				Row: {
					created_at: string;
					id: number;
					order_index: number;
					player_id: number;
					user_id: string;
				};
				ComputedFields: never;
				Insert: {
					created_at?: string;
					id?: number;
					order_index?: number;
					player_id: number;
					user_id?: string;
				};
				Update: {
					created_at?: string;
					id?: number;
					order_index?: number;
					player_id?: number;
					user_id?: string;
				};
				Relationships: [
					{
						foreignKeyName: 'usersSquads_player_id_fkey';
						columns: ['player_id'];
						isOneToOne: false;
						referencedRelation: 'Players';
						referencedColumns: ['id'];
					}
				];
			};
		};
		Views: {
			[_ in never]: never;
		};
		Functions: {
			[_ in never]: never;
		};
		Enums: {
			[_ in never]: never;
		};
		CompositeTypes: {
			[_ in never]: never;
		};
	};
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
	DefaultSchemaTableNameOrOptions extends
		| keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
		| { schema: keyof DatabaseWithoutInternals },
	TableName extends (DefaultSchemaTableNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
				DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
		: never) = never
> = DefaultSchemaTableNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
			DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
			Row: infer R;
		}
		? R
		: never
	: DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
		? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
				Row: infer R;
			}
			? R
			: never
		: never;

export type TablesInsert<
	DefaultSchemaTableNameOrOptions extends
		keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
	TableName extends (DefaultSchemaTableNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
		: never) = never
> = DefaultSchemaTableNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
			Insert: infer I;
		}
		? I
		: never
	: DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
		? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
				Insert: infer I;
			}
			? I
			: never
		: never;

export type TablesUpdate<
	DefaultSchemaTableNameOrOptions extends
		keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
	TableName extends (DefaultSchemaTableNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
		: never) = never
> = DefaultSchemaTableNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
			Update: infer U;
		}
		? U
		: never
	: DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
		? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
				Update: infer U;
			}
			? U
			: never
		: never;

export type Enums<
	DefaultSchemaEnumNameOrOptions extends
		keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
	EnumName extends (DefaultSchemaEnumNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
		: never) = never
> = DefaultSchemaEnumNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
	: DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
		? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
		: never;

export type CompositeTypes<
	PublicCompositeTypeNameOrOptions extends
		keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
	CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
		: never) = never
> = PublicCompositeTypeNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
	: PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
		? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
		: never;

export const Constants = {
	public: {
		Enums: {}
	}
} as const;
