<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	// Logic will go here later
	let { form } = $props();
	let submitting = $state(false);
</script>

<svelte:head>
	<title>Create Account — PrototypeStudio</title>
</svelte:head>

<div class="auth-form-container">
	<h2>Create account</h2>
	<p class="subtitle">Start building and curating your custom squad.</p>

	{#if form?.error}
		<div class="error-banner">{form.error}</div>
	{/if}

	<form
		class="auth-form"
		method="POST"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				try {
					await update();
				} finally {
					submitting = false;
				}
			};
		}}
	>
		<div class="input-group">
			<label for="email">Email</label>
			<input
				type="email"
				name="email"
				id="email"
				value={form?.email ?? ''}
				placeholder="name@example.com"
				required
			/>
		</div>

		<div class="input-group">
			<label for="password">Password</label>
			<input type="password" name="password" id="password" placeholder="••••••••" required />
		</div>

		<button type="submit" class="submit-btn" disabled={submitting}>
			{submitting ? 'Creating account...' : 'Create Account'}
		</button>
	</form>

	<p class="switch-auth">
		Already have an account? <a href={resolve('/signin')}>Sign in</a>
	</p>
</div>

<style>
	h2 {
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.02em;
		margin-bottom: 0.5rem;
	}

	.error-banner {
		background: rgba(239, 68, 68, 0.1);
		border: 1px solid rgba(239, 68, 68, 0.3);
		color: #f87171;
		padding: 0.75rem;
		border-radius: 8px;
		font-size: 0.85rem;
		margin-bottom: 1.5rem;
	}

	.subtitle {
		color: var(--muted);
		font-size: 0.95rem;
		margin-bottom: 2rem;
	}

	.auth-form {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.input-group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	label {
		font-size: 0.85rem;
		font-weight: 500;
		color: var(--muted);
	}

	input {
		background: rgba(0, 0, 0, 0.2);
		border: 1px solid var(--glass-border);
		border-radius: 8px;
		padding: 0.75rem 1rem;
		color: var(--ink);
		font-size: 1rem;
		outline: none;
		transition: border-color 0.2s ease;
	}

	input:focus {
		border-color: var(--accent);
	}

	.submit-btn {
		background: var(--ink);
		color: var(--bg);
		border: none;
		border-radius: 8px;
		padding: 0.85rem;
		font-size: 1rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			opacity 0.2s ease,
			transform 0.1s ease;
		margin-top: 0.5rem;
	}

	.submit-btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.submit-btn:hover:not(:disabled) {
		opacity: 0.9;
	}

	.submit-btn:active:not(:disabled) {
		transform: scale(0.98);
	}

	.switch-auth {
		margin-top: 1.5rem;
		text-align: center;
		font-size: 0.9rem;
		color: var(--muted);
	}

	.switch-auth a {
		color: var(--ink);
		text-decoration: underline;
		font-weight: 500;
	}
</style>
