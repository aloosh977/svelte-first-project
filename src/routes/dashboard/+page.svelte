<script lang="ts">
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import PitchLineup from '$lib/PitchLineup.svelte';
	import PlayerAvatar from '$lib/PlayerAvatar.svelte';
	import PlayerBadges from '$lib/PlayerBadges.svelte';
	import { FORMATIONS, type PlayerPosition } from '$lib/formations';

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
	let profile = $derived(data.profile);
	let copied = $state(false);
	let searchQuery = $state('');
	let positionFilter = $state<'ALL' | PlayerPosition>('ALL');
	let viewMode = $state<'pitch' | 'list'>('pitch');
	let selectedFormation = $derived(profile?.formation ?? '4-3-3');
	let selectedSlotIndex = $state<number | null>(null);
	let swapFirstId = $state<number>(0);
	let swapSecondId = $state<number>(0);
	let swapFormEl: HTMLFormElement | undefined = $state();
	let moveSquadPlayerId = $state<number>(0);
	let moveTargetSlot = $state<number>(0);
	let moveFormEl: HTMLFormElement | undefined = $state();
	let formationFormEl: HTMLFormElement | undefined = $state();

	let filteredPlayers = $derived.by(() => {
		const query = searchQuery.trim().toLowerCase();
		return availablePlayers.filter((player) => {
			if (positionFilter !== 'ALL' && player.position !== positionFilter) {
				return false;
			}
			if (query) {
				const haystack = [
					player.name,
					player.full_name,
					player.club?.name,
					player.club?.short_name,
					player.country?.name,
					player.country?.code
				]
					.filter(Boolean)
					.join(' ')
					.toLowerCase();
				if (!haystack.includes(query)) return false;
			}
			return true;
		});
	});
	let userSquad = $derived([...data.userSquad]);
	let pitchPlayers = $derived(
		userSquad.map((item) => ({ ...item.player, order_index: item.order_index }))
	);
	let squadPlayerIds = $derived(new Set(userSquad.map((item) => item.player.id)));
	let isSquadFull = $derived(userSquad.length >= 11);
	let errorMessage = $derived(form?.error ?? data.loadError);

	function getNextOpenSlot(): number {
		const used = new Set(userSquad.map((item) => item.order_index));
		for (let slot = 1; slot <= 11; slot++) {
			if (!used.has(slot)) return slot;
		}
		return 11;
	}

	async function handleSlotClick(slotIndex: number) {
		const targetSlot = slotIndex + 1;
		if (selectedSlotIndex === null) {
			selectedSlotIndex = slotIndex;
			return;
		}
		if (selectedSlotIndex === slotIndex) {
			selectedSlotIndex = null;
			return;
		}
		const firstSlot = selectedSlotIndex + 1;
		const first = userSquad.find((item) => item.order_index === firstSlot);
		const second = userSquad.find((item) => item.order_index === targetSlot);
		selectedSlotIndex = null;
		if (!first) return;

		if (second) {
			swapFirstId = first.id;
			swapSecondId = second.id;
			await tick();
			swapFormEl?.requestSubmit();
		} else {
			moveSquadPlayerId = first.id;
			moveTargetSlot = targetSlot;
			await tick();
			moveFormEl?.requestSubmit();
		}
	}
	function copyShareLink() {
		if (!profile) return;
		const url = `${window.location.origin}${resolve('/squad/[username]', { username: profile.username })}`;
		navigator.clipboard.writeText(url);
		copied = true;
		setTimeout(() => {
			copied = false;
		}, 2000);
	}
</script>

<svelte:head>
	<title>Your Squad</title>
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

	{#if profile}
		<section class="panel profile-panel">
			<div class="profile-top">
				<div>
					<h2>Shareable Showcase</h2>
					<p class="section-desc profile-desc">
						Customize your public URL and share your starting XI.
					</p>
				</div>
				<div class="share-actions">
					<a
						href={resolve('/squad/[username]', { username: profile.username })}
						class="action-btn share-link"
					>
						View My Showcase ↗
					</a>
					<button type="button" class="action-btn add" onclick={copyShareLink}>
						{copied ? 'Copied!' : 'Copy Share Link'}
					</button>
				</div>
			</div>

			{#if form?.profileError}
				<div class="error-banner" role="alert">{form.profileError}</div>
			{:else if form?.profileSaved}
				<div class="success-banner" role="status">Profile settings saved.</div>
			{/if}

			<form method="POST" action="?/updateProfile" class="profile-form" use:enhance>
				<label class="profile-field">
					<span>Username</span>
					<input
						type="text"
						name="username"
						value={profile.username}
						pattern={'[a-z0-9_-]{3,30}'}
						required
					/>
				</label>
				<label class="profile-field">
					<span>Display Name</span>
					<input
						type="text"
						name="displayName"
						value={profile.display_name ?? ''}
						placeholder="e.g. Ali Suleiman"
						maxlength="50"
					/>
				</label>
				<label class="profile-toggle">
					<input type="checkbox" name="isPublic" checked={profile.is_public} />
					<span>Public showcase</span>
				</label>
				<button type="submit" class="action-btn add save-profile-btn">Save Profile</button>
			</form>
		</section>
	{/if}

	<main class="dashboard-grid">
		<!-- Section 1: User's Current Squad -->
		<section class="panel">
			<div class="squad-header">
				<div>
					<h2>Your Active Squad ({userSquad.length}/11)</h2>
					<p class="section-desc">
						{viewMode === 'pitch'
							? 'Tap two players on the pitch to swap their positions.'
							: 'Manage your squad order or remove players.'}
					</p>
				</div>
				<div class="view-toggle" role="group" aria-label="Squad view mode">
					<button
						type="button"
						class="toggle-btn"
						class:active={viewMode === 'pitch'}
						onclick={() => (viewMode = 'pitch')}
					>
						Pitch
					</button>
					<button
						type="button"
						class="toggle-btn"
						class:active={viewMode === 'list'}
						onclick={() => (viewMode = 'list')}
					>
						List
					</button>
				</div>
			</div>

			{#if profile}
				<form
					bind:this={formationFormEl}
					method="POST"
					action="?/updateFormation"
					class="formation-bar"
					use:enhance={() => {
						return async ({ update }) => {
							await update({ reset: false });
						};
					}}
				>
					<label class="formation-label">
						<span>Formation</span>
						<select
							name="formation"
							value={selectedFormation}
							onchange={(e) => {
								selectedFormation = e.currentTarget.value;
								formationFormEl?.requestSubmit();
							}}
						>
							{#each FORMATIONS as f (f.id)}
								<option value={f.id}>{f.name}</option>
							{/each}
						</select>
					</label>
					{#if selectedSlotIndex !== null}
						<span class="swap-hint">Tap another player to swap, or an open slot to move</span>
					{/if}
				</form>
			{/if}

			<form
				bind:this={swapFormEl}
				method="POST"
				action="?/swap"
				class="hidden-swap-form"
				use:enhance={() => {
					const previous = [...userSquad];
					const firstItem = userSquad.find((i) => i.id === swapFirstId);
					const secondItem = userSquad.find((i) => i.id === swapSecondId);
					if (firstItem && secondItem) {
						const firstOrder = firstItem.order_index;
						const secondOrder = secondItem.order_index;
						userSquad = userSquad
							.map((item) => {
								if (item.id === firstItem.id) return { ...item, order_index: secondOrder };
								if (item.id === secondItem.id) return { ...item, order_index: firstOrder };
								return item;
							})
							.sort((a, b) => a.order_index - b.order_index);
					}
					return async ({ result, update }) => {
						if (result.type === 'failure' || result.type === 'error') {
							userSquad = previous;
						}
						await update();
					};
				}}
			>
				<input type="hidden" name="firstId" value={swapFirstId} />
				<input type="hidden" name="secondId" value={swapSecondId} />
			</form>

			<form
				bind:this={moveFormEl}
				method="POST"
				action="?/moveSlot"
				class="hidden-swap-form"
				use:enhance={() => {
					const previous = [...userSquad];
					userSquad = userSquad
						.map((item) =>
							item.id === moveSquadPlayerId ? { ...item, order_index: moveTargetSlot } : item
						)
						.sort((a, b) => a.order_index - b.order_index);
					return async ({ result, update }) => {
						if (result.type === 'failure' || result.type === 'error') {
							userSquad = previous;
						}
						await update();
					};
				}}
			>
				<input type="hidden" name="squadPlayerId" value={moveSquadPlayerId} />
				<input type="hidden" name="targetSlot" value={moveTargetSlot} />
			</form>

			{#if viewMode === 'pitch'}
				<PitchLineup
					players={pitchPlayers}
					formationId={selectedFormation}
					interactive={true}
					selectedIndex={selectedSlotIndex}
					onSlotClick={handleSlotClick}
				/>
			{:else}
				<div class="squad-list">
					{#each userSquad as item (item.id)}
						<div class="squad-item">
							<span class="index">{String(item.order_index).padStart(2, '0')}</span>
							<div class="squad-thumb">
								<PlayerAvatar
									src={item.player.image_url}
									alt={item.player.name}
									name={item.player.full_name || item.player.name}
									shape="rounded"
								/>
							</div>
							<span class="name">
								{item.player.name}
								{#if item.player.shirt_number}
									<span class="shirt-num">#{item.player.shirt_number}</span>
								{/if}
								<PlayerBadges club={item.player.club} country={item.player.country} />
							</span>
							{#if item.player.position}
								<span class="pos-pill">{item.player.position}</span>
							{/if}
							<form
								method="POST"
								action="?/remove"
								use:enhance={() => {
									// 1. OPTIMISTIC UPDATE: Update local state immediately here before waiting for server
									const removedIndex = userSquad.findIndex((squadItem) => squadItem.id === item.id);
									const tempItem = item;
									userSquad = userSquad.filter((squadItem) => squadItem.id !== item.id);

									return async ({ result, update }) => {
										if (result.type === 'failure' || result.type === 'error') {
											// 2. ROLLBACK: If server failed, restore the item at its original position
											userSquad = [
												...userSquad.slice(0, removedIndex),
												tempItem,
												...userSquad.slice(removedIndex)
											];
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
							<div class="empty-state">
								Your squad is empty. Add players from the catalog below!
							</div>
						{/if}
					{/each}
				</div>
			{/if}
		</section>

		<!-- Section 2: Global Player Catalog -->
		<section class="panel">
			<h2>Available Players</h2>
			<p class="section-desc">Click add to include players in your personal rotation.</p>

			<div class="search-bar">
				<input
					type="search"
					bind:value={searchQuery}
					placeholder="Search by name, club, or nationality..."
					aria-label="Search available players"
					class="search-input"
				/>
				<div class="pos-filters" role="group" aria-label="Filter by position">
					{#each ['ALL', 'GK', 'DEF', 'MID', 'FWD'] as pos (pos)}
						<button
							type="button"
							class="pos-filter-btn"
							class:active={positionFilter === pos}
							onclick={() => (positionFilter = pos as 'ALL' | PlayerPosition)}
						>
							{pos}
						</button>
					{/each}
				</div>
			</div>

			<div class="catalog-grid">
				{#each filteredPlayers as player (player.id)}
					{@const inSquad = squadPlayerIds.has(player.id)}
					<div class="catalog-card">
						<div class="catalog-thumb">
							<PlayerAvatar
								src={player.image_url}
								alt={player.name}
								name={player.full_name || player.name}
								shape="fill"
								fallbackSize="md"
							/>
						</div>
						<div class="catalog-info">
							<span class="catalog-name">
								{player.name}
								{#if player.shirt_number}
									<span class="shirt-num">#{player.shirt_number}</span>
								{/if}
							</span>
							<PlayerBadges
								position={player.position}
								club={player.club}
								country={player.country}
							/>
							<form
								method="POST"
								action="?/add"
								use:enhance={({ cancel }) => {
									if (inSquad || isSquadFull) {
										cancel();
										return;
									}
									// 1. OPTIMISTIC UPDATE: Update local state immediately using the first open slot (1..11)
									let newPlayer = {
										id: Date.now(),
										order_index: getNextOpenSlot(),
										player: player
									};
									userSquad = [...userSquad, newPlayer].sort(
										(a, b) => a.order_index - b.order_index
									);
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
				{:else}
					<div class="empty-state">
						{searchQuery.trim()
							? `No players found matching "${searchQuery.trim()}".`
							: 'No players available.'}
					</div>
				{/each}
			</div>
		</section>
	</main>
</div>

<style>
	.dashboard-wrapper {
		min-height: 100svh;
		color: #f5f5dc;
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
		border-bottom: 1px solid rgba(245, 245, 220, 0.12);
		padding-bottom: 1.5rem;
	}

	.back-link {
		font-size: 0.85rem;
		color: rgba(245, 245, 220, 0.65);
		text-decoration: none;
		display: inline-block;
		margin-bottom: 0.5rem;
		transition: color 0.2s ease;
	}

	.back-link:hover {
		color: #f5f5dc;
	}

	.dashboard-header h1 {
		font-size: 2rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.signout-btn {
		background: rgba(20, 38, 38, 0.55);
		backdrop-filter: blur(8px);
		border: 1px solid rgba(245, 245, 220, 0.2);
		color: #f5f5dc;
		padding: 0.5rem 1rem;
		border-radius: 8px;
		font-size: 0.9rem;
		cursor: pointer;
		transition: background 0.2s ease;
	}

	.signout-btn:hover {
		background: rgba(245, 245, 220, 0.1);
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

	.success-banner {
		background: rgba(94, 234, 212, 0.1);
		border: 1px solid rgba(94, 234, 212, 0.3);
		color: #5eead4;
		padding: 0.75rem 1rem;
		border-radius: 8px;
		font-size: 0.9rem;
		margin-bottom: 1rem;
	}

	.profile-panel {
		margin-bottom: 2rem;
	}

	.profile-top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		margin-bottom: 1.25rem;
	}

	.profile-desc {
		margin-bottom: 0;
	}

	.share-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		align-items: center;
	}

	.share-link {
		text-decoration: none;
	}

	.profile-form {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: flex-end;
	}

	.profile-field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		flex: 1 1 180px;
	}

	.profile-field span {
		font-size: 0.8rem;
		color: rgba(245, 245, 220, 0.7);
	}

	.profile-field input {
		background: rgba(20, 38, 38, 0.55);
		border: 1px solid rgba(245, 245, 220, 0.16);
		border-radius: 8px;
		padding: 0.5rem 0.75rem;
		color: #f5f5dc;
		font-size: 0.9rem;
		outline: none;
		box-shadow: none;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}

	.profile-field input:focus {
		border-color: rgba(245, 245, 220, 0.65);
		box-shadow: 0 0 0 2px rgba(245, 245, 220, 0.15);
	}

	.profile-toggle {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.9rem;
		padding: 0.55rem 0;
		cursor: pointer;
	}

	.profile-toggle input[type='checkbox'] {
		width: 1rem;
		height: 1rem;
		border-radius: 4px;
		background-color: rgba(20, 38, 38, 0.65);
		border: 1px solid rgba(245, 245, 220, 0.3);
		color: #f5f5dc;
		accent-color: #f5f5dc;
		cursor: pointer;
	}

	.profile-toggle input[type='checkbox']:checked {
		background-color: #294343;
		border-color: #f5f5dc;
	}

	.profile-toggle input[type='checkbox']:focus {
		outline: none;
		box-shadow: 0 0 0 2px rgba(245, 245, 220, 0.2);
	}

	.save-profile-btn {
		padding: 0.55rem 1rem;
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
		background: rgba(20, 38, 38, 0.65);
		backdrop-filter: blur(12px);
		border: 1px solid rgba(245, 245, 220, 0.1);
		border-radius: 16px;
		padding: 2rem;
	}

	.panel h2 {
		font-size: 1.25rem;
		font-weight: 600;
		margin-bottom: 0.25rem;
	}

	.section-desc {
		color: rgba(245, 245, 220, 0.65);
		font-size: 0.9rem;
		margin-bottom: 1.5rem;
	}

	.squad-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
		margin-bottom: 0.75rem;
	}

	.squad-header .section-desc {
		margin-bottom: 0;
	}

	.view-toggle {
		display: inline-flex;
		border: 1px solid rgba(245, 245, 220, 0.2);
		border-radius: 8px;
		overflow: hidden;
	}

	.toggle-btn {
		background: transparent;
		border: none;
		color: rgba(245, 245, 220, 0.7);
		padding: 0.35rem 0.75rem;
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.15s ease;
	}

	.toggle-btn.active {
		background: #f5f5dc;
		color: #1a2e2e;
		font-weight: 600;
	}

	.formation-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 1rem;
	}

	.formation-label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.85rem;
		color: rgba(245, 245, 220, 0.75);
	}

	.formation-label select {
		background: rgba(20, 38, 38, 0.75);
		border: 1px solid rgba(245, 245, 220, 0.2);
		border-radius: 8px;
		padding: 0.35rem 2rem 0.35rem 0.75rem;
		color: #f5f5dc;
		font-size: 0.85rem;
		outline: none;
	}

	.formation-label select:focus {
		border-color: rgba(245, 245, 220, 0.65);
		box-shadow: 0 0 0 2px rgba(245, 245, 220, 0.15);
	}

	.swap-hint {
		font-size: 0.8rem;
		color: #5eead4;
	}

	.hidden-swap-form {
		display: none;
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
		background: rgba(20, 38, 38, 0.55);
		padding: 0.75rem 1rem;
		border-radius: 8px;
		border: 1px solid rgba(245, 245, 220, 0.08);
	}

	.squad-thumb {
		width: 40px;
		height: 40px;
		flex-shrink: 0;
		border-radius: 6px;
		overflow: hidden;
	}

	.index {
		font-family: monospace;
		color: rgba(245, 245, 220, 0.55);
		font-size: 0.9rem;
	}

	.name {
		flex: 1;
		font-weight: 500;
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.shirt-num {
		font-size: 0.72rem;
		font-variant-numeric: tabular-nums;
		color: rgba(245, 245, 220, 0.55);
		font-weight: 600;
	}

	.catalog-name {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.35rem;
	}

	.pos-pill {
		font-size: 0.7rem;
		font-weight: 600;
		padding: 0.15rem 0.45rem;
		border-radius: 999px;
		border: 1px solid rgba(245, 245, 220, 0.2);
		color: rgba(245, 245, 220, 0.75);
	}

	.search-bar {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-bottom: 1.25rem;
	}

	.pos-filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.pos-filter-btn {
		background: transparent;
		border: 1px solid rgba(245, 245, 220, 0.18);
		color: rgba(245, 245, 220, 0.7);
		padding: 0.25rem 0.65rem;
		border-radius: 999px;
		font-size: 0.75rem;
		cursor: pointer;
		transition: all 0.15s ease;
	}

	.pos-filter-btn.active {
		background: #f5f5dc;
		color: #1a2e2e;
		border-color: #f5f5dc;
		font-weight: 600;
	}

	.search-input {
		width: 100%;
		background: rgba(20, 38, 38, 0.55);
		border: 1px solid rgba(245, 245, 220, 0.16);
		border-radius: 8px;
		padding: 0.6rem 0.9rem;
		color: #f5f5dc;
		font-size: 0.9rem;
		outline: none;
		box-shadow: none;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}

	.search-input::placeholder {
		color: rgba(245, 245, 220, 0.45);
	}

	.search-input:focus {
		border-color: rgba(245, 245, 220, 0.65);
		box-shadow: 0 0 0 2px rgba(245, 245, 220, 0.15);
	}

	.catalog-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 1rem;
	}

	.catalog-card {
		background: rgba(20, 38, 38, 0.55);
		border: 1px solid rgba(245, 245, 220, 0.08);
		border-radius: 10px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.catalog-thumb {
		width: 100%;
		aspect-ratio: 1/1;
		overflow: hidden;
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
		border: 1px solid rgba(245, 245, 220, 0.2);
		color: #f5f5dc;
		padding: 0.35rem 0.75rem;
		border-radius: 6px;
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.action-btn:focus-visible,
	.signout-btn:focus-visible,
	.back-link:focus-visible {
		outline: 2px solid rgba(245, 245, 220, 0.65);
		outline-offset: 2px;
	}

	.action-btn:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	.action-btn.add:hover:not(:disabled) {
		background: #f5f5dc;
		color: #1a2e2e;
	}

	.action-btn.remove:hover {
		background: rgba(239, 68, 68, 0.2);
		border-color: rgba(239, 68, 68, 0.4);
		color: #f87171;
	}

	.empty-state {
		grid-column: 1 / -1;
		text-align: center;
		padding: 3rem 1rem;
		color: rgba(245, 245, 220, 0.65);
		font-size: 0.9rem;
	}
</style>
