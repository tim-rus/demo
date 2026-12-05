<script setup lang="ts">
import { ref } from 'vue';
import { Button } from '../components/ui/button';
import { useCounterStore } from '../stores/counter';
import { greetClient } from '../lib/api';
import { errAsync } from '../lib/errors';

const counter = useCounterStore()
const greeting = ref('')
const error = ref('')

async function callApi() {
	const [res, err] = await errAsync(greetClient.greet({ name: 'admin' }))
	if (err) {
		error.value = err.message
		return
	}
	error.value = ''
	greeting.value = res.greeting
}

</script>

<template>
	<div>
		Home Page
	</div>
	<div>
	    <Button @click="counter.decrement" >-</Button>
		{{ counter.count }}
	    <Button @click="counter.increment">+</Button>
	</div>
	<div>
		<Button @click="callApi">Greet API</Button>
		{{ greeting }}
		{{ error }}
	</div>
</template>

<style lang="css" scoped>

</style>
