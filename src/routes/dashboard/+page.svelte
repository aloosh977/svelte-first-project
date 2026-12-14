<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	//
	let { data, form } = $props();

	// Mock state for demonstration until database is connected
	// let userSquad = $state([
	// 	{
	// 		id: 1,
	// 		name: 'Courtois',
	// 		image_url:
	// 			'https://assets.realmadrid.com/is/image/realmadrid/COURTOIS_CARITA_1500X2000?$Desktop$&fit=wrap&wid=288&hei=384'
	// 	},
	// 	{
	// 		id: 2,
	// 		name: 'Bellingham',
	// 		image_url:
	// 			'https://assets.realmadrid.com/is/image/realmadrid/BELLINGHAM_CARITA_1500X2000?$Desktop$&fit=wrap&wid=288&hei=384'
	// 	}
	// ]);

	// let availablePlayers = $state([
	// 	{
	// 		id: 1,
	// 		name: 'Courtois',
	// 		image_url:
	// 			'https://assets.realmadrid.com/is/image/realmadrid/COURTOIS_CARITA_1500X2000?$Desktop$&fit=wrap&wid=288&hei=384'
	// 	},
	// 	{
	// 		id: 2,
	// 		name: 'Bellingham',
	// 		image_url:
	// 			'https://assets.realmadrid.com/is/image/realmadrid/BELLINGHAM_CARITA_1500X2000?$Desktop$&fit=wrap&wid=288&hei=384'
	// 	},
	// 	{
	// 		id: 3,
	// 		name: 'Cucurella',
	// 		image_url:
	// 			'https://assets.realmadrid.com/is/image/realmadrid/CUCURELLA_CARITA_1500X2000?$Desktop$&fit=wrap&wid=288&hei=384'
	// 	}
	// ]);

	// real data passed from +page.server.ts
	let availablePlayers = $derived(data.availablePlayers);
	let userSquad = $derived([...data.userSquad]);
	let squadPlayerIds = $derived(new Set(userSquad.map((item) => item.player.id)));
	let isSquadFull = $derived(userSquad.length >= 11);
	let errorMessage = $derived(form?.error ?? data.loadError);
</script>

<svelte:head>
	<title>Your Squade</title>
</svelte:head>

<div class="dashboard-wrapper">
	<header class="dashboard-header">
		<div class="header-left">
			<a href={resolve('/')} class="back-link">← View Public Showcase</a>
			<h1>Manage Your Squad</h1>
		</div>
		<div class="header-right">
			<form action={resolve('/signout')} method="POST">
				<button type="submit" class="signout-btn">Sign Out</button>
			</form>
		</div>
	</header>

	{#if errorMessage}
		<div class="error-banner" role="alert">{errorMessage}</div>
	{/if}

	<main class="dashboard-grid">
		<!-- Section 1: User's Current Squad -->
		<section class="panel">
			<h2>Your Active Squad ({userSquad.length}/11)</h2>
			<p class="section-desc">These players will appear in your custom pinned scroll showcase.</p>

			<div class="squad-list">
				{#each userSquad as item, index (item.id)}
					<div class="squad-item">
						<span class="index">{String(index + 1).padStart(2, '0')}</span>
						<img src={item.player.image_url} alt={item.player.name} decoding="async" />
						<span class="name">{item.player.name}</span>
						<form
							method="POST"
							action="?/remove"
							use:enhance={() => {
								// 1. OPTIMISTIC UPDATE: Update local state immediately here before waiting for server
								const tempItem = item;
								userSquad = userSquad.filter((squadItem) => squadItem.id !== item.id);

								return async ({ result, update }) => {
									if (result.type === 'failure' || result.type === 'error') {
										// 2. ROLLBACK: If server failed, undo the local state change!
										userSquad.push(tempItem);
									}
									await update();
								};
							}}
						>
							<input type="hidden" value={item.id} name="squadPlayerId" />
							<button class="action-btn remove" type="submit">Remove</button>
						</form>
					</div>
				{:else}
					{#if !data.loadError}
						<div class="empty-state">Your squad is empty. Add players from the catalog below!</div>
					{/if}
				{/each}
			</div>
		</section>

		<!-- Section 2: Global Player Catalog -->
		<section class="panel">
			<h2>Available Players</h2>
			<p class="section-desc">Click add to include players in your personal rotation.</p>

			<div class="catalog-grid">
				{#each availablePlayers as player (player.id)}
					{@const inSquad = squadPlayerIds.has(player.id)}
					<div class="catalog-card">
						<img src={player.image_url} alt={player.name} loading="lazy" decoding="async" />
						<div class="catalog-info">
							<span>{player.name}</span>
							<form
								method="POST"
								action="?/add"
								use:enhance={({ cancel }) => {
									if (inSquad || isSquadFull) {
										cancel();
										return;
									}
									// 1. OPTIMISTIC UPDATE: Update local state immediately here before waiting for server
									let newPlayer = { id: Date.now(), order_index: 11, player: player };
									userSquad.push(newPlayer);
									return async ({ result, update }) => {
										if (result.type === 'failure' || result.type === 'error') {
											// 2. ROLLBACK: If server failed (e.g. squad full), undo the local state change!
											userSquad = userSquad.filter((item) => item.id !== newPlayer.id);
										}
										await update();
									};
								}}
							>
								<input type="hidden" value={player.id} name="playerId" />
								<button class="action-btn add" type="submit" disabled={inSquad || isSquadFull}>
									{inSquad ? 'In Squad' : isSquadFull ? 'Squad Full' : 'Add +'}
								</button>
							</form>
						</div>
					</div>
				{/each}
			</div>
		</section>
	</main>
</div>

<style>
	.dashboard-wrapper {
		min-height: 100svh;
		background-color: var(--bg, #17141f);
		color: var(--ink, #f5f3f7);
		padding: 3rem 2rem;
		font-family:
			system-ui,
			-apple-system,
			sans-serif;
		max-width: 1400px;
		margin: 0 auto;
	}

	.dashboard-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 3rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
		padding-bottom: 1.5rem;
	}

	.back-link {
		font-size: 0.85rem;
		color: var(--muted, #6f6a82);
		text-decoration: none;
		display: inline-block;
		margin-bottom: 0.5rem;
		transition: color 0.2s ease;
	}

	.back-link:hover {
		color: var(--ink, #f5f3f7);
	}

	.dashboard-header h1 {
		font-size: 2rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.signout-btn {
		background: transparent;
		border: 1px solid rgba(255, 255, 255, 0.15);
		color: var(--ink);
		padding: 0.5rem 1rem;
		border-radius: 8px;
		font-size: 0.9rem;
		cursor: pointer;
		transition: background 0.2s ease;
	}

	.signout-btn:hover {
		background: rgba(255, 255, 255, 0.05);
	}

	.error-banner {
		background: rgba(239, 68, 68, 0.1);
		border: 1px solid rgba(239, 68, 68, 0.3);
		color: #f87171;
		padding: 0.75rem 1rem;
		border-radius: 8px;
		font-size: 0.9rem;
		margin-bottom: 1.5rem;
	}

	.dashboard-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 3rem;
	}

	@media (max-width: 900px) {
		.error-banner {
			background: rgba(239, 68, 68, 0.1);
			border: 1px solid rgba(239, 68, 68, 0.3);
			color: #f87171;
			padding: 0.75rem 1rem;
			border-radius: 8px;
			font-size: 0.9rem;
			margin-bottom: 1.5rem;
		}

		.dashboard-grid {
			grid-template-columns: 1fr;
		}
	}

	.panel {
		background: rgba(255, 255, 255, 0.02);
		border: 1px solid rgba(255, 255, 255, 0.06);
		border-radius: 16px;
		padding: 2rem;
	}

	.panel h2 {
		font-size: 1.25rem;
		font-weight: 600;
		margin-bottom: 0.25rem;
	}

	.section-desc {
		color: var(--muted, #6f6a82);
		font-size: 0.9rem;
		margin-bottom: 1.5rem;
	}

	.squad-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.squad-item {
		display: flex;
		align-items: center;
		gap: 1rem;
		background: rgba(0, 0, 0, 0.2);
		padding: 0.75rem 1rem;
		border-radius: 8px;
		border: 1px solid rgba(255, 255, 255, 0.04);
	}

	.squad-item img {
		width: 40px;
		height: 40px;
		object-fit: cover;
		border-radius: 6px;
	}

	.index {
		font-family: monospace;
		color: var(--muted);
		font-size: 0.9rem;
	}

	.name {
		flex: 1;
		font-weight: 500;
	}

	.catalog-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 1rem;
	}

	.catalog-card {
		background: rgba(0, 0, 0, 0.2);
		border: 1px solid rgba(255, 255, 255, 0.04);
		border-radius: 10px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.catalog-card img {
		width: 100%;
		aspect-ratio: 1/1;
		object-fit: cover;
	}

	.catalog-info {
		padding: 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		font-size: 0.85rem;
		font-weight: 500;
	}

	.action-btn {
		background: transparent;
		border: 1px solid rgba(255, 255, 255, 0.1);
		color: var(--ink);
		padding: 0.35rem 0.75rem;
		border-radius: 6px;
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.action-btn:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	.action-btn.add:hover:not(:disabled) {
		background: var(--ink);
		color: var(--bg);
	}

	.action-btn.remove:hover {
		background: rgba(239, 68, 68, 0.2);
		border-color: rgba(239, 68, 68, 0.4);
		color: #f87171;
	}

	.empty-state {
		text-align: center;
		padding: 3rem 1rem;
		color: var(--muted);
		font-size: 0.9rem;
	}
</style>
