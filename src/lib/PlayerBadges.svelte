<script lang="ts">
	export interface ClubInfo {
		name: string;
		short_name?: string | null;
		logo_url?: string | null;
	}

	export interface CountryInfo {
		code: string;
		name: string;
	}

	interface Props {
		position?: string | null;
		club?: ClubInfo | null;
		country?: CountryInfo | null;
		showNames?: boolean;
		size?: 'sm' | 'md';
	}

	let {
		position = null,
		club = null,
		country = null,
		showNames = false,
		size = 'sm'
	}: Props = $props();

	let flagFailed = $state(false);
	let clubLogoFailed = $state(false);

	let flagUrl = $derived(country?.code ? `https://flagcdn.com/${country.code}.svg` : null);
	let clubMonogram = $derived(
		club ? (club.short_name?.trim() || club.name.slice(0, 3)).toUpperCase() : ''
	);
</script>

{#if position || club || country}
	<span class="badges size-{size}">
		{#if position}
			<span class="pos-tag">{position}</span>
		{/if}

		{#if club}
			<span class="badge-item" title={club.name}>
				{#if club.logo_url && !clubLogoFailed}
					<img
						src={club.logo_url}
						alt={club.name}
						class="club-icon"
						loading="lazy"
						decoding="async"
						onerror={() => {
							clubLogoFailed = true;
						}}
					/>
				{:else}
					<span class="club-monogram" aria-label={club.name}>{clubMonogram}</span>
				{/if}
				{#if showNames}
					<span class="badge-name">{club.name}</span>
				{/if}
			</span>
		{/if}

		{#if country}
			<span class="badge-item" title={country.name}>
				{#if flagUrl && !flagFailed}
					<img
						src={flagUrl}
						alt={country.name}
						class="flag-icon"
						loading="lazy"
						decoding="async"
						onerror={() => {
							flagFailed = true;
						}}
					/>
				{:else}
					<span class="country-fallback">{country.code.toUpperCase()}</span>
				{/if}
				{#if showNames}
					<span class="badge-name">{country.name}</span>
				{/if}
			</span>
		{/if}
	</span>
{/if}

<style>
	.badges {
		display: inline-flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.35rem;
		vertical-align: middle;
	}

	.badge-item {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
	}

	.pos-tag {
		font-size: 0.65rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		padding: 0.08rem 0.38rem;
		border-radius: 4px;
		border: 1px solid rgba(245, 245, 220, 0.25);
		color: rgba(245, 245, 220, 0.85);
		line-height: 1.3;
	}

	.flag-icon {
		width: 18px;
		height: 12px;
		object-fit: cover;
		border-radius: 2px;
		border: 1px solid rgba(245, 245, 220, 0.2);
		display: block;
	}

	.club-icon {
		width: 16px;
		height: 16px;
		object-fit: contain;
		display: block;
	}

	.club-monogram {
		font-size: 0.6rem;
		font-weight: 800;
		letter-spacing: 0.03em;
		padding: 0.08rem 0.32rem;
		border-radius: 4px;
		background: rgba(245, 245, 220, 0.12);
		border: 1px solid rgba(245, 245, 220, 0.22);
		color: #f5f5dc;
		line-height: 1.3;
	}

	.country-fallback {
		font-size: 0.6rem;
		font-weight: 700;
		color: rgba(245, 245, 220, 0.75);
	}

	.badge-name {
		font-size: 0.78rem;
		color: rgba(245, 245, 220, 0.78);
		font-weight: 500;
	}

	.size-md .flag-icon {
		width: 22px;
		height: 15px;
	}

	.size-md .club-icon {
		width: 20px;
		height: 20px;
	}

	.size-md .pos-tag,
	.size-md .club-monogram {
		font-size: 0.7rem;
		padding: 0.12rem 0.42rem;
	}
</style>
