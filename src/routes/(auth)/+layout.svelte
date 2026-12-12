<script lang="ts">
	import { resolve } from '$app/paths';

	let { children } = $props();
</script>

<div class="page-wrapper auth-page">
	<div class="auth-card">
		<div class="auth-header">
			<a href={resolve('/')} class="back-home">← Back to Showcase</a>
			<h1>PrototypeStudio</h1>
		</div>
		{@render children()}
	</div>
</div>

<style>
	/* Reusing the exact page-wrapper structure from your main page */
	.page-wrapper.auth-page {
		min-height: 100svh;
		color: var(--ink, #f5f3f7);
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 2rem;
		overflow-x: hidden;
	}

	.auth-card {
		width: 100%;
		max-width: 420px;
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: 16px;
		padding: 2.5rem;
		backdrop-filter: blur(12px);
	}

	.auth-header {
		margin-bottom: 2rem;
	}

	.back-home {
		font-size: 0.85rem;
		color: var(--muted, #6f6a82);
		text-decoration: none;
		display: inline-block;
		margin-bottom: 1rem;
		transition: color 0.2s ease;
	}

	.back-home:hover {
		color: var(--ink, #f5f3f7);
	}

	.auth-header h1 {
		font-size: 1.5rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
</style>
