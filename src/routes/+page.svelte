<script lang="ts">
	import SquadShowcase from '$lib/SquadShowcase.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Ali Suleiman's Selection — Squad Showcase</title>
	<meta
		name="description"
		content="Explore Ali Suleiman's featured squad in an interactive player showcase."
	/>
</svelte:head>

<SquadShowcase
	players={data.players}
	formationId={data.formation}
	loadError={data.loadError}
	isSignedIn={Boolean(data.session)}
/>
