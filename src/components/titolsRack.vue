<template>

	<div class="aud-titol-rack">
		Rack {{numRack}} · {{ titol }}
	</div>

</template>

<script>
export default {
	name: 'PageIndex',

	props: ['numRack', 'titol'],

	created () {
	},


	data () {
	  	return {
	  	}
  	},

}
</script>
