<script lang="ts">
	import SquadShowcase from '$lib/SquadShowcase.svelte';

	let { data } = $props();
	let ownerName = $derived(data.profile.display_name?.trim() || data.profile.username);
</script>

<svelte:head>
	<title>{ownerName}'s Selection — Squad Showcase</title>
	<meta
		name="description"
		content="Explore {ownerName}'s custom 11-player squad in an interactive showcase."
	/>
</svelte:head>

<SquadShowcase
	players={data.players}
	formationId={data.profile.formation}
	loadError={data.loadError}
	eyebrow="@{data.profile.username} / Squad Showcase"
	titleLine1="{ownerName}'s"
	titleLine2="Selection"
	subtitle={data.players.length === 1
		? '1 player selected.'
		: `${data.players.length} players. One vision.`}
	sectionTitleLine1="{ownerName}'s"
	sectionTitleLine2="Starting XI"
	emptyMessage="{ownerName} hasn't added any players to their squad yet."
	isSignedIn={Boolean(data.session)}
/>
