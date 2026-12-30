<script lang="ts">
	import { getFormation, type FormationRow } from '$lib/formations';
	import PlayerAvatar from '$lib/PlayerAvatar.svelte';
	import type { ClubInfo, CountryInfo } from '$lib/playerTypes';

	export interface PitchPlayer {
		id?: number;
		name: string;
		full_name?: string | null;
		image_url: string | null;
		position?: string | null;
		club?: ClubInfo | null;
		country?: CountryInfo | null;
		shirt_number?: number | null;
		order_index?: number;
	}

	interface Props {
		players: PitchPlayer[];
		formationId?: string | null;
		interactive?: boolean;
		selectedIndex?: number | null;
		onSlotClick?: (slotIndex: number) => void;
	}

	let {
		players,
		formationId = '4-3-3',
		interactive = false,
		selectedIndex = null,
		onSlotClick
	}: Props = $props();

	let formation = $derived(getFormation(formationId));

	interface RenderedRow {
		row: FormationRow;
		slots: Array<{ slotIndex: number; label: string; player: PitchPlayer | null }>;
	}

	/**
	 * Map players into fixed slots 1..11 using order_index (falling back to array index + 1).
	 * Rows are ordered from Goalkeeper (slot 1) at the bottom up to Forwards (top).
	 */
	let slotMap = $derived.by(() => {
		const map: Record<number, PitchPlayer> = {};
		players.forEach((player, index) => {
			const slot =
				player.order_index && player.order_index >= 1 && player.order_index <= 11
					? player.order_index
					: index + 1;
			if (!(slot in map)) {
				map[slot] = player;
			}
		});
		return map;
	});

	let renderedRows = $derived.by<RenderedRow[]>(() => {
		const bottomUp = [...formation.rows].reverse();
		let cursor = 0;
		const mappedBottomUp = bottomUp.map((row) => {
			const slots = row.labels.map((label) => {
				const slotIndex = cursor;
				cursor += 1;
				return {
					slotIndex,
					label,
					player: slotMap[slotIndex + 1] ?? null
				};
			});
			return { row, slots };
		});
		return mappedBottomUp.reverse();
	});
</script>

<div class="pitch-shell" aria-label="Team formation {formation.name}">
	<div class="pitch-header">
		<span class="formation-badge">{formation.name}</span>
		<span class="squad-count">{Math.min(players.length, 11)} / 11</span>
	</div>

	<div class="pitch">
		<!-- Pitch markings -->
		<div class="pitch-lines" aria-hidden="true">
			<div class="penalty-box top"></div>
			<div class="goal-box top"></div>
			<div class="halfway-line"></div>
			<div class="center-circle"></div>
			<div class="center-dot"></div>
			<div class="penalty-box bottom"></div>
			<div class="goal-box bottom"></div>
		</div>

		<!-- Formation rows (FWD top -> GK bottom) -->
		<div class="rows">
			{#each renderedRows as { row, slots }, rowIdx (rowIdx)}
				<div class="pitch-row spread-{row.spread ?? 'normal'}" style:--cols={slots.length}>
					{#each slots as slot (slot.slotIndex)}
						{@const isSelected = interactive && selectedIndex === slot.slotIndex}
						{@const hasPlayer = slot.player !== null}
						{#if interactive && hasPlayer}
							<button
								type="button"
								class="player-node interactive"
								class:selected={isSelected}
								onclick={() => onSlotClick?.(slot.slotIndex)}
								aria-pressed={isSelected}
								title="Click to swap {slot.player?.name}"
							>
								<div class="avatar-wrap">
									<PlayerAvatar
										src={slot.player?.image_url}
										alt={slot.player?.name ?? ''}
										name={slot.player?.full_name || slot.player?.name || ''}
										shape="circle"
									/>
									{#if slot.player?.country?.code}
										<img
											src={`https://flagcdn.com/${slot.player.country.code}.svg`}
											alt={slot.player.country.name}
											title={slot.player.country.name}
											class="flag-dot"
											loading="lazy"
											decoding="async"
											onerror={(event) => {
												(event.currentTarget as HTMLImageElement).style.display = 'none';
											}}
										/>
									{/if}
									{#if slot.player?.shirt_number}
										<span class="shirt-badge">{slot.player.shirt_number}</span>
									{/if}
									<span class="role-tag">{slot.label}</span>
								</div>
								<span class="player-name">{slot.player?.name}</span>
								{#if slot.player?.position && slot.player.position !== row.role}
									<span class="pos-mismatch">{slot.player.position}</span>
								{/if}
							</button>
						{:else if hasPlayer}
							<div class="player-node">
								<div class="avatar-wrap">
									<PlayerAvatar
										src={slot.player?.image_url}
										alt={slot.player?.name ?? ''}
										name={slot.player?.full_name || slot.player?.name || ''}
										shape="circle"
									/>
									{#if slot.player?.country?.code}
										<img
											src={`https://flagcdn.com/${slot.player.country.code}.svg`}
											alt={slot.player.country.name}
											title={slot.player.country.name}
											class="flag-dot"
											loading="lazy"
											decoding="async"
											onerror={(event) => {
												(event.currentTarget as HTMLImageElement).style.display = 'none';
											}}
										/>
									{/if}
									{#if slot.player?.shirt_number}
										<span class="shirt-badge">{slot.player.shirt_number}</span>
									{/if}
									<span class="role-tag">{slot.label}</span>
								</div>
								<span class="player-name">{slot.player?.name}</span>
							</div>
						{:else if interactive && selectedIndex !== null}
							<button
								type="button"
								class="player-node empty interactive-empty"
								onclick={() => onSlotClick?.(slot.slotIndex)}
								title="Move player to {slot.label}"
							>
								<div class="empty-circle">{slot.label}</div>
								<span class="empty-label">Move here</span>
							</button>
						{:else}
							<div class="player-node empty">
								<div class="empty-circle">{slot.label}</div>
								<span class="empty-label">Open</span>
							</div>
						{/if}
					{/each}
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.pitch-shell {
		width: 100%;
	}

	.pitch-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.75rem;
	}

	.formation-badge {
		font-size: 0.8rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #f5f5dc;
		background: rgba(245, 245, 220, 0.1);
		border: 1px solid rgba(245, 245, 220, 0.2);
		padding: 0.25rem 0.65rem;
		border-radius: 999px;
	}

	.squad-count {
		font-size: 0.8rem;
		font-variant-numeric: tabular-nums;
		color: rgba(245, 245, 220, 0.65);
	}

	.pitch {
		position: relative;
		width: 100%;
		min-height: 520px;
		border-radius: 14px;
		background: linear-gradient(180deg, rgba(20, 38, 38, 0.92) 0%, rgba(28, 52, 52, 0.92) 100%);
		border: 1.5px solid rgba(245, 245, 220, 0.22);
		padding: 1.25rem 0.75rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		overflow: hidden;
	}

	.pitch-lines {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.halfway-line {
		position: absolute;
		top: 50%;
		left: 0;
		right: 0;
		height: 1px;
		background: rgba(245, 245, 220, 0.14);
	}

	.center-circle {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 96px;
		height: 96px;
		transform: translate(-50%, -50%);
		border-radius: 50%;
		border: 1px solid rgba(245, 245, 220, 0.14);
	}

	.center-dot {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 6px;
		height: 6px;
		transform: translate(-50%, -50%);
		border-radius: 50%;
		background: rgba(245, 245, 220, 0.2);
	}

	.penalty-box {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		width: 52%;
		height: 14%;
		border: 1px solid rgba(245, 245, 220, 0.14);
	}

	.penalty-box.top {
		top: 0;
		border-top: none;
	}

	.penalty-box.bottom {
		bottom: 0;
		border-bottom: none;
	}

	.goal-box {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		width: 24%;
		height: 5.5%;
		border: 1px solid rgba(245, 245, 220, 0.12);
	}

	.goal-box.top {
		top: 0;
		border-top: none;
	}

	.goal-box.bottom {
		bottom: 0;
		border-bottom: none;
	}

	.rows {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 0.75rem;
		flex: 1;
	}

	.pitch-row {
		display: grid;
		grid-template-columns: repeat(var(--cols, 1), minmax(0, 1fr));
		align-items: start;
		justify-items: center;
		gap: 0.35rem;
		margin: 0 auto;
		width: 100%;
	}

	.pitch-row.spread-narrow {
		max-width: 68%;
	}

	.pitch-row.spread-normal {
		max-width: 86%;
	}

	.pitch-row.spread-wide {
		max-width: 100%;
	}

	.player-node {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		background: none;
		border: none;
		padding: 0.2rem;
		color: #f5f5dc;
		width: 100%;
		min-width: 0;
		max-width: 96px;
	}

	.player-node.interactive {
		cursor: pointer;
		border-radius: 10px;
		transition: transform 0.15s ease;
	}

	.player-node.interactive:hover {
		transform: translateY(-2px);
	}

	.player-node.selected .avatar-wrap {
		border-color: #5eead4;
		box-shadow: 0 0 0 3px rgba(94, 234, 212, 0.3);
	}

	.avatar-wrap {
		position: relative;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		border: 2px solid rgba(245, 245, 220, 0.65);
		background: #294343;
		overflow: visible;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.avatar-wrap img.flag-dot {
		position: absolute;
		top: -3px;
		left: -6px;
		width: 18px;
		height: 12px;
		object-fit: cover;
		border-radius: 2px;
		border: 1px solid #142626;
		background: #142626;
	}

	.shirt-badge {
		position: absolute;
		top: -4px;
		right: -6px;
		min-width: 18px;
		height: 18px;
		padding: 0 3px;
		border-radius: 999px;
		background: #f5f5dc;
		color: #142626;
		font-size: 0.6rem;
		font-weight: 800;
		display: grid;
		place-items: center;
		line-height: 1;
		border: 1px solid #142626;
	}

	.role-tag {
		position: absolute;
		bottom: -5px;
		left: 50%;
		transform: translateX(-50%);
		background: #142626;
		border: 1px solid rgba(245, 245, 220, 0.35);
		color: #f5f5dc;
		font-size: 0.58rem;
		font-weight: 700;
		padding: 0 0.3rem;
		border-radius: 4px;
		line-height: 1.3;
		white-space: nowrap;
	}

	.player-name {
		font-size: 0.72rem;
		font-weight: 600;
		text-align: center;
		line-height: 1.15;
		width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
	}

	.pos-mismatch {
		font-size: 0.6rem;
		color: rgba(245, 245, 220, 0.55);
	}

	.empty-circle {
		width: 46px;
		height: 46px;
		border-radius: 50%;
		border: 1.5px dashed rgba(245, 245, 220, 0.25);
		display: grid;
		place-items: center;
		font-size: 0.65rem;
		font-weight: 600;
		color: rgba(245, 245, 220, 0.4);
	}

	.empty-label {
		font-size: 0.65rem;
		color: rgba(245, 245, 220, 0.35);
	}

	.player-node.interactive-empty {
		cursor: pointer;
	}

	.player-node.interactive-empty .empty-circle {
		border-color: rgba(94, 234, 212, 0.6);
		color: #5eead4;
		transition:
			background-color 0.15s ease,
			transform 0.15s ease;
	}

	.player-node.interactive-empty:hover .empty-circle {
		background-color: rgba(94, 234, 212, 0.12);
		transform: translateY(-2px);
	}

	.player-node.interactive-empty .empty-label {
		color: rgba(94, 234, 212, 0.85);
	}

	@media (max-width: 520px) {
		.pitch {
			min-height: 440px;
			padding: 1rem 0.4rem;
		}
		.avatar-wrap,
		.empty-circle {
			width: 40px;
			height: 40px;
		}
		.player-name {
			font-size: 0.65rem;
			max-width: 64px;
		}
	}
</style>
