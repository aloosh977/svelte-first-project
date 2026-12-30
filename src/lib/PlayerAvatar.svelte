<script lang="ts">
	import { getPlayerInitials } from '$lib/playerTypes';

	interface Props {
		src: string | null | undefined;
		alt: string;
		name: string;
		loading?: 'lazy' | 'eager';
		fit?: 'cover' | 'contain';
		shape?: 'circle' | 'rounded' | 'fill';
		fallbackSize?: 'sm' | 'md' | 'xl';
	}

	let {
		src,
		alt,
		name,
		loading = 'lazy',
		fit = 'cover',
		shape = 'rounded',
		fallbackSize = 'sm'
	}: Props = $props();

	let failedSrc = $state<string | null>(null);
	let showImage = $derived(Boolean(src) && failedSrc !== src);
	let initials = $derived(getPlayerInitials(name));
</script>

{#if showImage}
	<img
		{src}
		{alt}
		{loading}
		decoding="async"
		class="avatar-img fit-{fit} shape-{shape}"
		onerror={() => {
			failedSrc = src ?? null;
		}}
	/>
{:else}
	<span class="avatar-fallback shape-{shape} size-{fallbackSize}" aria-label={alt}>
		{initials}
	</span>
{/if}

<style>
	.avatar-img {
		display: block;
		width: 100%;
		height: 100%;
	}

	.fit-cover {
		object-fit: cover;
	}

	.fit-contain {
		object-fit: contain;
	}

	.shape-circle {
		border-radius: 50%;
	}

	.shape-rounded {
		border-radius: 6px;
	}

	.shape-fill {
		border-radius: 0;
	}

	.avatar-fallback {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		background: linear-gradient(135deg, #294343 0%, #1a2e2e 100%);
		color: rgba(245, 245, 220, 0.85);
		font-weight: 800;
		letter-spacing: 0.04em;
		user-select: none;
	}

	.size-sm {
		font-size: 0.9rem;
	}

	.size-md {
		font-size: 2rem;
	}

	.size-xl {
		font-size: clamp(3rem, 8vw, 6rem);
	}
</style>
